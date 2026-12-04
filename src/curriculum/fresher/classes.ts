import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const classes = kotlinLesson({
  id: 'kotlin-constructors', topic: 'classes', title: 'Class, constructor, object và companion',
  level: 1, module: 'Kotlin Core', prerequisites: ['kotlin-functions', 'kotlin-references'], minutes: 50,
  overview: 'Dùng constructor để tạo đối tượng hợp lệ ngay từ đầu. Chọn lúc nên dùng giá trị mặc định, constructor phụ hoặc hàm tạo (factory).',
  objectives: ['Phân biệt tham số constructor và property.', 'Theo dõi init, initializer và secondary constructor.', 'Chọn instance, object declaration, object expression hoặc companion.'],
  definitions: [
    ['Primary constructor', 'Đường khởi tạo chính, nằm trong header. Tham số val/var đồng thời khai báo property.'],
    ['Secondary constructor', 'Constructor trong thân class; khi có primary constructor, phải delegate trực tiếp hoặc gián tiếp sang primary trước khi chạy body.'],
    ['Object và companion', 'Object declaration có một instance theo phạm vi runtime của khai báo. Companion là object gắn với class, thường chứa factory và hằng số. Object expression tạo instance ẩn danh tại điểm thực thi.'],
  ],
  mechanism: [
    'Initializer thuộc tính và block init chạy theo thứ tự xuất hiện trong thân class sau super constructor. Khi gọi secondary constructor, delegation đưa điều kiện chung về primary rồi mới chạy body secondary. Validation nên đặt ở đường mọi constructor đều đi qua.',
    'Tham số primary không có val/var dùng được trong các initializer phù hợp, nhưng caller không truy cập nó như property. Nếu chỉ cần normalize và lưu kết quả, nhận raw ở constructor và lưu val đã chuẩn hóa.',
    'Object declaration được khởi tạo khi được truy cập lần đầu theo ngữ nghĩa Kotlin. Singleton không biến trạng thái có thể thay đổi thành thread-safe. Trên Android, việc process mới bắt đầu tạo lại state, nên dùng persistence nếu cần tồn tại sau khi Android tạo lại tiến trình.',
    'Companion factory có thể đặt tên nguồn dữ liệu, parse và trả null khi dữ liệu ngoài hợp lệ không đủ. Instance constructor bảo vệ invariant thật để caller không bỏ qua factory. Object expression thích hợp cho implementation một lần có thể capture dữ liệu.',
  ],
  examples: [
    ['Delegation giữ điều kiện chung', 'Dùng constructor phụ để nhận một mã, mặc định prefix L.',
      `class Ticket(raw: String, prefix: String) {
    val code = raw.trim()
    init { require(code.isNotEmpty()) }
    val display = prefix + "-" + code
    constructor(raw: String) : this(raw, "L")
}

fun main() {
    println(Ticket(" 4 ").display)
    println(Ticket("5", "B").code)
}`, 'L-4\n5', 'raw dùng để tạo code nhưng không là property. Secondary qua cùng nơi validate.'],
    ['Factory định danh trạng thái dữ liệu', 'Nhận một mã số từ form và tạo Port nếu trong miền.',
      `class Port private constructor(val value: Int) {
    companion object {
        fun parse(raw: String): Port? {
            val value = raw.trim().toIntOrNull() ?: return null
            return if (value in 1..65535) Port(value) else null
        }
    }
}

object Defaults { val fallbackPort = 8080 }

fun main() {
    println(Port.parse(" 443 ")?.value)
    println(Port.parse("90000")?.value ?: Defaults.fallbackPort)
}`, '443\n8080', 'Factory có lỗi nghiệp vụ nullable. Defaults chia sẻ hằng đọc, không giữ state của phiên người dùng.'],
  ],
  applications: [
    ['Xây value có nhiều dạng input', 'Đặt named factory theo nguồn, giữ validate tập trung.', 'Factory tạo đường gọi rõ tên. Constructor default phù hợp khi khác nhau chỉ ở tùy chọn đơn giản.'],
    ['Một implementation callback tại chỗ', 'Dùng object expression nếu interface có nhiều member hoặc cần local data.', 'Callback inline thuận tiện nhưng tránh capture object có lifecycle ngắn vào nơi đăng ký dài hạn.'],
  ],
  mistakes: [
    ['Chỉ require ở một secondary constructor.', 'Các điểm tạo khác không đi qua body secondary.', 'Đưa invariant vào primary init hoặc một factory duy nhất nếu constructor private.'],
    ['Dùng object giữ session và giả định dữ liệu còn sau khi Android tạo lại tiến trình.', 'Singleton chỉ sống cùng phạm vi process/classloader.', 'Lưu dữ liệu cần thiết theo chính sách repository.'],
  ],
  practices: ['Dùng val cho thuộc tính đã normalize.', 'Đọc thứ tự initializer khi property liên quan nhau.', 'Không đặt I/O lớn hoặc ghi callback vào constructor khó kiểm thử.'],
  summary: ['Mọi đường tạo phải giữ invariant.', 'Object chia sẻ instance, companion nhóm API gắn với class, factory diễn tả cách tạo.'],
  glossary: [['Delegation', 'Chuyển phần khởi tạo từ constructor phụ sang một constructor khác.'], ['Factory', 'Hàm tạo đối tượng với tên thể hiện chính sách hoặc nguồn dữ liệu.']],
  references: [['Kotlin Classes', 'https://kotlinlang.org/docs/classes.html'], ['Kotlin Object declarations and expressions', 'https://kotlinlang.org/docs/object-declarations.html']],
  exercises: [
    ['Nhãn thiết bị chuẩn hóa', 'Định nghĩa class Label với val text trim và không rỗng, constructor phụ không tham số tạo "New".',
      'fun main() {\n    println(Label(" Pod ").text)\n    println(Label().text)\n}', 'Pod\nNew',
      'class Label(raw: String) {\n    val text = raw.trim()\n    init { require(text.isNotEmpty()) }\n    constructor() : this("New")\n}',
      'Cùng rule ở primary và secondary. raw không được lưu như property.', ['Trim trước validate.', 'Tên toàn khoảng trắng bị từ chối.', 'Default qua primary.']],
    ['Mã cửa từ dữ liệu form', 'Định nghĩa Door private constructor, companion parse nhận số 1..9 hoặc trả null.',
      'fun main() {\n    println(Door.parse("3")?.number)\n    println(Door.parse("x")?.number)\n}', '3\nnull',
      'class Door private constructor(val number: Int) {\n    companion object {\n        fun parse(raw: String): Door? = raw.toIntOrNull()?.takeIf { it in 1..9 }?.let { Door(it) }\n    }\n}',
      'Factory từ chối đầu vào không hợp lệ thay vì tạo instance vi phạm miền số.', ['Caller không gọi constructor trực tiếp.', 'Input ngoài 1..9 và dạng chữ trả null.']],
  ],
  interviews: [
    ['Khi nào tham số trong constructor là property?', 'Khi đi cùng val hoặc var. Giá trị raw có thể chỉ hỗ trợ initializer.'],
    ['Body secondary chạy trước hay sau init?', 'Sau đường delegation. Primary và initializer thực hiện trước phần thân secondary.'],
    ['Companion factory khác constructor thế nào?', 'Có tên theo mục đích, có thể parse rồi trả null hoặc kiểu kết quả. Constructor tạo instance hoặc ném khi vi phạm invariant.'],
  ],
  quiz: [
    choice('property', 'Với `class A(raw: String)`, bên ngoài lớp có thể đọc `a.raw` không?', 'Parameter không tự trở thành property.', [['Không', 'Cần khai báo val/var hoặc property khác.'], ['Có', 'Header không tự tạo getter.']], [0], 'single', undefined, true),
    truth('delegate', 'Thân constructor phụ chạy sau constructor mà nó gọi qua `this(...)`.', true, 'Việc khởi tạo của đường delegate hoàn tất trước body.', 'Không chạy body trước init.'),
    fill('call', 'Điền từ khóa đứng trước `(...)` khi một constructor phụ gọi constructor khác trong cùng lớp.', 'this', 'this(...) trỏ vào constructor cùng class.'),
    choice('order', 'Đoạn sau in gì trước tiên?', 'init chạy trước body của secondary.', [['init', 'Initializer trước.'], ['secondary', 'Body sau delegation.']], [0], 'output', 'class X(val n: Int) {\n    init { println("init") }\n    constructor() : this(0) { println("secondary") }\n}\nX()'),
    choice('usage', 'Bạn muốn gọi hàm tạo đối tượng từ chuỗi theo dạng `TênLớp.parse(...)`. Đặt hàm ở đâu?', 'Companion gắn việc khởi tạo với type.', [['Companion object', 'Gọi A.parse(...).'], ['Biến local sau mọi lần tạo ở UI', 'Dễ nhân bản logic.']], [0]),
  ],
  retry: [
    choice('retry-invariant', 'Lớp có nhiều constructor phụ cùng gọi constructor chính. Nên kiểm tra điều kiện phải đúng với mọi đối tượng mới ở đâu?', 'Mọi đường constructor cần đi qua validation đó.', [['Primary init', 'Secondary delegate rồi mới chạy body.'], ['Chỉ ở constructor phụ dùng nhiều nhất', 'Có thể bị đường khác bỏ qua.']], [0], 'single', undefined, true),
    truth('retry-single', 'Dùng `object` khiến các thuộc tính có thể sửa của singleton tự động an toàn khi nhiều luồng cùng thay đổi.', false, 'An toàn khởi tạo singleton không đồng nghĩa an toàn phép ghi.', 'Cần cơ chế đồng bộ theo cam kết của API.'),
    fill('retry-keyword', 'Trong Kotlin, từ khóa nào đứng trước `object` để khai báo một đối tượng gắn với tên lớp?', 'companion', 'Một companion object có thể gọi qua tên class.'),
    choice('retry-factory', 'Dữ liệu từ biểu mẫu có thể sai định dạng. Hàm tạo đối tượng nên báo lỗi dự kiến như thế nào nếu đã quy ước dùng kiểu trả về nullable?', 'Kiểu nullable hoặc kết quả có trạng thái giúp caller xử lý.', [['Trả null theo cam kết của API', 'Không tạo đối tượng lỗi.'], ['Tạo đối tượng rỗng giả vờ hợp lệ', 'Phá invariant.']], [0]),
    choice('retry-expression', 'Cú pháp nào tạo ngay một đối tượng ẩn danh triển khai `Listener`?', 'Object expression tạo instance khi biểu thức chạy.', [['object : Listener { ... }', 'Khai báo và tạo tại một điểm.'], ['companion object ở top-level', 'Companion thuộc class.']], [0]),
  ],
  cards: [['constructors', 'Mọi secondary constructor phải giữ invariant bằng cách nào?', 'Delegate qua primary/init chung khi có primary.'], ['object-kind', 'Object declaration và expression khác gì?', 'Declaration cung cấp instance chia sẻ; expression tạo instance ẩn danh khi đánh giá.']],
})
