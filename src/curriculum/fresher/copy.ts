import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const dataCopy = kotlinLesson({
  id: 'kotlin-data-copy', topic: 'copy', title: 'Data class, snapshot và ranh giới của copy()',
  level: 1, module: 'Kotlin Core', prerequisites: ['kotlin-references'], minutes: 50,
  overview: 'Thiết kế data class sao cho phép so sánh phản ánh đúng dữ liệu. Tạo bản nháp có thể sửa riêng ngay cả khi đối tượng chứa danh sách lồng nhau.',
  objectives: ['Xác định thuộc tính tham gia equality, destructuring và copy.', 'Chẩn đoán alias ở lớp container và phần tử.', 'Chọn snapshot đủ sâu và kiểm tra bằng phép thay đổi.'],
  definitions: [
    ['Data property', 'Thuộc tính là val hoặc var trong primary constructor của data class. Compiler dùng chúng khi sinh equals, hashCode, toString, componentN và copy.'],
    ['Shallow copy', 'Tạo đối tượng ngoài mới bằng các đối số hiện tại. Một đối số là tham chiếu vẫn trỏ đến đối tượng cũ nếu bên gọi giữ giá trị mặc định.'],
    ['Deep copy', 'Sao chép trạng thái có thể sửa bên dưới theo một ranh giới sở hữu đã xác định. Graph có vòng hoặc quan hệ cần giữ định danh đòi hỏi quy tắc riêng.'],
  ],
  mechanism: [
    'Viết lại theo model tư duy: với data class Book(val title: String, val tags: MutableList<String>), book.copy(title = "Mới") tương đương khởi tạo Book("Mới", book.tags). Compiler không biết tags thuộc riêng từng bản nháp hay cần chia sẻ.',
    'Thuộc tính đặt trong thân class có thể là cache cục bộ hoặc trạng thái ngoài data properties. Nó chạy initializer ở instance mới và không được truyền qua copy. Nếu trường mô tả một phần danh tính nghiệp vụ, đưa trường vào constructor hoặc định nghĩa equality phù hợp với contract.',
    'Với container của phần tử khả biến, đánh dấu từng nơi có setter hoặc quyền thêm/xóa. Nếu sửa quantity thì tách phần tử. Nếu chỉ thêm dòng và Line bất biến thì tách cấu trúc danh sách khi cần. Nếu model bất biến được thực thi ở biên, chia sẻ các phần nguyên vẹn giúp giảm cấp phát.',
  ],
  examples: [
    ['Thuộc tính trong thân class', 'Mỗi phiên bản dữ liệu cần phân biệt title; bộ đếm được dùng nội bộ.',
      `data class Song(val title: String) {
    var plays = 0
}

fun main() {
    val original = Song("Rain")
    original.plays = 10
    val copy = original.copy()
    println(copy.plays)
    println(original == copy)
    println(original === copy)
}`, '0\ntrue\nfalse', 'Instance mới chạy initializer của plays. Equality dùng title; JVM tạo hai instance riêng.'],
    ['Copy phần mutable cần cô lập', 'Một phiếu tập luyện giữ nhiều dòng số lần lặp.',
      `data class SetEntry(var reps: Int)
data class Workout(val name: String, val entries: MutableList<SetEntry>)

fun main() {
    val saved = Workout("A", mutableListOf(SetEntry(8)))
    val draft = saved.copy(entries = saved.entries.map { it.copy() }.toMutableList())
    draft.entries.first().reps = 10
    draft.entries.add(SetEntry(6))
    println(saved.entries.map { it.reps })
    println(draft.entries.map { it.reps })
}`, '[8]\n[10, 6]', 'map tạo phần tử mới, toMutableList cung cấp container chỉnh sửa độc lập. Workout giữ name bất biến.'],
  ],
  applications: [
    ['Cập nhật dữ liệu màn hình', 'Dùng copy cho một UI state với trường bất biến và publish một state mới.', 'Sao chép wrapper nhẹ, nhưng dữ liệu dùng chung phải đáp ứng contract bất biến.'],
    ['Deep copy graph dữ liệu', 'Chỉ viết copy riêng khi xác định rõ vòng đời, định danh và quan hệ tham chiếu cần giữ.', 'Sao chép ngây thơ có thể lặp ở graph có vòng và nhân bản thực thể chung. ID hoặc DTO phẳng có thể đơn giản hơn.'],
  ],
  mistakes: [
    ['Đổi trường status trong thân class mà UI cho rằng dữ liệu không đổi.', 'Status bị loại khỏi equals được sinh.', 'Đưa thuộc tính vào primary constructor nếu data class cần dùng nó để so sánh hoặc sao chép.'],
    ['Tạo bản nháp qua copy nhưng Hủy vẫn làm đổi bản gốc.', 'Field list hoặc phần tử bị chia sẻ.', 'Viết bài kiểm thử thay cả phần tử lẫn cấu trúc. Tách tầng bị ghi hoặc thay model bất biến.'],
    ['Bản sao mặc định có key giống hệt bản gốc trong database.', 'copy giữ giá trị ID nếu caller không truyền ID mới.', 'Tách thao tác cập nhật cùng record và nhân bản thành record mới ở repository.'],
  ],
  practices: ['Ghi rõ nghĩa của equality trước khi chọn data class cho entity.', 'Ưu tiên named argument để thấy thuộc tính nào được thay khi copy.', 'Test equality, identity và khả năng cô lập bằng các assertion riêng.'],
  summary: ['Thuộc tính constructor xác định phần dữ liệu được sinh tự động.', 'copy chạy constructor với giá trị đối số; sao chép trạng thái lồng cần được viết rõ.'],
  glossary: [['Destructuring', 'Tách dữ liệu thành biến theo thứ tự componentN.'], ['Ownership', 'Quyền sửa và trách nhiệm bảo toàn trạng thái sau khi truyền dữ liệu qua biên.']],
  references: [['Kotlin Data classes', 'https://kotlinlang.org/docs/data-classes.html'], ['Kotlin Equality', 'https://kotlinlang.org/docs/equality.html']],
  exercises: [
    ['Sao chép cấu hình điều hòa', 'Viết changeMode để cập nhật mode và giữ nhiệt độ. Kiểm tra đối tượng cấu hình gốc.',
      `data class Climate(val celsius: Int, val mode: String)

fun main() {
    val saved = Climate(23, "dry")
    val updated = changeMode(saved, "cool")
    println(saved.mode)
    println(updated.celsius)
    println(updated.mode)
}`, 'dry\n23\ncool',
      'fun changeMode(saved: Climate, mode: String): Climate = saved.copy(mode = mode)',
      'Int và String được truyền lại an toàn. Cấu hình gốc không có đường ghi qua updated.', ['Không đổi saved.', 'Giữ nhiệt độ và đổi đúng mode.']],
    ['Tách bản nháp phiên đọc', 'Viết duplicate để thay đổi số trang ở draft mà saved giữ nguyên. Bản nháp cần thêm được phần tử.',
      `data class Reading(var pages: Int)
data class Log(val entries: MutableList<Reading>)

fun main() {
    val saved = Log(mutableListOf(Reading(12)))
    val draft = duplicate(saved)
    draft.entries[0].pages = 20
    draft.entries.add(Reading(5))
    println(saved.entries.map { it.pages })
    println(draft.entries.map { it.pages })
}`, '[12]\n[20, 5]',
      'fun duplicate(log: Log): Log = log.copy(entries = log.entries.map { it.copy() }.toMutableList())',
      'Clone Reading bằng copy đủ vì chỉ có Int mutable. Tạo container mới để cô lập thao tác thêm.', ['Không chung container.', 'Không chung Reading đã có.', 'Danh sách rỗng hoạt động.']],
  ],
  interviews: [
    ['Vì sao a == a.copy() có thể đúng dù !==?', 'equals của data class so data properties. === kiểm định danh của instance ngoài.'],
    ['Giải thích mất dữ liệu khi copy một model có trường body.', 'copy chỉ truyền data properties; trường thân class chạy initializer theo constructor mới. Kiểm tra cách trường đó thuộc model hay là trạng thái phụ.'],
    ['Khi nào immutable model vẫn có lỗi alias?', 'Khi val giữ collection read-only nhưng backing collection hoặc phần tử khả biến bị caller khác sửa. Thiết kế ownership là một phần của bất biến.'],
  ],
  quiz: [
    choice('constructor', 'Với `data class A(val id: Int) { var text = "" }`, Kotlin dùng thuộc tính nào trong hàm `equals()` được sinh tự động?', 'Data properties đến từ primary constructor.', [['id', 'id được khai báo ở constructor.'], ['text', 'text nằm trong thân class.'], ['Cả hai', 'Compiler không đưa trường body vào equals được sinh.']], [0], 'single', undefined, true),
    truth('wrapper', 'Gọi hàm `copy()` do Kotlin sinh cho một data class sẽ tạo một đối tượng data class mới.', true, 'Constructor tạo instance mới.', 'copy không đơn thuần gán cùng tham chiếu ngoài.'),
    fill('arg', 'Hàm nào do Kotlin sinh cho data class cho phép tạo một bản sao và thay riêng một giá trị trong constructor chính? Nhập tên hàm.', ['copy', 'copy()'], '`copy()` giữ giá trị cũ cho các tham số bạn không truyền.'),
    choice('shared', 'Bản sao data class vẫn dùng cùng một `MutableList` với bản gốc. Những nhận định nào đúng khi truy cập danh sách qua hai đối tượng?', 'Hai đường gọi ghi vào cùng list.', [['add ở bản sao ảnh hưởng gốc', 'Cùng container.'], ['Có thể kiểm tra list bằng ===', 'Hai list reference cùng định danh.'], ['Thay field copy bằng argument khiến original đổi field', 'Named argument chỉ đi vào constructor mới.']], [0, 1], 'multiple'),
    choice('default', 'Đoạn này in gì?', 'Trường body được khởi tạo lại thành 2.', [['2', 'Default initializer chạy lại.'], ['8', 'n không đi qua copy.']], [0], 'output', 'data class X(val id: Int) { var n = 2 }\nval a = X(1)\na.n = 8\nprintln(a.copy().n)'),
  ],
  retry: [
    truth('retry-id', 'Thuộc tính `id` nằm trong constructor chính. Nếu gọi `a.copy()` mà không truyền đối số, `id` của bản sao bằng `id` của `a`.', true, 'Đối số mặc định lấy ID hiện tại.', 'Instance mới không sinh ID mới trừ khi logic riêng làm việc đó.'),
    choice('retry-wrapped', 'Phần tử có thuộc tính `var details: MutableList<String>` trong constructor chính. Sau `it.copy()`, đối tượng gốc và bản sao còn dùng chung phần nào?', 'MutableList trong từng phần tử giữ cùng reference.', [['details', 'Copy lớp ngoài của phần tử.'], ['Chính phần tử it', 'Wrapper phần tử đã mới.']], [0], 'single', undefined, true),
    choice('retry-equality', 'Đoạn mã so sánh hai đối tượng có cùng `id` nhưng khác `count` sẽ in gì?', 'Equality mặc định chỉ xét id.', [['true', 'Cùng id.'], ['false', 'Trường body không được xét.']], [0], 'output', 'data class Item(val id: Int) { var count = 0 }\nval a = Item(1)\nval b = Item(1)\nb.count = 5\nprintln(a == b)'),
    fill('retry-destruct', 'Khi tách một data class bằng `val (a, b) = item`, phương thức nào cung cấp giá trị của `b`? Nhập tên phương thức.', ['component2', 'component2()'], 'Kotlin gọi `component1()` cho `a` và `component2()` cho `b`.'),
    choice('retry-scope', 'Khi nào sao chép nông (shallow copy) đủ để dùng bản sao mà không lo bản gốc thay đổi ngoài ý muốn?', 'Chia sẻ giá trị bất biến không mang theo quyền sửa.', [['Mọi trường con bất biến theo cam kết của API', 'Hai snapshot có thể dùng chung an toàn.'], ['Một MutableList được ghi bởi cả hai snapshot', 'Thao tác ghi vẫn lộ qua alias.']], [0]),
  ],
  cards: [['body', 'Thuộc tính trong body có đi vào copy mặc định không?', 'Không. Nó chạy initializer khi tạo instance mới.'], ['ownership', 'Kiểm tra deep-copy có phù hợp ra sao?', 'Sửa state từ bản nháp ở từng tầng cần cô lập rồi kiểm tra dữ liệu gốc.']],
})
