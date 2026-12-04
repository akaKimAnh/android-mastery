import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const scopeFunctions = kotlinLesson({
  id: 'kotlin-scope-functions', topic: 'scope', title: 'Scope functions: receiver và giá trị trả về',
  level: 1, module: 'Kotlin Core', prerequisites: ['kotlin-references', 'kotlin-lambdas'], minutes: 45,
  overview: 'Khi đọc một lời gọi như apply hoặc let, hãy hỏi hai câu. Bên trong lambda, bạn dùng this hay it để chỉ đối tượng? Khi hàm chạy xong, bạn nhận lại đối tượng đó hay kết quả do lambda tính ra?',
  objectives: ['Xác định this và it đang chỉ đối tượng nào.', 'Dự đoán kiểu trả về của let, run, with, apply và also.', 'Tách chuỗi lời gọi khó đọc thành các bước có tên rõ ràng.'],
  definitions: [
    ['Lambda có receiver', 'Với lambda kiểu T.() -> R, this chỉ đối tượng kiểu T. Có thể bỏ this khi gọi thành viên nếu tên không gây nhầm lẫn.'],
    ['Tham số lambda', 'Lambda kiểu (T) -> R nhận đối tượng qua một tham số. Nếu lambda chỉ có một tham số và bạn không đặt tên, Kotlin dùng it.'],
    ['Scope', 'Phạm vi mà một đoạn mã có thể truy cập tên biến và thành viên. Scope function mở một khối lambda để làm việc với đối tượng.'],
  ],
  mechanism: [
    'let và also đưa đối tượng vào lambda qua it. apply, with và dạng x.run { ... } cho truy cập qua this. Hai hàm trả lại chính đối tượng ban đầu là apply và also. let, with và run trả kết quả của lambda. Dạng run { ... } không nhận thêm receiver.',
    'Đọc x.apply { configure() }.also { audit(it) }.run { summary() } từ trái sang phải. apply cấu hình rồi trả lại x. also ghi nhận thông tin rồi cũng trả lại x. Lời gọi run ở cuối trả về kết quả của summary(), nên kiểu của cả biểu thức theo kiểu trả về của summary().',
    'Với nullable?.let, nếu nullable là null thì Kotlin bỏ qua lambda. Ngay cả khi lambda chạy, kết quả của nó vẫn có thể là null. Toán tử ?: đặt sau đó xử lý cả hai trường hợp. Nếu cần phân biệt thiếu đầu vào và xử lý thất bại, hãy biểu diễn hai kết quả riêng.',
    'Trong hai khối dùng this lồng nhau, this không có nhãn chỉ receiver gần nhất. Hãy đặt tên biến hoặc tham số để ghi rõ đối tượng mình định đọc hoặc sửa. Nếu biểu thức đầu vào có tác dụng phụ, tính một lần rồi dùng lại kết quả.',
  ],
  examples: [
    ['Cấu hình trước, tóm tắt sau', 'Tạo object mới, quan sát tên rồi chuyển thành số.',
      `class Label(var text: String = "")

fun main() {
    val size = Label().apply { text = " Kotlin " }
        .also { println(it.text.trim()) }
        .run { text.trim().length }
    println(size)
}`, 'Kotlin\n6', 'apply trả Label, also trả cùng Label và chạy println, run trả Int.'],
    ['Hai trường hợp cho kết quả null', 'So sánh trường hợp không có đầu vào với trường hợp có chuỗi nhưng không chuyển được thành số.',
      `fun parse(raw: String?): Int {
    return raw?.let { text ->
        println("attempt")
        text.toIntOrNull()
    } ?: -1
}

fun main() {
    println(parse(null))
    println(parse("bad"))
    println(parse("8"))
}`, '-1\nattempt\n-1\nattempt\n8', 'Đối số null bỏ qua lambda nên chỉ in -1. Chuỗi "bad" chạy lambda và in attempt, nhưng toIntOrNull() trả null nên vẫn dùng -1. Chuỗi "8" chuyển thành công.'],
  ],
  applications: [
    ['Khởi tạo đối tượng có cấu hình nhiều thuộc tính', 'Dùng apply khi mục đích là giữ đối tượng vừa cấu hình.', 'Nếu constructor có named argument rõ ràng, constructor tránh tạo trạng thái tạm chưa hợp lệ.'],
    ['Quan sát luồng dữ liệu', 'Dùng also cho side effect nhẹ với tham số rõ tên.', 'Việc ghi dữ liệu hoặc xử lý lỗi phức tạp nên hiện rõ thành câu lệnh riêng.'],
    ['Tính giá trị từ nhiều thuộc tính của một đối tượng', 'Dùng with(obj) hoặc obj.run khi this không mơ hồ.', 'Cùng logic bằng biến tên obj giúp phân biệt hai đối tượng trong tác vụ ghép dữ liệu.'],
  ],
  mistakes: [
    ['Chain cho ra kiểu sai dù dòng cuối block tính tổng.', 'Dùng apply hoặc also, các hàm này trả object.', 'Dùng let/run nếu bên gọi cần kết quả tính toán.'],
    ['Setter cập nhật nhầm object trong hai apply lồng nhau.', 'Receiver gần nhất có tên thuộc tính giống receiver ngoài.', 'Dùng hai biến hoặc setter với receiver được nêu đích danh.'],
  ],
  practices: ['Chọn scope function theo kiểu kết quả cần dùng và cách diễn đạt rõ nhất.', 'Đặt tên tham số lambda khi nơi đó có nhiều đối tượng dễ nhầm.', 'Tách bước có thể lỗi hoặc có tác dụng phụ quan trọng thành câu lệnh riêng.'],
  summary: ['Hãy kiểm tra riêng cách truy cập đối tượng và kiểu kết quả mà hàm trả về.', 'Dùng x?.let khi muốn bỏ qua lambda nếu x là null. Dạng x.let vẫn gọi lambda với giá trị null.'],
  glossary: [['Context object', 'Giá trị được đưa vào lambda qua receiver hoặc tham số.'], ['Elvis operator', 'Toán tử ?: đánh giá vế phải khi kết quả vế trái null.']],
  references: [['Kotlin Scope functions', 'https://kotlinlang.org/docs/scope-functions.html'], ['Kotlin Null safety', 'https://kotlinlang.org/docs/null-safety.html']],
  exercises: [
    ['Tiêu đề phiếu in', 'Viết setup sao cho trả cấu hình đã chuẩn hóa tiêu đề bằng trim. Nếu tiêu đề rỗng, dùng Untitled.',
      `class PrintConfig(var title: String = "")

fun main() {
    println(setup("  Report ").title)
    println(setup("  ").title)
}`, 'Report\nUntitled',
      'fun setup(raw: String): PrintConfig = PrintConfig().apply {\n    title = raw.trim().ifEmpty { "Untitled" }\n}',
      'apply giữ PrintConfig dù phép gán trong block không sinh kết quả cấu hình.', ['Trim trước khi xử lý rỗng.', 'Trả PrintConfig đúng kiểu.']],
    ['Đọc kích thước hộp', 'Viết volume dùng with để trả thể tích. Bản mẫu giả định ba chiều dương và tích nằm trong Int.',
      `data class Crate(val x: Int, val y: Int, val z: Int)

fun main() {
    println(volume(Crate(2, 3, 4)))
    println(volume(Crate(1, 5, 2)))
}`, '24\n10', 'fun volume(crate: Crate): Int = with(crate) { x * y * z }',
      'with dùng crate làm receiver và expression cuối là Int. Biến crate vẫn hữu ích nếu cần so hai hộp trong cùng block.', ['Nhân đủ ba chiều.', 'Kiểu trả về Int, không trả Crate.']],
  ],
  interviews: [
    ['Khi nào chọn also thay cho let?', 'also khi muốn giữ object sau side effect; let khi kết quả lambda là đầu ra.'],
    ['Vì sao x.let có thể chạy khi x null?', 'let là generic extension, receiver có thể nullable. Cần x?.let để bỏ qua lambda khi null.'],
    ['Tại sao tránh lồng scope function?', 'Tên this hoặc it có thể đổi nghĩa và kiểu trả về trở nên khó lần theo. Tách câu lệnh hoặc đặt tên tham số khi có hơn một đối tượng.'],
  ],
  quiz: [
    choice('apply-result', 'Biểu thức `StringBuilder().apply { append("a"); 10 }` trả về đối tượng hay số `10`?', 'apply trả receiver StringBuilder.', [['StringBuilder', 'Receiver đi tiếp.'], ['10', 'Giá trị cuối block không phải kết quả apply.']], [0], 'single', undefined, true),
    choice('it-functions', 'Trong các hàm sau, hàm nào truyền đối tượng vào lambda qua tham số `it` mặc định?', 'let và also nhận tham số.', [['let', 'Dùng it hoặc tên tự đặt.'], ['also', 'Dùng it hoặc tên tự đặt.'], ['with', 'with truyền context làm receiver.']], [0, 1], 'multiple'),
    truth('with-extension', 'Hàm `with` là extension và phải gọi theo dạng `item.with { ... }`.', false, 'with(item) nhận item làm đối số thường.', 'Cú pháp extension thuộc let, also, apply, run có receiver.'),
    fill('side-effect', 'Scope function nào cho phép truy cập đối tượng bằng `it` và trả về chính đối tượng đó?', 'also', '`also` thích hợp cho thao tác đi kèm, chẳng hạn ghi log rồi tiếp tục dùng đối tượng ban đầu.'),
    choice('output-let', 'Dòng sau in gì?', 'let trả kết quả length; 3 + 1 = 4.', [['4', 'Tính từ độ dài.'], ['abc1', 'Chain không còn giữ String.']], [0], 'output', 'println("abc".let { it.length } + 1)'),
  ],
  retry: [
    choice('retry-run', 'Scope function dạng extension nào cho phép truy cập đối tượng bằng `this` và trả về giá trị của lambda?', 'Extension run dùng receiver và trả kết quả block.', [['run', 'Kết quả lambda là đầu ra.'], ['apply', 'apply trả object.']], [0], 'single', undefined, true),
    truth('retry-null', 'Trong biểu thức `null?.let { error("x") }`, phần thân lambda vẫn chạy.', false, 'Safe call bỏ qua let.', 'Lambda không được gọi.'),
    fill('retry-config', 'Scope function nào cho phép dùng `this` trong lambda và trả lại chính đối tượng để tiếp tục sử dụng sau khi cấu hình?', 'apply', 'apply có receiver và giữ object.'),
    choice('retry-returns', 'Những scope function nào có thể nhận `String` và trả về một `Int` do lambda tính ra?', 'let và run trả kết quả lambda, có thể khác T.', [['let', 'Tham số String, kết quả Int.'], ['run', 'Receiver String, kết quả Int.'], ['also', 'Giữ String.']], [0, 1], 'multiple'),
    choice('retry-output', 'Dòng này in gì?', 'also trả original String.', [['abc', 'Không đổi giá trị của chuỗi.'], ['3', 'Giá trị block bị bỏ qua.']], [0], 'output', 'println("abc".also { it.length })'),
  ],
  cards: [['returns', 'Hàm nào trả receiver?', 'apply và also.'], ['receiver', 'Hàm nào lấy context qua this?', 'apply, with và run dạng extension.']],
})
