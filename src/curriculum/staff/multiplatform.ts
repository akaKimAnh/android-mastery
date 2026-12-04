import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

const shipping = 'fun shippingFee(total: Int): Int = if (total >= 300_000) 0 else 25_000'
const platformLabel = 'fun displayPlatform(platform: () -> String): String = "Thiết bị: " + platform()'
const parsePrice = 'fun parsePrice(text: String): Int? = text.trim().toIntOrNull()?.takeIf { it >= 0 }'

export const multiplatform = kotlinLesson({
  id: 'kotlin-multiplatform-shared-code', topic: 'multiplatform', level: 5, module: 'Kotlin Multiplatform',
  title: 'Chia sẻ mã Android và iOS với Kotlin Multiplatform',
  prerequisites: ['android-clean-boundaries', 'kotlin-interface-abstract', 'android-feature-modules-boundaries'], minutes: 65,
  overview: 'Ứng dụng Android và iOS cùng áp dụng một quy tắc tính phí giao hàng. Hãy đưa quy tắc vào commonMain, giữ phần riêng của mỗi hệ điều hành ở source set tương ứng và kiểm thử cả hai đầu.',
  assumptions: 'Các đoạn Kotlin thuần chạy độc lập bằng Kotlin/JVM. Ví dụ expect/actual cần dự án KMP có đích Android và iOS. Tạo một mô-đun KMP, đặt các tệp đúng thư mục được ghi trong mẫu và dùng cùng package. Để chạy hoặc tạo bản iOS, cần máy macOS và toolchain Apple phù hợp.',
  objectives: ['Chia được mã vào commonMain, androidMain và iosMain.', 'Chọn giữa expect/actual và truyền phần triển khai qua interface hoặc hàm.', 'Đề xuất một phần nhỏ để thử KMP và nêu cách xác minh trên từng nền tảng.'],
  definitions: [
    ['Source set', 'Nhóm tệp nguồn, tài nguyên và thư viện được dùng để biên dịch cho một hoặc nhiều đích.'],
    ['commonMain', 'Source set chứa mã và thư viện dùng chung được cho tất cả các đích liên quan.'],
    ['expect/actual', 'Mã chung khai báo điều cần có bằng expect. Mỗi đích dùng phần triển khai actual tương ứng, có thể nhận từ source set trung gian như iosMain.'],
  ],
  mechanism: [
    'KMP biên dịch mã chung cùng với mã riêng cho từng đích. Đưa quy tắc thuần Kotlin vào commonMain để Android và iOS cùng dùng. Lời gọi Android SDK đặt trong androidMain. Mã dùng API Apple đặt ở iosMain nếu dùng được trên các đích iOS của dự án.',
    'Khi muốn thay cách lấy dữ liệu trong kiểm thử, hãy cho mã chung nhận một interface hoặc một hàm. Từng ứng dụng truyền cách triển khai của mình. Với một thao tác nhỏ có cách triển khai cố định theo đích, expect/actual cũng là một lựa chọn.',
    'KMP có thể chia sẻ logic mà mỗi ứng dụng vẫn giữ giao diện riêng. Compose Multiplatform là lựa chọn riêng nếu muốn chia sẻ cả giao diện. Kiểm tra các đích mà từng thư viện hỗ trợ trước khi thêm vào commonMain.',
    'Với dự án đang có người dùng, thử chuyển một quy tắc độc lập trước. Đưa ca kiểm thử chung vào commonTest và thêm ca tích hợp cho từng ứng dụng để xác minh phần nối với API hệ điều hành.',
  ],
  examples: [
    ['Cùng một quy tắc cho hai ứng dụng', 'Quy tắc miễn phí giao hàng áp dụng từ 300.000 đồng. Hàm dưới đây có thể đặt trong commonMain.', `${shipping}
fun main() {
    println(shippingFee(299_999))
    println(shippingFee(300_000))
}`, '25000\n0', 'Kiểm tra ngay trước ngưỡng và đúng ngưỡng để tránh nhầm giữa > với >=. Hai ứng dụng có thể định dạng số tiền theo cách riêng.'],
    ['Chọn tên nền tảng bằng expect/actual', 'Tách đoạn dưới thành ba tệp theo chú thích. Gọi platformLabel() từ giao diện hoặc bài kiểm thử của từng ứng dụng.', `// shared/src/commonMain/kotlin/Platform.kt
expect fun platformName(): String
fun platformLabel(): String = "Thiết bị: " + platformName()

// shared/src/androidMain/kotlin/Platform.kt
actual fun platformName(): String = "Android"

// shared/src/iosMain/kotlin/Platform.kt
actual fun platformName(): String = "iOS"`, 'Android: Thiết bị: Android\niOS: Thiết bị: iOS', 'Mỗi bản biên dịch chọn actual từ source set tương ứng. Đây là ví dụ để quan sát cơ chế; chuỗi tên hệ điều hành không yêu cầu gọi SDK.', 'illustrative'],
  ],
  applications: [
    ['Hai ứng dụng xử lý cùng một quy tắc chiết khấu', 'Chuyển quy tắc và kiểm thử vào mã chung. Giữ giao diện Android và iOS riêng trong đợt chuyển đầu tiên.', 'Nhóm cần duy trì quá trình build và kiểm thử trên cả hai đích.'],
    ['Tính năng phụ thuộc chủ yếu vào API riêng của hệ điều hành', 'Viết triển khai riêng rồi chia sẻ các kiểu dữ liệu hoặc quy tắc thực sự giống nhau.', 'Thiết kế lớp dùng chung quá rộng có thể che mất khác biệt quan trọng về quyền, lỗi và vòng đời.'],
  ],
  mistakes: [
    ['Mã chung biên dịch trên Android nhưng không dùng được cho iOS', 'Mã dùng API hoặc thư viện chỉ có trên JVM hay Android.', 'Chuyển lời gọi sang source set của nền tảng. Đưa kiểu dễ chia sẻ qua ranh giới.'],
    ['Kiểm thử một đích rồi cho rằng đích còn lại cũng đúng', 'Phần triển khai và quá trình build khác nhau giữa hai đích.', 'Biên dịch mọi đích sẽ phát hành và chạy kiểm thử tích hợp riêng cho phần gọi API nền tảng.'],
  ],
  practices: ['Bắt đầu với một tính năng có ca kiểm thử rõ. Ghi lại phần dùng chung, phần riêng và cách bỏ thay đổi nếu thử nghiệm gây trở ngại cho quá trình build.'],
  summary: ['Đặt quy tắc dùng chung trong commonMain. Đặt API riêng ở source set phù hợp.', 'Dùng hàm hoặc interface để dễ thay phần triển khai khi kiểm thử. Dùng expect/actual khi cần ghép phần triển khai theo từng đích lúc biên dịch.'],
  glossary: [['Target', 'Đích tạo ra từ quá trình biên dịch, ví dụ Android hoặc iOS Simulator.'], ['commonTest', 'Source set cho kiểm thử dùng chung.']],
  references: [
    ['Kotlin · Source set và cấu trúc dự án KMP', 'https://kotlinlang.org/docs/multiplatform/multiplatform-discover-project.html'],
    ['Kotlin · Khai báo expect và actual', 'https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html'],
    ['Android Developers · Plugin Gradle cho thư viện Android trong KMP', 'https://developer.android.com/kotlin/multiplatform/plugin'],
  ],
  exercises: [
    ['Tách tên nền tảng để dễ kiểm thử', 'Viết displayPlatform để tạo nhãn. Dùng cùng một hàm với hai giá trị do bên gọi cung cấp.',
      'fun displayPlatform(platform: () -> String): String = TODO("Ghép nhãn")\nfun main() {\n    println(displayPlatform { "Android" })\n    println(displayPlatform { "iOS" })\n}',
      'Thiết bị: Android\nThiết bị: iOS', `${platformLabel}\nfun main() {\n    println(displayPlatform { "Android" })\n    println(displayPlatform { "iOS" })\n}`,
      'Hàm nhận cách lấy tên dưới dạng lambda. Có thể truyền giá trị giả trong bài kiểm thử.', ['Hàm gọi lambda đã nhận.', 'Hàm tạo đúng cả hai nhãn mà không gọi API riêng của Android hay iOS.']],
    ['Kiểm tra số tiền ở cả hai nền tảng', 'Viết parsePrice để nhận số nguyên không âm. Cho phép khoảng trắng ở hai đầu. Trả null nếu không đọc được số hợp lệ.',
      'fun parsePrice(text: String): Int? = TODO("Đọc số tiền")\nfun main() {\n    for (input in listOf(" 420 ", "miễn phí", "-1", "0")) println(parsePrice(input))\n}',
      '420\nnull\nnull\n0', `${parsePrice}\nfun main() {\n    for (input in listOf(" 420 ", "miễn phí", "-1", "0")) println(parsePrice(input))\n}`,
      'toIntOrNull xử lý chuỗi sai hoặc số vượt miền của Int. Điều kiện >= 0 giữ số 0 và bỏ số âm.', ['Kết quả khớp ở cả bốn trường hợp.', 'Không cần JVM hay Android API trong parsePrice.']],
  ],
  interviews: [
    ['KMP có yêu cầu viết chung giao diện Android và iOS không?', 'Bạn có thể dùng chung logic và để hai ứng dụng dùng giao diện riêng. Hai quyết định có thể làm ở các thời điểm khác nhau.'],
    ['Vì sao không đặt android.content.Context trong API của commonMain?', 'Kiểu này thuộc Android SDK. Đưa nhu cầu như đọc tệp qua một interface có đầu vào và đầu ra dùng chung.'],
    ['Bạn chọn gì để thử KMP trong ứng dụng đã phát hành?', 'Chọn một quy tắc độc lập, có kiểm thử và ít phụ thuộc hệ điều hành. Xác minh hành vi trên hai đích và giữ đường quay về cách triển khai cũ.'],
  ],
  quiz: [
    choice('common', 'Hàm tính phí thuần Kotlin được dùng trên Android và iOS. Nên đặt ở đâu?', 'Quy tắc dùng chung đặt trong commonMain.', [['commonMain', 'Các đích cần quy tắc có thể dùng chung hàm này.'], ['androidMain', 'Mã ở đây chỉ dùng cho đích Android.']], [0]),
    truth('android-context', 'Bạn có thể dùng android.content.Context trực tiếp trong commonMain của thư viện dành cho Android và iOS.', false, 'Context thuộc Android SDK. Hãy đưa thao tác cần Context sang phần Android.', 'Nguồn chung không có API riêng của từng hệ điều hành.'),
    fill('expected', 'Điền từ khóa khai báo phần mà mỗi nền tảng sẽ cung cấp trong commonMain.', 'expect', 'expect khai báo chữ ký, còn actual cung cấp bản triển khai.'),
    choice('injection', 'Bạn muốn thay bộ đọc dữ liệu bằng một bản giả trong kiểm thử. Cách nào phù hợp?', 'Nhận phần triển khai từ bên ngoài giúp thay hành vi khi kiểm thử.', [['Nhận interface hoặc hàm', 'Bài kiểm thử truyền bản giả qua cùng chữ ký.'], ['Gọi trực tiếp Android SDK', 'Cách này gắn mã chung với một nền tảng.']], [0]),
    choice('scope', 'Đợt đầu chỉ cần thống nhất cách tính phí. Phạm vi nào hợp lý?', 'Có thể chia sẻ quy tắc trước và kiểm tra lợi ích.', [['Chuyển quy tắc cùng kiểm thử', 'Phạm vi nhỏ và có kết quả để đối chiếu.'], ['Viết lại cả hai giao diện rồi mới thử', 'Việc này mở rộng phạm vi khi chưa kiểm chứng quy tắc đầu tiên.']], [0]),
  ],
  retry: [
    choice('ios', 'Phần dùng API Apple cho cả thiết bị iOS và iOS Simulator của dự án thường nằm ở đâu?', 'iosMain có thể chứa mã chung cho các đích iOS khai báo trong dự án.', [['iosMain', 'Hai đích iOS có thể nhận phần triển khai từ đây.'], ['commonMain', 'Source set này còn phải hợp lệ với Android.']], [0]),
    truth('ui-separate', 'Hai ứng dụng có thể chia sẻ quy tắc tính phí và vẫn dùng giao diện riêng.', true, 'Chia sẻ logic và chia sẻ UI là hai phạm vi khác nhau.', 'KMP không buộc hai ứng dụng dùng chung UI.'),
    fill('test-source', 'Điền tên source set chứa các bài kiểm thử dùng chung.', 'commonTest', 'Các bài kiểm thử ở commonTest dùng phần mã và thư viện chung dành cho kiểm thử.'),
    choice('actual', 'Trong ví dụ tên nền tảng, ứng dụng iOS nhận kết quả từ phần nào?', 'Mỗi đích dùng actual tương ứng khi biên dịch.', [['actual trong iosMain', 'Phần này trả về iOS.'], ['actual trong androidMain', 'Phần triển khai này chỉ dành cho Android.']], [0]),
    choice('evidence', 'Đã kiểm thử quy tắc tính phí trên JVM. Để xác minh cách nối với ứng dụng iOS, cần thêm gì?', 'Chạy thử với toolchain và môi trường của đích sẽ phát hành.', [['Kiểm thử tích hợp trên iOS', 'Kiểm tra được phần triển khai và đường gọi riêng của iOS.'], ['Chỉ thêm một lần chạy JVM', 'Vẫn chưa đi qua phần riêng của iOS.']], [0]),
  ],
  cards: [['source', 'Đặt quy tắc Kotlin thuần ở đâu để dùng được trên Android và iOS?', 'Đặt trong commonMain và chọn thư viện hỗ trợ cả hai đích.'],
    ['actual', 'Một khai báo expect lấy phần triển khai từ đâu?', 'Từ khai báo actual phù hợp với đích biên dịch.']],
})
