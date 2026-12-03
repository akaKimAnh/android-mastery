import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const extensions = kotlinLesson({
  id: 'kotlin-extensions', topic: 'extensions', title: 'Extension resolution và receiver',
  level: 1, module: 'Kotlin Core', prerequisites: ['kotlin-oop', 'kotlin-null-safety'], minutes: 40,
  overview: 'Đọc extension như một hàm nhận receiver theo kiểu tĩnh, tránh nhầm với member override.',
  objectives: ['Dự đoán extension qua base reference.', 'Phân biệt member cùng tên và extension.', 'Dùng nullable receiver và extension property đúng contract.'],
  definitions: [
    ['Extension receiver', 'Đối tượng đặt trước dấu chấm khi gọi extension. Kiểu receiver là một phần của khai báo hàm.'],
    ['Static resolution', 'Lựa chọn overload của extension dựa trên kiểu biểu thức tại compile time, không dựa riêng vào kiểu runtime.'],
    ['Extension property', 'Cú pháp property ánh xạ sang accessor; không thêm backing field vào object receiver.'],
  ],
  mechanism: [
    'Khai báo fun Item.title() thêm một cách gọi ở scope/import liên quan, không thay class Item. Nếu có một member phù hợp cùng signature, member được ưu tiên. Extension tên gần member API thư viện dễ đổi nghĩa khi nâng dependency thêm member mới.',
    'Với val a: Animal = Dog(), Animal.ext được chọn theo kiểu tĩnh. Nếu a smart cast thành Dog trong nhánh is Dog thì Dog.ext khả dụng ở đó. Muốn behavior theo concrete object, chọn open member hoặc interface override.',
    'Receiver có thể nullable, như String?.orUnknown(). Kiểm this bên trong extension thay vì giả định safe-call từ caller. Extension có thể chỉ dùng public/internal API được phép, không truy cập private field của class không cùng scope.',
    'Member extension có hai receiver: instance giữ extension (dispatch receiver) và object mà extension áp dụng lên (extension receiver). Tránh để tên trùng mơ hồ; chọn top-level khi không phụ thuộc state của class chứa.',
  ],
  examples: [
    ['Kiểu tĩnh chọn extension', 'Hàm nhận lớp base dù caller truyền subclass.',
      `open class Route
class Ferry : Route()

fun Route.label() = "route"
fun Ferry.label() = "ferry"
fun describe(value: Route) = value.label()

fun main() {
    val ferry = Ferry()
    println(describe(ferry))
    println(ferry.label())
}`, 'route\nferry', 'Trong describe, kiểu value là Route. Lời gọi trực tiếp trên ferry có kiểu Ferry.'],
    ['Chuẩn hóa nullable receiver', 'Tạo property computed để dùng đồng nhất trong UI.',
      `val String?.displayTag: String
    get() {
        val clean = this?.trim()
        return if (clean.isNullOrEmpty()) "Unknown" else clean
    }

fun main() {
    val title: String? = null
    println(title.displayTag)
    println(" A7 ".displayTag)
}`, 'Unknown\nA7', 'Extension nhận null theo khai báo và chỉ tính getter; không thay receiver.'],
  ],
  applications: [
    ['Chuyển đổi dữ liệu ở biên UI', 'Dùng extension toUiModel khi là biến đổi rõ ràng và không cần service ẩn.', 'Extension giúp đọc theo kiểu receiver. Nếu cần dependency, class mapper có constructor explicit dễ test.'],
    ['Thay đổi hành vi theo runtime', 'Dùng contract member override nếu sở hữu hierarchy; nếu không, adapter hoặc strategy công khai.', 'Explicit dispatch tránh dựa vào kiểu tĩnh ngẫu nhiên của biến.'],
  ],
  mistakes: [
    ['Trông đợi Dog.ext trong hàm nhận Animal.', 'Extension không virtual theo receiver của nó.', 'Cho override thực sự khi cần polymorphism.'],
    ['Tạo extension trùng member public của dependency.', 'Member thắng khi cùng signature phù hợp.', 'Dùng tên đặc thù theo nghiệp vụ và kiểm API khi nâng dependency.'],
  ],
  practices: ['Giới hạn import và visibility cho helper cục bộ.', 'Tên để lộ conversion hoặc side effect.', 'Test base reference và subtype reference riêng khi cùng có overload.'],
  summary: ['Extension dựa trên kiểu tĩnh và phạm vi import.', 'Member phù hợp ưu tiên hơn. Extension property là accessor, không phải state mới.'],
  glossary: [['Override', 'Implementation dispatch qua hợp đồng member có thể ghi đè.'], ['Smart cast', 'Narrow kiểu static trong flow đáp ứng điều kiện compiler.']],
  references: [['Kotlin Extensions', 'https://kotlinlang.org/docs/extensions.html'], ['Kotlin Inheritance', 'https://kotlinlang.org/docs/inheritance.html']],
  exercises: [
    ['Hiển thị mô tả khoang', 'Khai báo extension Cabin.display trả tên đã trim hoặc "Unnamed" khi tên blank. Giữ model không đổi.',
      'class Cabin(val name: String)\n\nfun main() {\n    println(Cabin(" East ").display())\n    println(Cabin(" ").display())\n}', 'East\nUnnamed',
      'fun Cabin.display(): String = name.trim().ifEmpty { "Unnamed" }',
      'Đọc public property. Extension không tạo field chuẩn hóa trên Cabin.', ['Không sửa Cabin.', 'Xử lý trim và rỗng.']],
    ['Dự đoán nhãn qua base type', 'Khai báo cùng tên mark cho Job và Priority, rồi viết anyMark nhận Job. Dùng output để xác định kiểu chọn.',
      'open class Job\nclass Priority : Job()\n\nfun main() {\n    println(Priority().mark())\n    println(anyMark(Priority()))\n}', 'priority\njob',
      'fun Job.mark() = "job"\nfun Priority.mark() = "priority"\nfun anyMark(job: Job): String = job.mark()',
      'Trong anyMark receiver kiểu Job. Không cast để giả lập virtual dispatch.', ['Hai overload trả chuỗi đúng.', 'Không đổi chữ ký anyMark.']],
  ],
  interviews: [
    ['Member và extension cùng ký tên, ai thắng?', 'Member phù hợp ưu tiên. Extension không override member.'],
    ['Đổi kiểu biến từ Dog sang Animal ảnh hưởng extension thế nào?', 'Compiler chọn theo kiểu tĩnh, nên call site có thể chọn overload Animal.'],
    ['Extension property giữ giá trị riêng không?', 'Không thêm backing field. Getter có thể tính hoặc lấy dữ liệu từ nơi khác.'],
  ],
  quiz: [
    choice('static', 'fun label(a: Animal) = a.ext() nhận object Dog. Nếu có cả Animal.ext và Dog.ext, chọn gì?', 'Dựa vào kiểu receiver tĩnh.', [['Animal.ext', 'Kiểu biểu thức là Animal.'], ['Dog.ext', 'Không dispatch động theo subtype của extension receiver.']], [0], 'single', undefined, true),
    truth('backing', 'Extension property thêm backing field trực tiếp vào class gốc.', false, 'Extension chỉ bổ sung accessor.', 'Không sửa layout của class.'),
    fill('keyword', 'Điền tên biểu thức Kotlin truy cập extension receiver mặc định trong thân top-level extension.', 'this', 'this trỏ receiver ở phạm vi extension.'),
    choice('member', 'Sau khi thư viện thêm member cùng signature với extension, phương thức nào được gọi?', 'Member phù hợp thắng.', [['Member', 'Quy tắc ưu tiên.'], ['Extension', 'Không ghi đè member.']], [0]),
    choice('nullable', 'Khai báo fun String?.safeLabel() có ý nghĩa gì?', 'Extension tự nhận receiver nullable.', [['Caller có thể gọi với receiver null', 'Thân hàm phải kiểm this.'], ['Compiler biến null thành chuỗi rỗng', 'Không tự chuyển dữ liệu.']], [0]),
  ],
  retry: [
    choice('retry-dynamic', 'Cần dispatch theo concrete subtype khi caller giữ base reference. Chọn gì?', 'Polymorphism thuộc member override.', [['Interface member được override', 'Runtime chọn implementation.'], ['Thêm extension cho mọi subtype', 'Kiểu tĩnh vẫn chọn overload.']], [0], 'single', undefined, true),
    truth('retry-private', 'Top-level extension tự truy cập được private field của class receiver.', false, 'Visibility không thay bởi cú pháp dấu chấm.', 'Extension tuân cùng quy tắc truy cập như hàm khác.'),
    fill('retry-accessor', 'Điền tên accessor đọc thường dùng cho extension val computed.', 'get', 'get() tính giá trị khi truy cập.'),
    choice('retry-scope', 'Extension ở file khác không nằm sẵn trong scope. Cần gì?', 'Có thể import nếu visibility cho phép.', [['Import tên extension', 'Đưa extension vào resolution scope.'], ['Sửa constructor receiver', 'Extension không sửa class.']], [0]),
    choice('retry-smart', 'Trong nhánh if (value is Dog), overload nào khả dụng nếu local stable?', 'Smart cast đổi kiểu biểu thức đang xét.', [['Dog.ext', 'Compiler biết value là Dog ở nhánh.'], ['Chỉ Animal.ext dù smart cast hợp lệ', 'Kiểu flow đã hẹp hơn.']], [0]),
  ],
  cards: [['resolution', 'Extension chọn theo kiểu nào?', 'Kiểu tĩnh của receiver tại điểm gọi.'], ['priority', 'Member và extension cùng signature, ưu tiên ai?', 'Member phù hợp.']],
})
