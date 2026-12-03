import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const scopeFunctions = kotlinLesson({
  id: 'kotlin-scope-functions', topic: 'scope', title: 'Scope functions: receiver và giá trị trả về',
  level: 1, module: 'Kotlin Core', prerequisites: ['kotlin-references', 'kotlin-lambdas'], minutes: 45,
  overview: 'Đọc chain theo hai câu hỏi: đối tượng xuất hiện thế nào trong lambda và giá trị nào đi tiếp sau lambda?',
  objectives: ['Phân biệt it, this và receiver bên ngoài.', 'Dự đoán kiểu trả về của let, run, with, apply, also.', 'Viết lại chain khó đọc bằng biến rõ tên.'],
  definitions: [
    ['Lambda có receiver', 'Lambda dạng T.() -> R cho phép gọi thành viên của T qua this và có thể bỏ this.'],
    ['Đối số lambda', 'Lambda (T) -> R nhận object qua tham số đặt tên, hoặc it nếu chỉ có một tham số và không đặt tên.'],
    ['Scope', 'Phạm vi tạm thời cho đoạn tính toán. Hàm scope có quy tắc lexical bình thường; nó không tạo thread hay transaction.'],
  ],
  mechanism: [
    'Bảng quyết định theo cặp (cách truy cập, giá trị trả về): let (it, kết quả lambda), also (it, object), apply (this, object), extension run và with (this, kết quả lambda). with(x) nhận x làm tham số. run { ... } không có object receiver và trả kết quả block.',
    'Đọc từ trái sang phải: x.apply { configure() }.also { audit(it) }.run { summary() }. apply và also giữ object x trong chain. run đổi phần còn lại sang kiểu mà summary trả về. also giữ x dù câu lệnh cuối của lambda có giá trị khác.',
    'nullable?.let tạo hai luồng: nếu nullable null thì lambda bỏ qua và biểu thức trả null; nếu lambda chạy, kết quả có thể vẫn null. Elvis sau ?.let xử lý cả hai nguồn null. Với yêu cầu phân biệt dữ liệu vắng và xử lý thất bại, mô hình hóa kết quả riêng.',
    'Hai scope có this dễ che receiver ngoài; đặt tên tham số, dùng biến hoặc chọn hàm với it giúp người đọc theo dõi quyền ghi. Evaluate biểu thức có side effect một lần trước khi chọn đường đi.',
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
    ['Nullable từ hai nguồn', 'Theo dõi block chạy khi input rỗng và khi input không hợp lệ.',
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
}`, '-1\nattempt\n-1\nattempt\n8', 'safe call bỏ qua block ở ca null. bad chạy block nhưng toIntOrNull trả null. Hai ca cùng fallback.'],
  ],
  applications: [
    ['Khởi tạo đối tượng có cấu hình nhiều thuộc tính', 'Dùng apply khi mục đích là giữ đối tượng vừa cấu hình.', 'Nếu constructor có named argument rõ ràng, constructor tránh tạo trạng thái tạm chưa hợp lệ.'],
    ['Quan sát luồng dữ liệu', 'Dùng also cho side effect nhẹ với tham số rõ tên.', 'Việc ghi dữ liệu hoặc xử lý lỗi phức tạp nên hiện rõ thành câu lệnh riêng.'],
    ['Tính giá trị từ nhiều thuộc tính của một đối tượng', 'Dùng with(obj) hoặc obj.run khi this không mơ hồ.', 'Cùng logic bằng biến tên obj giúp phân biệt hai đối tượng trong tác vụ ghép dữ liệu.'],
  ],
  mistakes: [
    ['Chain cho ra kiểu sai dù dòng cuối block tính tổng.', 'Dùng apply hoặc also, các hàm này trả object.', 'Dùng let/run nếu caller cần kết quả tính toán.'],
    ['Setter cập nhật nhầm object trong hai apply lồng nhau.', 'Receiver gần nhất có tên thuộc tính giống receiver ngoài.', 'Dùng hai biến hoặc setter với receiver được nêu đích danh.'],
  ],
  practices: ['Chọn scope function theo contract ưu tiên khả năng đọc.', 'Đặt tên tham số lambda có nhiều đối tượng tương tự.', 'Thoát chain thành biến riêng trước thao tác kéo theo lỗi hoặc side effect quan trọng.'],
  summary: ['Tách cách truy cập khỏi kiểu kết quả.', 'Safe call áp dụng ở nơi gọi; let tự thân có thể nhận một đối tượng nullable.'],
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
    choice('apply-result', 'Kết quả của StringBuilder().apply { append("a"); 10 } là gì?', 'apply trả receiver StringBuilder.', [['StringBuilder', 'Receiver đi tiếp.'], ['10', 'Giá trị cuối block không phải kết quả apply.']], [0], 'single', undefined, true),
    choice('it-functions', 'Chọn các hàm lấy context qua tham số lambda.', 'let và also nhận tham số.', [['let', 'Dùng it hoặc tên tự đặt.'], ['also', 'Dùng it hoặc tên tự đặt.'], ['with', 'with truyền context làm receiver.']], [0, 1], 'multiple'),
    truth('with-extension', 'with là extension phải gọi dạng item.with.', false, 'with(item) nhận item làm đối số thường.', 'Cú pháp extension thuộc let, also, apply, run có receiver.'),
    fill('side-effect', 'Điền hàm kiểu it, trả context object và dùng cho side effect.', 'also', 'also giữ receiver và cho phép đặt tên tham số lambda.'),
    choice('output-let', 'Dòng sau in gì?', 'let trả kết quả length; 3 + 1 = 4.', [['4', 'Tính từ độ dài.'], ['abc1', 'Chain không còn giữ String.']], [0], 'output', 'println("abc".let { it.length } + 1)'),
  ],
  retry: [
    choice('retry-run', 'Muốn gọi thuộc tính receiver qua this và trả kết quả tính toán trên nó, chọn hàm extension nào?', 'Extension run dùng receiver và trả kết quả block.', [['run', 'Kết quả lambda là đầu ra.'], ['apply', 'apply trả object.']], [0], 'single', undefined, true),
    truth('retry-null', 'null?.let { error("x") } chạy block.', false, 'Safe call bỏ qua let.', 'Lambda không được gọi.'),
    fill('retry-config', 'Điền hàm dùng this và trả receiver đã cấu hình.', 'apply', 'apply có receiver và giữ object.'),
    choice('retry-returns', 'Chọn các hàm có thể trả một Int tính trong block khi receiver là String.', 'let và run trả kết quả lambda, có thể khác T.', [['let', 'Tham số String, kết quả Int.'], ['run', 'Receiver String, kết quả Int.'], ['also', 'Giữ String.']], [0, 1], 'multiple'),
    choice('retry-output', 'Dòng này in gì?', 'also trả original String.', [['abc', 'Không đổi giá trị của chuỗi.'], ['3', 'Giá trị block bị bỏ qua.']], [0], 'output', 'println("abc".also { it.length })'),
  ],
  cards: [['returns', 'Hàm nào trả receiver?', 'apply và also.'], ['receiver', 'Hàm nào lấy context qua this?', 'apply, with và run dạng extension.']],
})
