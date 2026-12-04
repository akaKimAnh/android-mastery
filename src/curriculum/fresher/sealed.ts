import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const sealedTypes = kotlinLesson({
  id: 'kotlin-sealed-and-enum', topic: 'sealed', title: 'Sealed types, enum và trạng thái hợp lệ',
  level: 1, module: 'Kotlin Core', prerequisites: ['kotlin-interface-abstract', 'kotlin-control-flow'], minutes: 45,
  overview: 'Biểu diễn từng trạng thái hợp lệ bằng kiểu dữ liệu, để tránh các cờ Boolean và dữ liệu đi kèm có thể mâu thuẫn nhau.',
  objectives: ['Chọn enum khi mỗi ca cùng dạng dữ liệu và sealed khi payload khác nhau.', 'Viết exhaustive when.', 'Giữ mã ổn định khi lưu/publish enum.'],
  definitions: [
    ['Enum', 'Tập các constant cố định, cùng kiểu enum, có thể chứa dữ liệu hoặc hành vi chung. ordinal là vị trí hiện tại.'],
    ['Sealed hierarchy', 'Hệ phân cấp có direct subtype bị giới hạn theo module/package. Các ca có thể có kiểu payload khác nhau.'],
    ['Exhaustive when', 'Biểu thức when được kiểm đủ ca, chẳng hạn các nhánh biết trước của enum hoặc sealed.'],
  ],
  mechanism: [
    'Thay isLoading/isError/data bằng trạng thái có hợp đồng: Pending không có dữ liệu; Ready mang data; Failed giữ lý do. Một instance chỉ thuộc một nhánh nên không sinh tổ hợp bất hợp lệ ngoài thiết kế. Nếu muốn hiển thị dữ liệu cũ khi đang refresh, cho payload thích hợp vào state tương ứng.',
    'Với sealed type, code ở module/package được phép mới khai báo direct subtype phù hợp. Các lớp con gián tiếp đi theo mức mở của parent trực tiếp; khi dùng when, nhánh type check vẫn bao phủ subtypes của kiểu nhánh đó.',
    'Dùng when như expression không có else khi muốn trình biên dịch báo nhánh thiếu khi thêm trạng thái. Ở biên đọc dữ liệu API, enum không biết mã mới của máy chủ; parser cần quyết định unknown, null hoặc fallback an toàn có ghi rõ.',
    'Không lưu ordinal cho database/protocol vì thứ tự enum có thể đổi. Đặt code ổn định và test mapping với dữ liệu cũ. Tên enum cũng có thể bị đổi trong source khi refactor.',
  ],
  examples: [
    ['Tải lịch có ba trạng thái', 'Các tình trạng có payload khác nhau.',
      `sealed interface Page {
    data object Loading : Page
    data class Ready(val count: Int) : Page
    data class Failed(val reason: String) : Page
}

fun text(page: Page): String = when (page) {
    Page.Loading -> "Loading"
    is Page.Ready -> page.count.toString()
    is Page.Failed -> page.reason
}

fun main() {
    println(text(Page.Ready(4)))
    println(text(Page.Failed("Missing")))
}`, '4\nMissing', 'Each subtype exposes payload cần thiết. Thêm một ca trực tiếp mới báo compile lỗi ở when còn thiếu nhánh.'],
    ['Enum mã truyền ổn định', 'Server có thể gửi code lạ; parser giữ ranh giới.',
      `enum class Mode(val code: String) {
    NORMAL("n"), QUIET("q")
}

fun parse(raw: String): Mode? = Mode.entries.firstOrNull { it.code == raw }

fun main() {
    println(parse("q"))
    println(parse("new"))
}`, 'QUIET\nnull', 'entries dùng Kotlin 1.9 trở lên. Code không lệ thuộc ordinal. Parser tách giá trị ngoài miền.'],
  ],
  assumptions: 'Ví dụ Kotlin/JVM, dùng enum entries và data object của Kotlin 1.9 trở lên.',
  applications: [
    ['Tập chế độ offline/auto/manual đã cố định', 'Enum với code ổn định và when theo cam kết của API.', 'Enum gọn khi mỗi ca cùng loại payload. Dữ liệu riêng từng instance cần kiểu khác.'],
    ['Mô hình kết quả domain khác nhau', 'Dùng sealed interface và các data class/data object cho payload riêng.', 'Thêm variant có thể làm nơi gọi hàm cần đổi khi compile lại. Cân nhắc độ ổn định nếu là API công khai.'],
  ],
  mistakes: [
    ['Save ordinal rồi sắp lại enum.', 'Ordinal đổi theo thứ tự khai báo.', 'Lưu mã riêng cho từng trạng thái và đọc được dữ liệu từ phiên bản cũ.'],
    ['Dùng else ẩn khi thêm nhánh giao diện mới.', 'Nhánh mới rơi vào default quá rộng.', 'Khi các ca cùng được sở hữu, dùng exhaustive when và xử lý nhánh mới có chủ đích.'],
  ],
  practices: ['Dùng trạng thái đúng miền thay vì nhiều flag.', 'Tách parser đầu vào chưa biết khỏi enum nội bộ.', 'Test loading, ready, failed và unknown wire code.'],
  summary: ['Enum đại diện giá trị fixed; sealed đại diện các variant payload khác nhau.', 'Exhaustive when và explicit code giúp quản lý thay đổi.'],
  glossary: [['Variant', 'Một lựa chọn trong kiểu tổng, có thể mang payload riêng.'], ['Wire code', 'Giá trị ổn định dùng cho lưu trữ hoặc truyền qua giao thức.']],
  references: [['Kotlin Sealed classes and interfaces', 'https://kotlinlang.org/docs/sealed-classes.html'], ['Kotlin Enum classes', 'https://kotlinlang.org/docs/enum-classes.html']],
  exercises: [
    ['Giờ mở cửa', 'Định nghĩa Access có Closed, Open(capacity). summarize trả Closed hoặc số chỗ. Dùng when exhaustive.',
      'fun main() {\n    println(summarize(Access.Closed))\n    println(summarize(Access.Open(8)))\n}', 'Closed\n8',
      'sealed interface Access {\n    data object Closed : Access\n    data class Open(val capacity: Int) : Access\n}\nfun summarize(access: Access): String = when (access) {\n    Access.Closed -> "Closed"\n    is Access.Open -> access.capacity.toString()\n}',
      'Chỉ Open chứa capacity. Không cần nullable hoặc field giả ở Closed.', ['Xử lý đủ hai variant.', 'Không dùng else che nhánh.']],
    ['Giữ code chế độ lan can', 'Định nghĩa Level enum HIGH mã h và LOW mã l; decode trả null với mã lạ.',
      'fun main() {\n    println(decode("l"))\n    println(decode("new"))\n}', 'LOW\nnull',
      'enum class Level(val code: String) { HIGH("h"), LOW("l") }\nfun decode(value: String): Level? = Level.entries.firstOrNull { it.code == value }',
      'Code là API ổn định. Đổi thứ tự constants không làm sai kết quả cũ.', ['Decode đúng l.', 'Input lạ trả null.', 'Không dùng ordinal.']],
  ],
  interviews: [
    ['Enum hay sealed cho Success(payload) và Failure(error)?', 'Sealed vì mỗi variant có payload khác nhau. Enum hợp khi mỗi ca là một giá trị tĩnh cùng dạng.'],
    ['Tại sao không dùng ordinal để lưu?', 'Thay thứ tự hoặc chèn constant thay đổi ordinal; record cũ có thể decode sai.'],
    ['Khi nào không nên dùng else trong when?', 'Khi muốn compiler nhắc xử lý hết variant nội bộ. Ở biên dữ liệu lạ vẫn cần quy tắc fallback tường minh.'],
  ],
  quiz: [
    choice('variants', 'Nếu mỗi loại kết quả cần mang một bộ dữ liệu riêng, cách khai báo nào phù hợp?', 'Sealed cho nhiều subtype với property riêng.', [['Sealed hierarchy', 'Ready có payload, Loading có thể không có.'], ['Các flag có thể bật cùng lúc', 'Cho phép tổ hợp mâu thuẫn.']], [0], 'single', undefined, true),
    truth('enum-order', 'Giá trị `ordinal` của một hằng enum được giữ nguyên khi đổi thứ tự khai báo.', false, 'ordinal là chỉ số hiện tại.', 'Ghi lại code riêng nếu cần tương thích.'),
    fill('keyword', 'Từ khóa nào dùng để khai báo interface có tập kiểu con trực tiếp bị giới hạn?', 'sealed', 'sealed cho phép compiler biết nhánh hợp lệ.'),
    choice('unknown', 'Máy chủ gửi mã mà phiên bản ứng dụng hiện tại chưa biết. Nên xử lý mã đó như thế nào?', 'Biên parser cần nhận diện dữ liệu lạ.', [['Trả unknown/null theo cam kết của API', 'Bên gọi có đường xử lý an toàn.'], ['Mặc định đọc ordinal 0 mà không ghi nhận', 'Có thể đổi nghĩa dữ liệu.']], [0]),
    choice('exhaustive', 'Khi ánh xạ trạng thái giao diện, lợi ích của `when` dùng như biểu thức trên một kiểu sealed là gì?', 'Compiler kiểm đủ nhánh và nhắc khi chỉnh model.', [['Hiển thị nhánh thiếu lúc biên dịch', 'Sớm phát hiện variant mới.'], ['Tự động thêm dữ liệu từ server', 'Không có side effect đó.']], [0]),
  ],
  retry: [
    choice('retry-mode', 'Có ba mức chất lượng cố định, mỗi mức có mã và nhãn. Dùng kiểu nào để mỗi giá trị biểu thị đúng một mức?', 'Enum có constructor properties dùng chung dạng.', [['enum class', 'Hợp với tập giá trị tĩnh.'], ['Một Boolean cho mỗi mức', 'Có thể đồng thời bật nhiều mức.']], [0], 'single', undefined, true),
    truth('retry-payload', 'Một trường hợp của kiểu sealed có thể là data class mang dữ liệu riêng.', true, 'Mỗi subtype có fields riêng.', 'Không phải mọi variant đều phải là object.'),
    fill('retry-expression', 'Biểu thức Kotlin nào liệt kê các trường hợp của kiểu sealed và trả về một giá trị?', 'when', 'when có thể kiểm exhaustive khi các ca đã bao phủ.'),
    choice('retry-wire', 'Nếu đổi thứ tự khai báo `HIGH` và `LOW`, cách đọc giá trị đã lưu nào vẫn cho kết quả cũ?', 'Stable code không phụ thuộc vị trí.', [['Decode theo code explicit', 'Code thuộc contract lưu.'], ['Decode theo ordinal', 'Ordinal đổi theo thứ tự.']], [0]),
    choice('retry-failure', 'Trong lúc làm mới dữ liệu, màn hình vẫn cần hiển thị dữ liệu cũ. Nên mô hình hóa trạng thái `Refreshing` ra sao?', 'Đưa dữ liệu theo đúng invariant của variant.', [['Refreshing(val previous: Data)', 'Payload được tạo khi thực sự cần.'], ['Giữ nhiều cờ độc lập với nullable data', 'Khó phân biệt tổ hợp hợp lệ.']], [0]),
  ],
  cards: [['sealed-enum', 'Enum hay sealed type khác payload?', 'Sealed khi cần variant có payload động khác kiểu, enum khi cài tập fixed cùng cấu trúc.'], ['ordinal', 'Để lưu enum vào database, tránh điều gì?', 'Tránh ordinal vì thay thứ tự enum đổi ý nghĩa record.']],
})
