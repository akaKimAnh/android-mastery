import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const modularization = kotlinLesson({
  id: 'android-feature-modules-boundaries', topic: 'modularization', title: 'Feature modularization và ranh giới api/implementation',
  level: 4, module: 'Build và phát hành', prerequisites: ['android-gradle-r8', 'android-clean-boundaries'], minutes: 60,
  overview: 'Chia module theo trách nhiệm và API chung. Kiểm tra vòng phụ thuộc và đo thời gian build để đánh giá việc chia có ích không.',
  objectives: ['Vẽ app, feature, capability/data và core modules.', 'Dùng api/implementation đúng bề mặt compile ABI.', 'Tách giao diện public khỏi concrete wiring và đánh giá chi phí.'],
  definitions: [
    ['Feature module', 'Ranh giới có chức năng người dùng hoặc trách nhiệm sản phẩm tương đối độc lập.'],
    ['Public ABI', 'Các ký hiệu kiểu/method mà consumer đã biên dịch dựa vào. Thay đổi có thể trigger compile và gây lỗi liên kết.'],
    ['Composition root', 'Module app nối features và adapters cụ thể qua navigation/DI graph.'],
  ],
  mechanism: [
    'Vẽ chiều app → feature → capability API, implementation phụ thuộc contract. Feature A không import implementation UI của B khi chỉ cần mở route; dùng API định danh hoặc router ở app. Core modules phân chia theo capability thật, tránh global trạng thái có thể thay đổi giấu trong core.',
    'Với library Gradle, implementation giữ dependency khỏi compile classpath API của bên sử dụng khi không cần. api xuất kiểu dependency cho bên sử dụng compile. Nếu method public trả kiểu ngoại, cần khai đúng hoặc map sang model của contract sở hữu. Runtime graph vẫn có thể chứa implementation dependency.',
    'Module API riêng hữu ích khi nhiều consumers dùng chung hợp đồng và muốn wiring concrete khác. Thêm mô-đun làm tăng cấu hình/tasks và test fixtures, nên xem build scan, số mô-đun rebuild, ownership và tần suất sửa cùng nhau trước/sau.',
    'Di chuyển không đổi behavior: đóng biên interface, đưa routing/DI ra composition root, di chuyển feature mỏng, chạy regression, rồi cắt đường phụ thuộc cũ. Kiểm cycle CI và không chuyển mọi thứ qua core để phá vòng hình thức.',
  ],
  examples: [
    ['Route contract mỏng', 'Feature UI phát sự kiện bằng ID và app root quyết định điều hướng.',
      `interface OpenTicket {
    fun open(id: String): String
}
class History(private val openTicket: OpenTicket) {
    fun select(id: String) = openTicket.open(id)
}

fun main() {
    val router = object : OpenTicket {
        override fun open(id: String) = "detail/" + id
    }
    println(History(router).select("A7"))
}`, 'detail/A7', 'History không import lớp màn hình Detail. Trong ứng dụng thật, router kiểm/encode argument theo graph.'],
    ['Chọn compile exposure trong build file', 'Ví dụ Kotlin DSL library feature-history có API public dùng TicketId thuộc :ticket-api, Retrofit implementation chỉ dùng nội bộ.',
      `dependencies {
    api(project(":ticket-api"))
    implementation(libs.retrofit)
}`, 'Consumer có kiểu TicketId trên compile classpath; Retrofit là chi tiết implementation của feature-history.',
      'Nếu API public không expose TicketId nữa, đổi sang implementation. Module app vẫn cần dependency runtime phù hợp.', 'illustrative'],
  ],
  applications: [
    ['Hai team sở hữu search và checkout', 'Tách feature với API nhu cầu thật, không cho các implementations tạo cycle.', 'Ownership rõ nhưng cần contract versioning, fixtures và chính sách DI/router.'],
    ['Build chậm vì thay DTO khiến nhiều module compile lại', 'Kiểm API exposure, hạ dependency xuống implementation hoặc map model public.', 'Có thêm chi phí mapping nhưng giảm coupling API và số consumer thấy chi tiết.'],
  ],
  mistakes: [
    ['Mọi module export api cho tiện import.', 'Transitive compile classpath phình, public surface vô tình mở.', 'Chỉ api khi chữ ký thực sự xuất dependency hoặc contract yêu cầu.'],
    ['Tách module theo lớp kỹ thuật dù mọi thay đổi luôn đổi cùng nhau.', 'Không tạo ownership/iteration độc lập và thêm cấu hình build.', 'Đo change patterns và giữ boundaries theo capability.'],
  ],
  practices: ['Kiểm graph hướng trên CI.', 'Giữ public model nhỏ và ownership rõ.', 'Đo incremental build trước/sau thay đổi module.'],
  summary: ['Module là biên ownership và compile contract, không phải số mục tiêu.', 'api xuất compile surface; implementation giấu chi tiết khi phù hợp.'],
  glossary: [['Dependency cycle', 'Chuỗi phụ thuộc quay lại module xuất phát.'], ['Feature API', 'Bề mặt ít thay đổi gồm route, capability hoặc model mà feature khác thực sự cần.']],
  references: [['Android Guide to modularization', 'https://developer.android.com/topic/modularization'], ['Gradle Java Library plugin', 'https://docs.gradle.org/current/userguide/java_library_plugin.html']],
  exercises: [
    ['Tách formatter khỏi UI', 'Viết Feature nhận LabelApi, dùng title rendering. Thử fake thay implementation mà không đổi Feature.',
      'interface LabelApi { fun text(id: Int): String }\n\nfun main() {\n    val fake = object : LabelApi { override fun text(id: Int) = "lab-" + id }\n    println(Feature(fake).title(3))\n}', 'lab-3',
      'class Feature(private val labels: LabelApi) {\n    fun title(id: Int): String = labels.text(id)\n}',
      'Feature gọi hợp đồng công khai. Composition root cung cấp production impl; fixture fake không phụ thuộc app.', ['Constructor dùng interface.', 'Không import implementation khác.']],
    ['Đọc graph phụ thuộc fixture', 'Viết hasCycleSmall nhận cạnh và kiểm cycle hai module trực tiếp trong fixture (không phải detector graph tổng quát).',
      'fun main() {\n    println(hasCycleSmall(listOf("app" to "feature", "feature" to "app")))\n    println(hasCycleSmall(listOf("app" to "feature", "feature" to "api")))\n}', 'true\nfalse',
      'fun hasCycleSmall(edges: List<Pair<String, String>>): Boolean {\n    val lookup = edges.toSet()\n    return edges.any { (from, to) -> from != to && (to to from) in lookup }\n}',
      'Bài kiểm vòng hai cạnh. Graph thật dùng DFS/SCC hoặc build tooling để tìm mọi cycle.', ['Đúng vòng hai chiều.', 'Đúng graph một chiều.', 'Giải thích giới hạn cycle dài.']],
  ],
  interviews: [
    ['implementation khác api?', 'implementation tránh xuất lên compile classpath của bên sử dụng; api xuất contract type cần thiết.'],
    ['Tách module luôn nhanh hơn?', 'Không. Thêm tasks/configuration, cần đo incremental pattern và trách nhiệm graph.'],
    ['Feature A cần mở B, nối thế nào?', 'Dùng route contract/adapter ở app thay import implementation màn hình B nếu chỉ cần navigate.'],
  ],
  quiz: [
    choice('api', 'API công khai của một mô-đun trả về kiểu đến từ `:shared-api`. Nếu vẫn giữ kiểu đó trong chữ ký, nên khai báo dependency thế nào để module gọi biên dịch được?', 'Consumer compile cần thấy kiểu public.', [['api nếu chọn giữ kiểu trong signature', 'Xuất dependency thích hợp.'], ['Giấu dependency bằng implementation mà không đổi contract', 'Consumer có thể thiếu type.']], [0], 'single', undefined, true),
    truth('extra-modules', 'Chia thêm module có thể làm tăng chi phí cấu hình Gradle và độ phức tạp của đồ thị phụ thuộc.', true, 'Không có cải thiện mặc định.', 'Đo với workload thực.'),
    fill('details', 'Dùng configuration Gradle nào để dependency nội bộ không nằm trực tiếp trong compile classpath của module sử dụng?', 'implementation', 'Phân biệt với api.'),
    choice('navigation', 'Feature A cần mở Feature B nhưng không muốn phụ thuộc trực tiếp vào mã giao diện của B. Cách nối điều hướng nào phù hợp?', 'Giữ ownership và contract nhỏ.', [['Router ở app và ID route', 'A chỉ phát event.'], ['Import concrete B và B import A', 'Tạo coupling hoặc vòng.']], [0]),
    choice('read', 'Trong tình huống nào nên cân nhắc tách interface công khai sang một mô-đun riêng?', 'Nhiều consumers và implementations khác nhau cần cùng contract.', [['Graph cần tách contract khỏi wiring', 'Giữ boundary.'], ['Chỉ để tăng số module', 'Không có lợi ích.']], [0]),
  ],
  retry: [
    choice('retry-transitive', 'Dependency chỉ dùng trong phần triển khai và không xuất hiện trong API công khai. Chọn `api` hay `implementation`?', 'Giữ public surface nhỏ.', [['implementation', 'Giảm compile leak.'], ['api mọi lúc', 'Xuất dependency thừa.']], [0], 'single', undefined, true),
    truth('retry-cycle', 'Đưa mọi lớp triển khai vào `core` có thể làm khó nhận ra đơn vị nào sở hữu từng phần mã, dù đã loại được vòng phụ thuộc trực tiếp.', true, 'Có thể tạo coupling ngầm.', 'Tách policy theo capability.'),
    fill('retry-abi', 'Application Binary Interface, phần giao diện mà mã đã biên dịch dựa vào, được viết tắt thế nào?', 'ABI', 'Application Binary Interface.', true),
    choice('retry-bench', 'Để biết việc tách module ảnh hưởng thế nào đến thời gian build, nên mô phỏng thay đổi nào và quan sát điều gì?', 'Đo pattern thực tế.', [['Thay source/API điển hình và xem module rebuild', 'Xác định tác động incremental.'], ['Chỉ số lượng folders', 'Không đo cost.']], [0]),
    choice('retry-ports', 'Nếu nhiều lớp triển khai cùng một chức năng, nên đặt phần cam kết mà các bên cùng dùng ở đâu?', 'Đặt API theo owner của nhu cầu, lắp nơi root.', [['Module API phù hợp', 'Bên sử dụng không biết chi tiết.'], ['Mỗi feature clone interface khác nhau vô điều kiện', 'Tăng lệch contract.']], [0]),
  ],
  cards: [['exposure', 'api và implementation khác ở đâu?', 'Compile exposure cho consumers; runtime vẫn có chi tiết cần thiết.'], ['boundary', 'Module tốt được đánh giá bằng gì?', 'Ownership, stability, dependency graph và số đo build, không phải số thư mục.']],
})
