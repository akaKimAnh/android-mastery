import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const solid = kotlinLesson({
  id: 'android-solid-counterexamples', topic: 'solid', title: 'SOLID qua phản ví dụ Android',
  level: 3, module: 'Kiến trúc và kiểm thử', prerequisites: ['android-udf-di', 'kotlin-interface-abstract'], minutes: 65,
  overview: 'Dùng từng nguyên tắc SOLID để xử lý một thay đổi cụ thể. Xem chi phí của việc thêm lớp hoặc interface trước khi tách.',
  objectives: ['Nhận diện năm nguyên tắc qua contract và feedback từ ca thay đổi.', 'Phát hiện trường hợp dùng interface hoặc subclass sai.', 'Chọn mức tách có thể test và có chi phí chấp nhận được.'],
  definitions: [
    ['Single responsibility (SRP)', 'Một đơn vị thay đổi chủ yếu theo một nhóm trách nhiệm hoặc tác nhân. Không đồng nghĩa mỗi class luôn có một method.'],
    ['Open/closed (OCP)', 'Thiết kế điểm mở rộng cho thay đổi dự kiến sao cho thêm hành vi không phải sửa phần ổn định liên quan.'],
    ['Liskov substitution (LSP)', 'Implementation hoặc subtype thay thế được abstraction mà không phá precondition, postcondition và invariant caller dựa vào.'],
    ['Interface segregation (ISP)', 'Consumer chỉ phụ thuộc các capability nó cần; không ép client thực hiện hoặc mang theo methods không dùng.'],
    ['Dependency inversion (DIP)', 'Policy cấp cao dựa vào abstraction phản ánh nhu cầu của nó; implementation chi tiết được nối từ ngoài.'],
  ],
  mechanism: [
    'Khi màn hình thay UI model, caching rule và định dạng analytics đều buộc sửa cùng class, hãy tìm các lý do thay đổi khác nhau (SRP). Tách theo quyền quyết định chứ không chỉ theo độ dài. Một lớp có nhiều method cùng policy vẫn có thể cohesion.',
    'Nếu thông báo có nhiều kênh và phải chỉnh when trong mọi workflow, đặt một contract Sender và composition root chọn implementation (OCP). Nếu chỉ có hai case đóng và thêm case cần rà mọi nơi gọi hàm, enum/sealed exhaustive when có thể đúng hơn; không mở rộng chỉ vì nguyên tắc.',
    'Nếu repository đọc–ghi có class offline validate nhưng không cho write dù contract yêu cầu, nó không substitutable (LSP). Tách capability Reader/Writer để caller đọc không cần methods ghi (ISP). Test chung contract trên fake và thực, kể cả invalid/missing input.',
    'Khi domain use case imports Retrofit hoặc Room implementation, policy phụ thuộc chi tiết. Để interface xuất phát từ nhu cầu domain và inject adapter (DIP). Runtime DI và codegen giúp lắp graph, nhưng đặt interface sai chiều vẫn vi phạm boundary.',
  ],
  examples: [
    ['Tách capability khỏi implementation', 'Một màn hình chỉ cần đọc. Writer là capability riêng của tính năng chỉnh sửa.',
      `interface Reader { fun read(id: String): String? }
interface Writer { fun save(id: String, name: String) }

class InMemory : Reader, Writer {
    private val values = mutableMapOf<String, String>()
    override fun read(id: String) = values[id]
    override fun save(id: String, name: String) { values[id] = name }
}

fun show(reader: Reader, id: String) = reader.read(id) ?: "Unknown"

fun main() {
    val storage = InMemory()
    storage.save("R2", "Garden")
    println(show(storage, "R2"))
    println(show(storage, "R3"))
}`, 'Garden\nUnknown',
      'Caller read có thể dùng fake Reader bình thường, không cần giả phương thức write. Contract missing được xử lý nhất quán.'],
    ['Mở rộng policy bằng strategy', 'Bên tính phí chỉ phụ thuộc policy, hai implementation có cùng contract.',
      `interface Pricing { fun cents(base: Int): Int }

class Normal : Pricing {
    override fun cents(base: Int) = base
}
class Half : Pricing {
    override fun cents(base: Int) = base / 2
}

fun checkout(pricing: Pricing, amount: Int): Int {
    require(amount >= 0)
    return pricing.cents(amount)
}

fun main() {
    println(checkout(Normal(), 90))
    println(checkout(Half(), 90))
}`, '90\n45',
      'Thêm loại giá không cần sửa checkout. Role Pricing phải nêu miền non-negative và rounding; kiểm tất cả implementations theo cam kết của API.'],
  ],
  applications: [
    ['Thay backend hoặc lưu trữ không đổi UI', 'Định nghĩa abstraction hẹp ở boundary mà policy cần.', 'Interface đáng giá khi có thay thế/test hoặc module tách. Tránh wrapper trùng chữ ký không thêm contract.'],
    ['Vài case đóng của state machine', 'Dùng sealed state và when exhaustive khi muốn compile bắt mọi nhánh.', 'So với strategy open mở rộng được, sealed làm thay đổi có kiểm soát trong một module.'],
  ],
  mistakes: [
    ['Tạo interface cho mọi concrete class dù chỉ có một policy đơn giản.', 'Nhầm DIP với số lớp/interface.', 'Đặt abstraction khi boundary/lý do thay đổi có thật.'],
    ['Subclass ném UnsupportedOperationException cho phần behavior luôn bắt buộc ở base.', 'Implementation phá vỡ cam kết của API LSP hoặc abstraction quá rộng.', 'Tách capability hoặc đổi contract để bên gọi biết option rõ.'],
  ],
  practices: ['Viết kiểm thử cam kết (contract test) chung trước khi thêm implementation.', 'Đánh giá số nơi cần đổi theo tình huống thay đổi thực.', 'Giữ API nhỏ nhưng bảo toàn invariant và lỗi.'],
  summary: ['SOLID là công cụ phân tích thay đổi và khả năng thay thế, không phải quota lớp.', 'Đặt contract tại bên sở hữu policy và lắp implementation bên ngoài.'],
  glossary: [['Cohesion', 'Mức độ các phần trong một module cùng phục vụ một mục đích.'], ['Contract test', 'Bộ ca chung chạy trên nhiều implementation để kiểm hành vi thay thế được.']],
  references: [['Android Architecture recommendations', 'https://developer.android.com/topic/architecture/recommendations'], ['Kotlin Interfaces', 'https://kotlinlang.org/docs/interfaces.html']],
  exercises: [
    ['Capability chỉ đọc', 'Viết TitleReader với method title(id) nullable và label hiển thị Unnamed khi không có. Bên sử dụng không biết thao tác lưu.',
      'fun main() {\n    val reader = object : TitleReader { override fun title(id: Int) = if (id == 1) "Note" else null }\n    println(label(reader, 1))\n    println(label(reader, 2))\n}', 'Note\nUnnamed',
      'interface TitleReader { fun title(id: Int): String? }\nfun label(data: TitleReader, id: Int): String = data.title(id) ?: "Unnamed"',
      'Consumer chỉ cần capability đọc. Fake không phải khai API khác.', ['Interface hẹp.', 'Handle missing.', 'Không tạo dependency bên trong.']],
    ['Tính ngưỡng có policy đổi được', 'Viết Rule và accepted để áp một ngưỡng khác nhau với cùng dữ liệu. Giữ thứ tự kết quả.',
      'fun main() {\n    val policy = object : Rule { override fun keep(data: Int) = data > 3 }\n    println(accepted(policy, listOf(1, 9, 3, 5)))\n}', '[9, 5]',
      'interface Rule { fun keep(data: Int): Boolean }\nfun accepted(rule: Rule, values: List<Int>): List<Int> = values.filter { rule.keep(it) }',
      'accepted sở hữu cơ chế duyệt, rule sở hữu chính sách. Khi rule chỉ có một method, function type cũng hợp nếu contract rõ.', ['Không hardcode ngưỡng trong accepted.', 'Giữ thứ tự.', 'Xử lý list empty.']],
  ],
  interviews: [
    ['Tách một class lớn có luôn cải thiện SRP?', 'Không. Tìm nhóm lý do thay đổi và boundary. Tách cơ học có thể tăng coupling và làm một thay đổi lan nhiều lớp.'],
    ['Vi phạm LSP dễ thấy nhất ở repository?', 'Implementation tuyên bố cùng contract nhưng từ chối chức năng bắt buộc hoặc đổi semantics lỗi/nullability.'],
    ['DIP có cần container DI không?', 'Không. DIP là chiều phụ thuộc source tới abstraction, manual DI cũng nối được.'],
  ],
  quiz: [
    choice('lsp', 'Interface repository cam kết hỗ trợ `save()`. Một lớp triển khai luôn ném `UnsupportedOperationException` khi gọi phương thức này. Điều đó vi phạm nguyên tắc nào?', 'Subtype không thay được base theo cam kết của API.', [['LSP', 'Caller được quyền dựa vào save.'], ['Cần thêm hằng số cache', 'Không sửa contract.']], [0], 'single', undefined, true),
    truth('srp', 'Nguyên tắc SRP quy định mỗi lớp chỉ được có đúng một phương thức.', false, 'SRP nói về lý do thay đổi.', 'Nhiều method cùng trách nhiệm vẫn hợp.'),
    fill('isp', 'Viết tắt của nguyên tắc khuyên tách interface để bên sử dụng chỉ phụ thuộc các thao tác nó cần là gì?', 'ISP', 'ISP là viết tắt của Interface Segregation Principle.', true),
    choice('dip', 'Use case dùng trực tiếp Retrofit để gọi API. Cách nào giúp quy tắc nghiệp vụ độc lập hơn với thư viện mạng?', 'Policy nên dựa abstraction ở boundary thích hợp.', [['Inject interface theo nhu cầu use case', 'Adapter cụ thể lắp ở ngoài.'], ['Tạo Retrofit static ở sâu hơn trong use case', 'Chiều phụ thuộc vẫn vào chi tiết.']], [0]),
    choice('ocp', 'Trong tình huống nào nguyên tắc mở rộng mà ít phải sửa mã hiện có (OCP) đem lại lợi ích rõ nhất?', 'Ổn định cơ chế khi thay policy dự kiến.', [['Có nhiều chính sách hợp lệ thay ở một điểm', 'Strategy tạo điểm mở rộng có nghĩa.'], ['Tách từng phép cộng thành module riêng', 'Không giải quyết thay đổi thực.']], [0]),
  ],
  retry: [
    choice('retry-cap', 'Màn hình chỉ đọc dữ liệu, nhưng interface bắt lớp triển khai phải có cả thao tác xóa. Nên thay đổi interface ra sao?', 'Tách capability hẹp theo consumer.', [['Reader tách khỏi Writer', 'Client đọc không mang delete.'], ['Cho tất cả read-only fake throw delete', 'Giữ abstraction quá rộng.']], [0], 'single', undefined, true),
    truth('retry-dip', 'Có thể áp dụng Dependency Inversion bằng cách truyền đối tượng qua constructor, không cần framework DI.', true, 'Container không quyết định chiều source dependency.', 'Abstraction và composition root là phần thiết kế.'),
    fill('retry-srp', 'Single Responsibility Principle được viết tắt thế nào?', 'SRP', 'SRP khuyên nhóm những phần mã có cùng lý do thay đổi.', true),
    choice('retry-closed', 'Bạn có một tập trạng thái cố định và muốn trình biên dịch báo khi `when` thiếu nhánh. Chọn cách nào?', 'Không cần mở mọi thứ chỉ vì OCP.', [['Sealed và exhaustive when', 'Nhánh mới yêu cầu code biết tới thay đổi.'], ['Xóa exhaustive để đạt OCP', 'Đổi khả năng phát hiện ca state mới.']], [0]),
    choice('retry-tests', 'Cách nào giúp kiểm tra các lớp triển khai `Storage` có thực hiện cùng cam kết với bên gọi?', 'Chạy cùng bộ kiểm thử hành vi cho từng lớp triển khai giúp xác minh chúng tôn trọng cùng cam kết của `Storage`.', [['Chạy cùng bộ kiểm thử hành vi cho từng lớp triển khai', 'So success, missing và failure semantics.'], ['So số dòng mã của các lớp triển khai', 'Không chứng minh hành vi.']], [0]),
  ],
  cards: [['contract', 'LSP nếu một phương thức bắt buộc không implement thì sao?', 'Implementation không thay được contract; tách capability hoặc thiết kế lại.'], ['policy', 'DIP khác Hilt thế nào?', 'DIP là chiều phụ thuộc, Hilt là công cụ lắp graph.']],
})
