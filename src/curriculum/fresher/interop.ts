import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const interop = kotlinLesson({
  id: 'kotlin-java-interop', topic: 'interop', title: 'Java interoperability và platform types',
  level: 1, module: 'Kotlin Core', prerequisites: ['kotlin-null-safety', 'kotlin-constructors'], minutes: 55,
  overview: 'Đọc đúng kiểu có thể null và chữ ký JVM khi gọi qua lại giữa Kotlin và Java. Thiết kế API để cả hai bên biết cách gọi và xử lý ngoại lệ.',
  objectives: ['Nhận biết platform type và khai báo nullability ở boundary.', 'Đọc property Java từ getter/setter.', 'Chọn @JvmStatic, @JvmOverloads hoặc @Throws theo nhu cầu Java caller.'],
  definitions: [
    ['Platform type', 'Kiểu từ Java không đủ thông tin nullability; IDE có thể hiện dạng T!. Kotlin source phải chọn biểu diễn T hoặc T? khi cần contract rõ.'],
    ['Synthetic property', 'Cú pháp property Kotlin cho Java method tuân quy ước getter/setter, ví dụ Date.time gọi getTime/setTime.'],
    ['JVM bridge annotation', 'Annotation như @JvmStatic, @JvmOverloads hay @Throws điều chỉnh bề mặt JVM mà Java caller nhìn thấy.'],
  ],
  mechanism: [
    'Java method chưa annotation có thể trả null, nhưng compiler Kotlin đôi khi vẫn cho dùng như non-null. Ép vào val raw: String? hoặc chọn nullable ở adapter rồi parse/validate. Không truyền uncertainty vào core model.',
    'Java getter không tham số và setter phù hợp có thể gọi dạng property. Một setter không có getter tương ứng không trở thành set-only property. Kiểm side effect của Java getter trước khi truy cập lặp lại.',
    'Kotlin companion có thể gọi từ Java qua Class.Companion.member(). @JvmStatic có thể thêm static bridge truy cập qua Class.member(). Java không tự có Kotlin default arguments; @JvmOverloads sinh overload theo default ở cuối. Đừng dùng annotation nếu chỉ Kotlin gọi và nhiều overload có thể mơ hồ.',
    'Kotlin không bắt compiler phải catch checked exception. Kotlin function ném IOException mà Java bên gọi cần catch qua chữ ký JVM thì có thể khai @Throws(IOException::class). Khi migrate Java collection, chú ý mutability và nullability của phần tử bên trong, không chỉ collection.',
  ],
  examples: [
    ['Ổn định platform type', 'AtomicReference Java có thể không giữ giá trị hiện tại.',
      `import java.util.concurrent.atomic.AtomicReference

fun text(ref: AtomicReference<String>): String {
    val raw: String? = ref.get()
    return raw?.trim()?.takeIf { it.isNotEmpty() } ?: "none"
}

fun main() {
    println(text(AtomicReference<String>()))
    println(text(AtomicReference(" Lab ")))
}`, 'none\nLab', 'Element type String ở Kotlin không ép implementation Java đã tạo phải chứa object String non-null. Adapter giữ null trước xử lý.'],
    ['Đọc surface JVM', 'Dùng reflection Java để xác nhận static và throws trong build kiểm thử.',
      `import java.io.IOException
import java.lang.reflect.Modifier

class Bridge {
    companion object {
        @JvmStatic
        @Throws(IOException::class)
        fun read(): String = "ok"
    }
}

fun main() {
    val method = Bridge::class.java.getDeclaredMethod("read")
    println(Modifier.isStatic(method.modifiers))
    println(method.exceptionTypes.single().simpleName)
    println(Bridge.read())
}`, 'true\nIOException\nok', 'Bridge kiểm chữ ký JVM. Đọc cũng được qua Kotlin call style; annotation phục vụ Java.'],
  ],
  applications: [
    ['Nhận dữ liệu thư viện Java cũ', 'Viết adapter nullable, chuẩn hóa kiểu và báo lỗi đúng nghĩa nghiệp vụ.', 'Thêm mapping nhưng core Kotlin không phụ thuộc vào giả định nullability thư viện.'],
    ['Xuất API cho Java callers', 'Test compile một fixture Java, giữ annotation/overload nhỏ theo cùng contract.', 'Overload và static bridge là bề mặt tương thích cần bảo toàn khi nâng thư viện.'],
  ],
  mistakes: [
    ['Truy cập ngay .length từ giá trị platform.', 'Compiler không xác minh Java trả null hay không.', 'Gán kiểu String? rồi kiểm ở biên.'],
    ['Cho rằng default Kotlin argument tự dùng được trong Java.', 'Default call semantics khác Java.', 'Cung cấp overload hoặc factory Java-friendly có chủ đích.'],
  ],
  practices: ['Tập trung nullability conversion trong adapter Android/Java.', 'Dùng Java fixture cho public JVM surface khi cần tương thích.', 'Không suy mutability, wildcard hoặc nullability lồng chỉ từ tên kiểu.'],
  summary: ['Platform type cần quyết định nullability ở biên.', 'Thiết kế chữ ký Kotlin cho cả Java caller bằng annotation hoặc overload cần thiết.'],
  glossary: [['JVM signature', 'Tên, loại tham số và kết quả trong bề mặt method JVM; checked exceptions có thông tin khai báo riêng.'], ['Checked exception', 'Loại exception Java kiểm xử lý hoặc khai báo lúc biên dịch.']],
  references: [['Kotlin Calling Java from Kotlin', 'https://kotlinlang.org/docs/java-interop.html'], ['Kotlin Calling Kotlin from Java', 'https://kotlinlang.org/docs/java-to-kotlin-interop.html']],
  exercises: [
    ['Tên kênh từ nguồn nullable Java', 'Viết choose nhận Java AtomicReference<String>, đọc một lần, trả fallback unknown nếu null/blank hoặc tên trim.',
      'import java.util.concurrent.atomic.AtomicReference\n\nfun main() {\n    println(choose(AtomicReference<String>()))\n    println(choose(AtomicReference("  door ")))\n}', 'unknown\ndoor',
      'fun choose(source: AtomicReference<String>): String {\n    val current: String? = source.get()\n    return current?.trim()?.takeIf { it.isNotEmpty() } ?: "unknown"\n}',
      'Boundary không giả định non-null từ Java. Snapshot một lần cho mỗi lời gọi.', ['Đọc đúng một lần.', 'Null và blank cùng fallback theo yêu cầu.']],
    ['Factory có overload cho Java', 'Viết object Factory với @JvmStatic @JvmOverloads fun label(prefix: String, suffix: String = "0"). Dùng reflection xác nhận overload một tham số.',
      'fun main() {\n    val method = Factory::class.java.getDeclaredMethod("label", String::class.java)\n    println(method.invoke(null, "Q"))\n    println(Factory.label("Q", "9"))\n}', 'Q0\nQ9',
      'object Factory {\n    @JvmStatic @JvmOverloads\n    fun label(prefix: String, suffix: String = "0"): String = prefix + suffix\n}',
      'Overload do @JvmOverloads cho static method một tham số. Java invoke truyền null cho receiver static.', ['JVM surface có overload nhận String.', 'Kotlin call hai đối số hoạt động.']],
  ],
  interviews: [
    ['Vì sao T! làm code compile mà vẫn NPE?', 'Java thiếu contract nullability rõ; Kotlin cho diễn giải nhưng runtime vẫn có thể trả null.'],
    ['@JvmStatic giải quyết gì?', 'Thêm đường gọi JVM static cho method thích hợp của object/companion.'],
    ['Java gọi Kotlin có default tham số như Kotlin không?', 'Không tự động. Dùng overload rõ hoặc @JvmOverloads nếu phù hợp.'],
  ],
  quiz: [
    choice('normalize', 'Phương thức Java chưa chú thích nullability và có thể trả về tiêu đề `null`. Nên nhận kết quả vào biến Kotlin kiểu gì trước khi dùng?', 'Khai báo String? rồi validate phù hợp.', [['Đọc vào local String?', 'Thể hiện đúng khả năng vắng.'], ['Dùng .length trực tiếp vì compile', 'Platform type không bảo đảm giá trị khác null.']], [0], 'single', undefined, true),
    truth('java-default', 'Bên gọi Java có thể bỏ đối số có giá trị mặc định của hàm Kotlin giống như bên gọi Kotlin.', false, 'Java không hiểu cú pháp default Kotlin.', 'Có thể sinh overload cho Java.'),
    fill('static', 'Annotation Kotlin nào sinh phương thức gọi tĩnh cho thành viên trong `companion object`? Nhập tên, có thể kèm `@`.', ['JvmStatic', '@JvmStatic'], '@JvmStatic thêm cách gọi static.'),
    choice('throws', 'Bạn muốn chữ ký nhìn từ Java khai báo checked exception `IOException`. Cần dùng annotation nào?', '@Throws khai báo thông tin checked exception trên JVM.', [['@Throws(IOException::class)', 'Java nhận throws IOException.'], ['@JvmOverloads', 'Sinh overload theo default.']], [0]),
    choice('accessor', 'Nếu `Date` bên Java có setter `setTime`, cách viết `date.time = x` trong Kotlin gọi phương thức nào?', 'Synthetic property gọi method theo quy ước.', [['setTime(x)', 'Tương ứng setter.'], ['Tạo field public mới', 'Cú pháp không sửa Java class.']], [0]),
  ],
  retry: [
    choice('retry-nested', 'Danh sách Java không có chú thích nullability, nên từng phần tử vẫn có thể là `null`. Lớp chuyển đổi dữ liệu nên kiểm tra gì?', 'Kiểm từng phần tử khi contract đòi non-null.', [['Kiểm phần tử và xử lý lỗi hoặc bỏ theo rule', 'Nullability lồng được xem xét.'], ['Chỉ kiểm list khác null rồi tin mọi element', 'Không đủ bảo đảm phần tử.']], [0], 'single', undefined, true),
    truth('retry-side', 'Getter Java gọi bằng cú pháp thuộc tính Kotlin vẫn có thể thực hiện tác dụng phụ.', true, 'Vẫn là gọi method Java.', 'Cú pháp không bảo đảm getter thuần.'),
    fill('retry-overload', 'Annotation nào sinh các overload Java cho hàm Kotlin có tham số mặc định? Nhập tên, có thể kèm `@`.', ['JvmOverloads', '@JvmOverloads'], '@JvmOverloads thiết kế call path Java.'),
    choice('retry-companion', 'Nếu chưa sinh thêm phương thức static, Java thường gọi phương thức của `companion object` theo cú pháp nào?', 'Companion là object riêng nhìn được trong JVM surface.', [['Class.Companion.method()', 'Truy cập companion instance.'], ['Class.method() luôn có sẵn', 'Không bảo đảm static method tự sinh.']], [0]),
    choice('retry-catch', 'Trình biên dịch Kotlin có bắt buộc xử lý mọi checked exception do phương thức Java khai báo không?', 'Kotlin không ép checked exception.', [['Không, nhưng nên khai contract xử lý', 'Caller vẫn có thể nhận lỗi khi chạy.'], ['Có, giống hệt Java compiler', 'Kotlin không áp checked rule này.']], [0]),
  ],
  cards: [['platform', 'T! có bảo đảm non-null không?', 'Không. Adapter Kotlin nên quyết định nullable và validate.'], ['jvm-overload', 'Công cụ cho Java gọi thiếu đối số default là gì?', 'Thêm overload hoặc @JvmOverloads có chủ đích.']],
})
