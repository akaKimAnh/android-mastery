import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const equality = kotlinLesson({
  id: 'kotlin-equality', topic: 'equality', title: 'Equality, hashCode và khóa trong Map/Set',
  level: 0, module: 'Nền tảng Kotlin', prerequisites: ['kotlin-references'], minutes: 45,
  overview: 'Phân biệt hai đối tượng có giá trị bằng nhau với hai tham chiếu đến cùng một đối tượng. Hiểu vì sao khóa trong HashMap cần giữ cách so sánh và mã băm ổn định.',
  objectives: ['Phân biệt == với === và so array theo nội dung.', 'Áp dụng contract equals/hashCode.', 'Thiết kế khóa băm ổn định và kiểm collision.'],
  definitions: [
    ['Structural equality', 'Phép == của Kotlin áp dụng contract equality của kiểu và xử lý null. Lớp có thể định nghĩa equals phù hợp.'],
    ['Referential equality', '=== kiểm cùng đối tượng đối với tham chiếu đối tượng. Biểu diễn primitive/boxing có quy tắc JVM riêng; không dùng toán tử này làm equality số hoặc String.'],
    ['Hash code', 'Chữ ký số dùng để giới hạn nơi cần tìm trong cấu trúc băm. Hai khóa bằng nhau bắt buộc có hash bằng nhau; collision giữa khóa khác vẫn có thể xảy ra.'],
  ],
  mechanism: [
    'Với class thường chưa override equals, so sánh có thể rơi về định danh. Data class sinh equality từ data properties trừ trường hợp có implementation được giữ. Array trên JVM cần contentEquals để so phần tử; array lồng dùng contentDeepEquals khi contract cần đi sâu.',
    'HashMap/HashSet tính hash của khóa rồi xét equals cho ứng viên phù hợp. Đó là lý do custom equals phải đi kèm hashCode nhất quán. Không dùng hash làm ID duy nhất; output của hash không đại diện đầy đủ mọi field.',
    'Giữ các trường tham gia equality/hashCode ổn định trong lúc nằm trong cấu trúc băm. Nếu hash đổi sau khi insert, lookup có thể tìm bucket khác. Khóa immutable theo định danh nghiệp vụ ổn định thường tốt hơn cả object đang sửa.',
    'Viết equals sao cho phản xạ, đối xứng, bắc cầu và nhất quán theo dữ liệu ổn định, khác null. Thận trọng khi so base/subclass có thêm field. Khi contract không rõ, wrapper key tách riêng giúp tránh thay đổi equality toàn model.',
  ],
  examples: [
    ['Bằng nội dung hay cùng instance?', 'Hai id có cùng dữ liệu nhưng được khởi tạo riêng; hai array chứa cùng phần tử.',
      `data class Key(val id: Int)

fun main() {
    val first = Key(9)
    val second = Key(9)
    println(first == second)
    println(first === second)
    val left = intArrayOf(1, 2)
    val right = intArrayOf(1, 2)
    println(left == right)
    println(left.contentEquals(right))
}`, 'true\nfalse\nfalse\ntrue', 'Data class định nghĩa structural equality. Array dùng API riêng để so giá trị phần tử.'],
    ['Collision và khóa khác nhau', 'Khóa minh họa dùng cùng hash để ép collision có chủ đích, chỉ thích hợp kiểm tra cam kết của API nhỏ.',
      `class Key(val code: String) {
    override fun equals(other: Any?): Boolean = other is Key && code == other.code
    override fun hashCode(): Int = 0
}

fun main() {
    val names = hashMapOf(Key("A") to "Lan", Key("B") to "Vy")
    println(names.size)
    println(names[Key("B")])
}`, '2\nVy', 'Collision vẫn được equality phân biệt. Hash cố định làm phân phối kém và không phù hợp production.'],
  ],
  applications: [
    ['Cache theo định danh bản ghi', 'Dùng immutable key với các trường định danh đã chuẩn hóa.', 'Thêm wrapper làm rõ contract. Với primitive ID đơn thì có thể dùng trực tiếp.'],
    ['So sánh snapshot UI', 'Chọn equality chứa đúng trường có ảnh hưởng kết quả cần quan sát.', 'Structural equality có thể tốn theo kích thước dữ liệu. So ID thôi không đủ nếu nội dung cần đổi format hoặc UI.'],
  ],
  mistakes: [
    ['contains thất bại sau khi sửa field var của key.', 'Field nằm trong hash và đã đổi sau insert.', 'Khóa bằng ID bất biến hoặc remove trước khi đổi và insert lại theo rule giao dịch.'],
    ['Override equals nhưng để hashCode mặc định.', 'Hai instance được coi bằng nhau có thể có hash khác.', 'Ghi đè equals và hashCode dựa trên cùng nhóm thuộc tính. Kiểm thử bằng một khóa khác có dữ liệu bằng nhau.'],
  ],
  practices: ['Test equal → same hash, collision, null và khóa đã chuẩn hóa.', 'Không test hoặc dựa vào trị số cụ thể của hash khi contract không cam kết.', 'Dùng contentHashCode tương ứng nếu định nghĩa equality dựa trên content của array.'],
  summary: ['Chọn equality theo mục tiêu quan sát.', 'Khóa băm phải ổn định khi được lưu. Collision không có nghĩa hai giá trị bằng nhau.'],
  glossary: [['Collision', 'Hai giá trị khác nhau trả về cùng hash.'], ['Hash bucket', 'Vị trí hoặc nhóm ứng viên cho thao tác lookup trong một triển khai bảng băm.']],
  references: [['Kotlin Equality', 'https://kotlinlang.org/docs/equality.html'], ['Kotlin Arrays', 'https://kotlinlang.org/docs/arrays.html']],
  exercises: [
    ['Danh bạ kho', 'Xây Key bằng khu vực và mã để hai key mới có cùng cặp giá trị tìm cùng record.',
      'fun main() {\n    val table = hashMapOf(Key("north", 4) to "Box")\n    println(table[Key("north", 4)])\n    println(table[Key("south", 4)])\n}', 'Box\nnull',
      'data class Key(val region: String, val number: Int)',
      'Hai data properties đủ định danh. Không sửa được thuộc tính sau khi khóa đưa vào map.', ['Lookup bằng key mới đúng.', 'Khu vực khác không trùng.', 'Key không có trường var tham gia hash.']],
    ['So dữ liệu cảm biến', 'Viết sameSamples so hai IntArray theo thứ tự phần tử, không so tham chiếu.',
      'fun main() {\n    println(sameSamples(intArrayOf(1, 2), intArrayOf(1, 2)))\n    println(sameSamples(intArrayOf(1, 2), intArrayOf(2, 1)))\n}', 'true\nfalse',
      'fun sameSamples(a: IntArray, b: IntArray): Boolean = a.contentEquals(b)',
      'So kích thước và từng index. Sắp xếp trước khi so sẽ làm sai contract về thứ tự.', ['True cho hai instance bằng dữ liệu.', 'False nếu đảo thứ tự.', 'Ca hai array rỗng bằng nhau.']],
  ],
  interviews: [
    ['equals đúng kéo theo hashCode bằng nhau hay ngược lại?', 'equals đúng kéo theo hash bằng; collision cho thấy chiều ngược không đúng.'],
    ['Vì sao data class có var làm khóa dễ lỗi?', 'Nếu var tham gia equality và thay đổi trong map, bucket lookup có thể khác. Dùng immutable key theo ID.'],
    ['So Array bằng == hay contentEquals?', 'Dùng contentEquals khi contract là phần tử cùng vị trí. == giữa array thông thường không so sâu phần tử.'],
  ],
  quiz: [
    choice('hash-contract', 'Nếu `a.equals(b)` trả về `true`, quan hệ nào bắt buộc đúng?', 'Đây là contract của hash.', [['a.hashCode() == b.hashCode()', 'Hai object bằng nhau phải cùng hash.'], ['a === b', 'Có thể khác instance.']], [0], 'single', undefined, true),
    truth('collision', 'Hai khóa có cùng `hashCode()` luôn được `HashMap` xem là một khóa.', false, 'Hai khóa khác nhau vẫn có thể có cùng mã băm. `HashMap` dùng thêm `equals` để phân biệt.', 'Trùng mã băm không đồng nghĩa với hai khóa bằng nhau.'),
    fill('array-content', 'Hàm Kotlin nào so sánh nội dung của hai `IntArray` theo thứ tự phần tử? Nhập tên hàm.', ['contentEquals', 'contentEquals()'], '`contentEquals()` kiểm tra hai mảng có cùng kích thước và các phần tử tương ứng bằng nhau.'),
    choice('identity-result', 'Đoạn sau in gì?', 'Hai Key cùng id nhưng khác object.', [['true rồi false', 'equals sinh từ id, identity khác nhau.'], ['true rồi true', 'Equality không gộp object.']], [0], 'output', 'data class Key(val id: Int)\nval a = Key(1)\nval b = Key(1)\nprintln(a == b)\nprintln(a === b)'),
    choice('stable', 'Những cách nào giúp tra cứu khóa ổn định trong `HashMap`?', 'Trường ảnh hưởng hash giữ nguyên khi key đang ở trong map.', [['Dùng khóa bất biến', 'Giảm thay đổi ngoài ý muốn.'], ['Xóa khóa cũ trước khi thay đổi nó, rồi chèn lại', 'Lookup theo hash mới sau insert.'], ['Sửa thuộc tính tham gia tính mã băm ngay khi khóa còn trong map', 'Có thể đổi bucket.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-lookup', 'Thuộc tính `var name` của khóa tham gia tính `hashCode()`. Điều gì có thể xảy ra nếu sửa `name` khi khóa còn nằm trong `HashMap`?', 'Hash hiện thời có thể dẫn lookup tới bucket khác.', [['Mất lookup theo khóa đã chèn', 'Vị trí lưu cũ dùng hash cũ.'], ['HashMap tự theo dõi setter', 'Map không theo dõi thay đổi field.']], [0], 'single', undefined, true),
    truth('retry-null', 'Biểu thức `null == null` cho kết quả `true`.', true, 'Toán tử Kotlin xử lý null.', 'Không cần dereference null.'),
    fill('retry-operator', 'Toán tử nào kiểm tra hai tham chiếu có trỏ đến cùng một đối tượng?', '===', '=== kiểm cùng đối tượng.'),
    choice('retry-array', 'Dòng này in gì?', 'contentEquals xét thứ tự.', [['false', 'Phần tử vị trí 0 khác.'], ['true', 'Hai mảng có cùng tập nhưng khác thứ tự.']], [0], 'output', 'println(intArrayOf(1, 2).contentEquals(intArrayOf(2, 1)))'),
    choice('retry-wrapper', 'Bộ nhớ đệm cần tìm đúng người dùng ngay cả khi họ đổi tên. Nên dùng gì làm khóa?', 'ID giữ ổn định qua thay đổi name.', [['userId bất biến', 'Lookup không phụ thuộc trình bày.'], ['Toàn bộ data class gồm mutable name', 'Name có thể đổi hash.']], [0]),
  ],
  cards: [['hash', 'Hai khóa cùng hash có chắc bằng nhau?', 'Không. equals mới xác nhận; hai khóa bằng nhau phải cùng hash.'], ['array', 'Sao không dùng == để so dữ liệu IntArray?', '== không so nội dung IntArray; gọi contentEquals.']],
})
