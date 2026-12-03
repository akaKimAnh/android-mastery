import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const nullSafety = kotlinLesson({
  id: 'kotlin-null-safety', topic: 'null-safety', title: 'Null safety và smart cast',
  level: 0, module: 'Nền tảng Kotlin', prerequisites: ['kotlin-references'], minutes: 45,
  overview: 'Giữ ý nghĩa của dữ liệu vắng ở biên, đưa chương trình về kiểu chắc chắn rồi mới làm việc.',
  objectives: ['Phân biệt T và T?, safe call và Elvis.', 'Giải thích khi compiler không smart cast property.', 'Chọn fallback hoặc giữ trạng thái vắng theo nghiệp vụ.'],
  definitions: [
    ['Nullable type', 'T? chứa các giá trị T và null. Cần thu hẹp trước khi gọi member đòi T.'],
    ['Smart cast', 'Compiler dùng thông tin control flow để nhìn biểu thức có kiểu hẹp hơn khi chắc giá trị ổn định.'],
    ['Elvis', 'Toán tử ?: trả vế trái nếu khác null, và chỉ đánh giá vế phải nếu cần.'],
  ],
  mechanism: [
    'Đọc chuỗi nullable từ trái sang phải. user?.address?.city bỏ qua các member sau điểm null. Kết quả cuối vẫn nullable. Elvis biến sự thiếu dữ liệu thành mặc định có chủ ý hoặc điều hướng bằng return/throw.',
    'if (id == null) return loại tuyến null. Với local val, compiler ghi nhận các tuyến tiếp theo có id non-null. Một property var hoặc getter có thể đổi giữa hai lần đọc, do đó không thể dùng chung kết quả kiểm tra. val local = object_value.name chỉ đọc một lần.',
    '!! chuyển giả định sang runtime. Java platform type, generic không kiểm chứng, lỗi khởi tạo hoặc !! vẫn có thể gây NPE. Chặn null ở boundary và giữ thông tin nguồn lỗi phù hợp.',
    'Phân biệt null với rỗng hoặc giá trị 0. Trạng thái chưa đo và đã đo 0 khiến UI hoặc thống kê hành xử khác. Dùng String? khi chỉ có một dạng vắng, và trạng thái có kiểu riêng khi cần phân biệt nhiều lý do.',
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
    ['Điều kiện bất biến bắt buộc', 'Dùng requireNotNull tại biên đầu vào đáng tin về contract, thông điệp ghi rõ giá trị cần có.', 'Có lỗi runtime rõ hơn, nhưng dữ liệu người dùng thiếu thường cần feedback hoặc giá trị kết quả có kiểu.'],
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
      'Kiểm format trước khi kiểm giá trị. Không ném lỗi ở dữ liệu nhập thất bại thông thường.', ['Đúng cả bốn ca.', 'Không dùng !!.', 'Không gán mặc định số ghế giả.']],
    ['Hiển thị mã hàng', 'Viết codeLabel với Item có var code. Đọc một lần, trim, viết hoa với uppercase() nếu chuỗi có nội dung, còn lại dùng UNKNOWN.',
      'class Item(var code: String?)\n\nfun main() {\n    println(codeLabel(Item(" x4 ")))\n    println(codeLabel(Item(" ")))\n    println(codeLabel(Item(null)))\n}', 'X4\nUNKNOWN\nUNKNOWN',
      'fun codeLabel(item: Item): String {\n    val code = item.code?.trim() ?: return "UNKNOWN"\n    return if (code.isEmpty()) "UNKNOWN" else code.uppercase()\n}',
      'Safe call tạo snapshot sau chuẩn hóa. Ghi rõ fallback chỉ là label để hiển thị.', ['Đọc item.code một lần.', 'Blank và null dùng fallback.', 'Chuỗi được trim trước khi viết hoa.']],
  ],
  interviews: [
    ['Tại sao val x = owner.prop an toàn hơn check owner.prop hai lần?', 'Biến local giữ một giá trị, compiler có thể track sau check. Getter có thể chạy lại và trả giá trị khác.'],
    ['Safe call có chặn lambda phía sau luôn không?', 'Nếu chuỗi dạng x?.let thì bỏ block khi x null. Nếu x không null mà block trả null, kết quả vẫn null.'],
    ['Khi nào dùng !!?', 'Chỉ khi có invariant ngoài khả năng compiler và cần bộc lộ lỗi khi bị phá. Thường requireNotNull hoặc tái cấu trúc biểu thức cho lỗi rõ hơn.'],
  ],
  quiz: [
    choice('nullable', 'Biểu thức nào gọi length an toàn với name: String??', 'Safe call trả Int? nếu receiver có thể vắng.', [['name?.length', 'Bỏ gọi khi name null.'], ['name.length', 'Compiler không cho dereference trực tiếp.']], [0], 'single', undefined, true),
    truth('elvis-eager', 'Vế phải của ?: luôn được đánh giá.', false, 'Chỉ chạy khi vế trái null.', 'Khi vế trái có giá trị, Kotlin bỏ vế phải.'),
    fill('symbol', 'Điền toán tử Kotlin chọn fallback nếu kết quả bên trái là null.', '?:', 'Elvis chọn vế phải khi vế trái trả null.'),
    choice('output', 'Dòng này in gì?', 'Safe call trả null, Elvis lấy 4.', [['4', 'Fallback.'], ['null', 'Elvis đã thay null.']], [0], 'output', 'val name: String? = null\nprintln(name?.length ?: 4)'),
    choice('smart-cast', 'Chọn cách giữ một lần đọc var property trước xử lý.', 'Cả hai dùng một giá trị ổn định trong body.', [['Lấy local val rồi kiểm', 'Theo dõi được stable local.'], ['Dùng ?.let với tham số lambda rõ tên', 'Giá trị checked được đưa vào lambda.'], ['Đọc property lại sau check thủ công', 'Giá trị có thể đổi.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-boundary', 'parse Int từ input sai format, cần kết quả vắng mà không ném lỗi. Chọn gì?', 'toIntOrNull có contract báo thất bại bằng null.', [['toIntOrNull()', 'Đúng với biểu diễn kết quả vắng.'], ['toInt()', 'Ném NumberFormatException khi không parse được.']], [0], 'single', undefined, true),
    truth('retry-blank', 'Với x = "", biểu thức x ?: "fallback" trả fallback.', false, 'Chuỗi rỗng không phải null.', 'Elvis không kiểm giá trị blank.'),
    fill('retry-safe', 'Điền toán tử gọi member có kiểm tra receiver null.', '?.', 'Safe call trả null thay cho việc dereference null.'),
    choice('retry-output', 'Dòng cuối in gì?', 'Elvis không chạy khi kết quả length bằng 0.', [['0', 'Length của chuỗi rỗng khác null.'], ['9', '0 không phải null.']], [0], 'output', 'val x: String? = ""\nprintln(x?.length ?: 9)'),
    choice('retry-meaning', 'Khi null biểu thị chưa cân và 0 biểu thị cân được 0 kg, chọn gì?', 'Giữ hai trạng thái riêng ở model.', [['Dùng Int? hoặc kiểu trạng thái', 'Model còn phân biệt vắng và giá trị.'], ['Trả 0 cho mọi input thiếu', 'Mất ý nghĩa trạng thái.']], [0]),
  ],
  cards: [['stable', 'Property var bị từ chối smart cast thì làm gì?', 'Đọc một lần sang local val hoặc dùng safe call.'], ['elvis', 'Elvis xem 0 và chuỗi rỗng là thiếu không?', 'Không. Chỉ kiểm null.']],
})
