import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const nullSafety = kotlinLesson({
  id: 'kotlin-null-safety', topic: 'null-safety', title: 'Null safety và smart cast',
  level: 0, module: 'Nền tảng Kotlin', prerequisites: ['kotlin-references'], minutes: 45,
  overview: 'Khi một giá trị có thể thiếu, hãy xác định null có ý nghĩa gì rồi chọn kiểm tra, bỏ qua hoặc dùng giá trị thay thế.',
  objectives: ['Phân biệt T với T? và cách dùng ?. và ?:.', 'Giải thích khi nào trình biên dịch không thể smart cast một thuộc tính.', 'Quyết định khi nào dùng giá trị mặc định và khi nào giữ null.'],
  definitions: [
    ['Nullable type', 'Kiểu T? nhận các giá trị kiểu T và cả null. Dùng kiểm tra null hoặc safe call khi truy cập thành viên của T.'],
    ['Smart cast', 'Sau khi phân tích các nhánh chạy của chương trình, trình biên dịch có thể tự dùng một kiểu cụ thể hơn nếu chắc chắn giá trị vẫn thỏa điều kiện đã kiểm tra.'],
    ['Elvis', 'Toán tử ?: lấy giá trị bên trái nếu giá trị đó khác null. Kotlin chỉ tính vế phải khi vế trái là null.'],
  ],
  mechanism: [
    'Đọc user?.address?.city từ trái sang phải. Nếu user là null, Kotlin bỏ qua address và city. Nếu address là null thì Kotlin bỏ qua city. Kết quả có thể là null. Dùng ?: nếu cần giá trị thay thế, trả về sớm hoặc báo lỗi khi dữ liệu thiếu.',
    'Sau if (id == null) return, chương trình chỉ đi tiếp nếu id khác null. Với id là val cục bộ, trình biên dịch có thể dựa vào điều đó để smart cast. Nếu id là thuộc tính thay đổi được hoặc có getter tính lại, hãy đọc nó vào một val cục bộ rồi kiểm tra chính biến đó.',
    'Toán tử !! yêu cầu chương trình tin rằng giá trị khác null. Nếu giả định sai, chương trình ném NullPointerException khi chạy. Hãy kiểm tra những giá trị có thể thiếu ngay khi nhận từ API, Java hoặc dữ liệu người dùng và giữ đủ thông tin để biết lỗi từ đâu.',
    'null, chuỗi rỗng và số 0 có thể mang ý nghĩa khác nhau. Chẳng hạn, một thiết bị chưa đo khác với thiết bị đã đo được 0. Dùng kiểu nullable nếu chỉ cần biểu diễn một kiểu thiếu dữ liệu. Nếu nhiều nguyên nhân dẫn đến thiếu dữ liệu và giao diện cần phân biệt chúng, hãy dùng kiểu trạng thái riêng.',
  ],
  examples: [
    ['Một bước xác thực đầu vào', 'Đọc số rồi từ chối cả chuỗi rỗng và chuỗi sai định dạng.',
      `fun validPort(raw: String?): Int? {
    val port = raw?.trim()?.toIntOrNull() ?: return null
    return port.takeIf { it in 1..65535 }
}

fun main() {
    println(validPort(" 80 "))
    println(validPort("70000"))
    println(validPort(null))
}`, '80\nnull\nnull', 'Elvis xử lý các nguồn null của parse. Sau return sớm, port có kiểu Int; kiểm miền cổng tách khỏi parse.'],
    ['Snapshot property var một lần', 'Giá trị preference có thể thay đổi. Hàm cần xử lý nhất quán một lần đọc.',
      `class Settings(var nick: String?)

fun label(settings: Settings): String {
    val nick = settings.nick ?: return "Guest"
    if (nick.isBlank()) return "Guest"
    return nick.trim()
}

fun main() {
    println(label(Settings(null)))
    println(label(Settings("  Linh  ")))
}`, 'Guest\nLinh', 'Sau Elvis, nick là String. Getter của settings.nick chỉ chạy một lần trong label.'],
  ],
  applications: [
    ['Placeholder tên hiển thị', 'Có thể đưa fallback ở tầng trình bày nếu tên chỉ là nhãn.', 'Giữ null trong model khi các tầng khác cần biết dữ liệu chưa được cung cấp.'],
    ['Điều kiện bất biến bắt buộc', 'Dùng requireNotNull tại biên đầu vào đáng tin về contract, thông điệp ghi rõ giá trị cần có.', 'Có lỗi khi chạy rõ hơn, nhưng dữ liệu người dùng thiếu thường cần feedback hoặc giá trị kết quả có kiểu.'],
  ],
  mistakes: [
    ['Smart cast lỗi với var property.', 'Compiler không bảo đảm hai lần đọc ra cùng giá trị.', 'Chụp local val rồi kiểm hoặc dùng safe-call.'],
    ['Đưa về 0 khi parse số thất bại.', 'Trộn kết quả hợp lệ 0 và input lỗi.', 'Giữ null hoặc state Invalid thay vì ép thành số mặc định.'],
  ],
  practices: ['Giữ nullable ở biên nơi thật sự có thể thiếu.', 'Kiểm thử null, blank, malformed và giá trị hợp lệ riêng.', 'Với Java boundary, khai báo kiểu Kotlin nullable trước khi validate nếu API không có annotation đáng tin.'],
  summary: ['Safe call bảo toàn khả năng null. Elvis chọn chính sách cho null.', 'Smart cast phụ thuộc tuyến điều khiển và độ ổn định của biểu thức.'],
  glossary: [['NPE', 'NullPointerException khi dereference null trong trường hợp runtime cho phép.'], ['Platform type', 'Kiểu từ Java mà compiler Kotlin không thể áp nullability đầy đủ.']],
  references: [['Kotlin Null safety', 'https://kotlinlang.org/docs/null-safety.html'], ['Kotlin Type checks and casts', 'https://kotlinlang.org/docs/typecasts.html']],
  exercises: [
    ['Đọc số ghế', 'Viết seat trả Int dương nếu parse được sau trim. Dữ liệu vắng, sai hoặc <=0 trả null.',
      'fun main() {\n    println(seat(" 3 "))\n    println(seat("0"))\n    println(seat("abc"))\n    println(seat(null))\n}', '3\nnull\nnull\nnull',
      'fun seat(raw: String?): Int? {\n    val parsed = raw?.trim()?.toIntOrNull() ?: return null\n    return parsed.takeIf { it > 0 }\n}',
      'Kiểm format trước khi kiểm giá trị. Không ném ngoại lệ ở dữ liệu nhập thất bại thông thường.', ['Đúng cả bốn ca.', 'Không dùng !!.', 'Không gán mặc định số ghế giả.']],
    ['Hiển thị mã hàng', 'Viết codeLabel với Item có var code. Đọc một lần, trim, viết hoa với uppercase() nếu chuỗi có nội dung, còn lại dùng UNKNOWN.',
      'class Item(var code: String?)\n\nfun main() {\n    println(codeLabel(Item(" x4 ")))\n    println(codeLabel(Item(" ")))\n    println(codeLabel(Item(null)))\n}', 'X4\nUNKNOWN\nUNKNOWN',
      'fun codeLabel(item: Item): String {\n    val code = item.code?.trim() ?: return "UNKNOWN"\n    return if (code.isEmpty()) "UNKNOWN" else code.uppercase()\n}',
      'Safe call tạo snapshot sau chuẩn hóa. Ghi rõ fallback chỉ là label để hiển thị.', ['Đọc item.code một lần.', 'Blank và null dùng fallback.', 'Chuỗi được trim trước khi viết hoa.']],
  ],
  interviews: [
    ['Tại sao val x = owner.prop an toàn hơn check owner.prop hai lần?', 'Biến local giữ một giá trị, trình biên dịch có thể track sau check. Getter có thể chạy lại và trả giá trị khác.'],
    ['Safe call có chặn lambda phía sau luôn không?', 'Nếu chuỗi dạng x?.let thì bỏ block khi x null. Nếu x không null mà block trả null, kết quả vẫn null.'],
    ['Khi nào dùng !!?', 'Chỉ khi có invariant ngoài khả năng compiler và cần bộc lộ lỗi khi bị phá. Thường requireNotNull hoặc tái cấu trúc biểu thức cho lỗi rõ hơn.'],
  ],
  quiz: [
    choice('nullable', 'Biến `name` có kiểu `String?`. Biểu thức nào đọc độ dài nếu `name` khác `null` và trả về `null` nếu `name` là `null`?', '`name?.length` chỉ đọc `length` khi `name` khác `null`.', [['name?.length', 'Bỏ gọi khi name null.'], ['name.length', 'Compiler không cho dereference trực tiếp.']], [0], 'single', undefined, true),
    truth('elvis-eager', 'Kotlin luôn tính vế phải của toán tử `?:`, kể cả khi vế trái khác `null`.', false, 'Chỉ chạy khi vế trái null.', 'Khi vế trái có giá trị, Kotlin bỏ vế phải.'),
    fill('symbol', 'Ký hiệu nào dùng để lấy giá trị thay thế khi biểu thức bên trái cho kết quả `null`?', '?:', 'Elvis chọn vế phải khi vế trái trả null.'),
    choice('output', 'Dòng này in gì?', 'Safe call trả null, Elvis lấy 4.', [['4', 'Đây là giá trị dùng khi không có dữ liệu.'], ['null', 'Elvis đã thay null.']], [0], 'output', 'val name: String? = null\nprintln(name?.length ?: 4)'),
    choice('smart-cast', 'Một thuộc tính kiểu `String?` có thể thay đổi giữa hai lần đọc. Cách nào vừa kiểm tra `null` vừa xử lý đúng giá trị đã đọc?', 'Cả hai dùng một giá trị ổn định trong body.', [['Gán vào một biến `val` cục bộ rồi kiểm tra biến đó', 'Theo dõi được stable local.'], ['Dùng `?.let` và xử lý giá trị qua tham số lambda', 'Giá trị checked được đưa vào lambda.'], ['Kiểm tra thuộc tính rồi đọc trực tiếp thuộc tính lần nữa', 'Giá trị có thể đổi.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-boundary', 'Hàm nào chuyển chuỗi thành `Int` và trả về `null` nếu chuỗi không biểu diễn một số nguyên hợp lệ?', 'toIntOrNull có quy ước rõ ràng báo thất bại bằng null.', [['toIntOrNull()', 'Đúng với biểu diễn kết quả vắng.'], ['toInt()', 'Ném NumberFormatException khi không parse được.']], [0], 'single', undefined, true),
    truth('retry-blank', 'Với `x = ""`, biểu thức `x ?: "fallback"` trả về chuỗi `"fallback"`.', false, 'Chuỗi rỗng không phải null.', 'Elvis không kiểm giá trị blank.'),
    fill('retry-safe', 'Ký hiệu nào cho phép truy cập thuộc tính hoặc gọi hàm và trả về `null` nếu đối tượng bên trái là `null`?', '?.', 'Safe call trả null thay cho việc dereference null.'),
    choice('retry-output', 'Dòng cuối in gì?', 'Elvis không chạy khi kết quả length bằng 0.', [['0', 'Length của chuỗi rỗng khác null.'], ['9', '0 không phải null.']], [0], 'output', 'val x: String? = ""\nprintln(x?.length ?: 9)'),
    choice('retry-meaning', 'Cần phân biệt chưa cân với kết quả cân bằng 0 kg. Cách biểu diễn nào giữ được cả hai trường hợp?', 'Giữ hai trạng thái riêng ở model.', [['Dùng Int? hoặc kiểu trạng thái', 'Model còn phân biệt vắng và giá trị.'], ['Trả 0 cho mọi input thiếu', 'Mất ý nghĩa trạng thái.']], [0]),
  ],
  cards: [['stable', 'Property var bị từ chối smart cast thì làm gì?', 'Đọc một lần sang local val hoặc dùng safe call.'], ['elvis', 'Elvis xem 0 và chuỗi rỗng là thiếu không?', 'Không. Chỉ kiểm null.']],
})
