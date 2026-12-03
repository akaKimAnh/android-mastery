import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const dslReflection = kotlinLesson({
  id: 'kotlin-dsl-reflection', topic: 'language-tools', title: 'DSL có kiểu và reflection cơ bản',
  level: 1, module: 'Kotlin Core', prerequisites: ['kotlin-properties-delegation', 'kotlin-scope-functions'], minutes: 45,
  overview: 'Dùng lambda có receiver để viết cấu hình theo cấu trúc rõ ràng. Dùng reflection khi thực sự cần đọc thông tin kiểu hoặc thành viên trong lúc chạy.',
  objectives: ['Thiết kế builder với receiver và output qua một biên build.', 'Giải thích @DslMarker.', 'Phân biệt callable references, KClass và reflection đầy đủ.'],
  definitions: [
    ['Type-safe DSL', 'API dùng cú pháp Kotlin và hệ kiểu để biểu diễn cấu trúc miền như cây layout hay cấu hình.'],
    ['DSL marker', 'Annotation marker đặt trên các receiver cùng DSL để giới hạn receiver ẩn được chọn khi lồng scope.'],
    ['Reflection', 'Quan sát thông tin kiểu hoặc gọi member tại runtime qua metadata. Dùng được những gì phụ thuộc runtime, thư viện và cấu hình build.'],
  ],
  mechanism: [
    'Factory nhận Builder.() -> Unit, tạo builder, gọi block trên builder, validate và trả kết quả đã tách khỏi state builder. Giữ chữ ký theo hành vi của miền, thay vì cho phép sửa mọi list nội bộ.',
    'Scope DSL nested có nhiều implicit receiver; tên ngắn vô tình tác động parent. @DslMarker đánh dấu các scope cùng DSL để mặc định chỉ receiver gần nhất khả dụng ẩn. Nó không thay validator của các rule như phải có tên hoặc không có key trùng.',
    'Điểm gọi biết kiểu có thể dùng callable reference như ::normalize hoặc Note::id để truyền hành vi an toàn về kiểu. T::class hoặc obj::class cung cấp KClass. Duyệt members, constructor và invocation reflection trên JVM thường cần kotlin-reflect; bản build Android có R8 thì test cấu hình giữ metadata cần thiết.',
    'Ưu tiên lookup explicit hoặc generated adapter khi cần hiệu năng, khả năng kiểm compile và release. Reflection phù hợp integration có phần cấu trúc biết muộn; cần quy tắc xử lý tên không có, sai kiểu hoặc code obfuscation.',
  ],
  examples: [
    ['Builder tạo snapshot', 'DSL danh sách công việc cho phép thêm nhiều title vào một cấu hình.',
      `@DslMarker annotation class PlanDsl

@PlanDsl
class Builder {
    private val tasks = mutableListOf<String>()
    fun task(title: String) {
        require(title.isNotBlank())
        tasks.add(title)
    }
    fun build(): List<String> = tasks.toList()
}

fun plan(block: Builder.() -> Unit): List<String> =
    Builder().apply(block).build()

fun main() {
    println(plan { task("Read"); task("Test") })
}`, '[Read, Test]', 'block dùng Builder làm receiver. build tạo bản sao của list để tách container.'],
    ['Callable reference và KClass', 'Truyền getter có kiểu và quan sát tên lớp JVM trong build luyện tập.',
      `data class Note(val id: String)

fun main() {
    val note = Note("N1")
    val select: (Note) -> String = Note::id
    println(select(note))
    println(note::class.simpleName)
}`, 'N1\nNote', 'select gọi getter có kiểu. simpleName là metadata; không lưu tên class làm ID giao thức ổn định.'],
  ],
  applications: [
    ['Cấu hình lồng chủ yếu viết từ Kotlin', 'Dùng receiver builder nếu chữ ký miền làm giảm state sai.', 'Khó đọc hơn với team chưa quen DSL. Named constructor hoặc config data class tốt khi cấu hình phẳng.'],
    ['Trích metadata từ lớp có thể thay đổi runtime', 'Dùng reflection ở biên có cache và lỗi rõ, hoặc sinh code nếu biết kiểu khi build.', 'Reflection có chi phí kiểm runtime, phụ thuộc metadata và cấu hình release.'],
  ],
  mistakes: [
    ['Builder build trả MutableList nội bộ.', 'Caller hoặc DSL cũ tiếp tục sửa snapshot.', 'Trả giá trị immutable/snapshot và test thay đổi builder không chiếu ngược.'],
    ['Dựa vào tên class sau minification như ID.', 'Build release có thể đổi tên.', 'Dùng ID explicit và kiểm release artifact nếu sử dụng reflection.'],
  ],
  practices: ['Giới hạn receiver lồng bằng @DslMarker khi cần.', 'Validate khi xây output.', 'Dùng reference theo kiểu hoặc map explicit trước khi chọn reflection động.'],
  summary: ['DSL là API Kotlin có kiểu với receiver được giới hạn.', 'Metadata runtime cần contract về tên, khả dụng và build.'],
  glossary: [['Callable reference', 'Tham chiếu :: tới function, constructor hoặc property dưới dạng giá trị có kiểu.'], ['KClass', 'Handle của Kotlin cho một class, cung cấp thông tin kiểu runtime phù hợp.']],
  references: [['Kotlin Type-safe builders', 'https://kotlinlang.org/docs/type-safe-builders.html'], ['Kotlin Reflection', 'https://kotlinlang.org/docs/reflection.html']],
  exercises: [
    ['DSL thực đơn', 'Định nghĩa MenuBuilder.name nhận món không blank và menu thực thi receiver lambda, trả snapshot list.',
      'fun main() { println(menu { name("Soup"); name("Tea") }) }', '[Soup, Tea]',
      'class MenuBuilder {\n    private val dishes = mutableListOf<String>()\n    fun name(value: String) { require(value.isNotBlank()); dishes.add(value) }\n    fun build(): List<String> = dishes.toList()\n}\nfun menu(block: MenuBuilder.() -> Unit): List<String> = MenuBuilder().apply(block).build()',
      'Hàm menu giữ biên xây dữ liệu và tách container khi trả.', ['Receiver có method name.', 'Không lộ dishes.', 'Từ chối blank.']],
    ['Selector có kiểu', 'Định nghĩa teamNames nhận Team list và truyền Team::name vào map. Không đọc field qua tên chuỗi.',
      'data class Team(val name: String)\n\nfun main() { println(teamNames(listOf(Team("North"), Team("East")))) }', '[North, East]',
      'fun teamNames(teams: List<Team>): List<String> = teams.map(Team::name)',
      'Reference được kiểm kiểu khi compile, ít rủi ro hơn lookup string động cho kiểu đã biết.', ['Không gọi reflection đầy đủ.', 'Đúng thứ tự, input rỗng hoạt động.']],
  ],
  interviews: [
    ['@DslMarker giải quyết vấn đề gì?', 'Giới hạn implicit receiver cùng DSL để tránh tác động nhầm scope cha.'],
    ['Viết User::name làm gì?', 'Tạo callable reference có thể gọi để đọc name từ User; trình biên dịch kiểm tra chữ ký.'],
    ['Khi nào reflection runtime cần lưu ý R8?', 'Khi code dựa vào tên, member hoặc metadata có thể bị đổi/loại. Dùng config và kiểm bản release.'],
  ],
  quiz: [
    choice('builder', 'Kiểu hàm nào cho phép dùng `Builder` làm receiver bên trong lambda và có kiểu trả về `Unit`?', 'Cú pháp T.() -> Unit.', [['Builder.() -> Unit', 'Builder là receiver.'], ['() -> Builder', 'Hàm sản xuất Builder.']], [0], 'single', undefined, true),
    truth('marker', '`@DslMarker` tự kiểm tra mọi thuộc tính bắt buộc đã được gán.', false, 'Nó kiểm lựa chọn receiver.', 'Validation cần viết trong builder/domain.'),
    fill('reference', 'Trong `Team::name`, Kotlin dùng ký hiệu nào để tạo tham chiếu đến thuộc tính?', '::', 'Kotlin dùng :: để lấy tham chiếu có kiểu.'),
    choice('compiled', 'Nếu đã biết kiểu `Team`, cách nào tham chiếu tới thuộc tính `name` để trình biên dịch kiểm tra tên thuộc tính?', 'Callable reference giữ thông tin kiểu.', [['Team::name', 'Renaming lỗi biên dịch tại nơi gọi hàm đã build lại.'], ['Tìm field theo chuỗi "name"', 'Kiểm runtime.']], [0]),
    choice('snapshot', 'Builder đang giữ một `MutableList<ImmutableItem>`. Khi tạo kết quả, cách nào tách cấu trúc danh sách khỏi builder?', 'Copy container đủ với item bất biến.', [['items.toList()', 'Giữ trả về tách cấu trúc và chỉ đọc.'], ['Trả đúng MutableList nội bộ', 'Bên gọi có thể sửa alias.']], [0]),
  ],
  retry: [
    choice('retry-shadow', 'Một DSL lồng nhau đang cho phép gọi nhầm setter của khối cha. Annotation nào giúp giới hạn receiver ngầm định?', '@DslMarker cho nhóm receiver cùng DSL.', [['@DslMarker', 'Giảm gọi nhầm receiver.'], ['@Deprecated', 'Chỉ thông báo API cũ.']], [0], 'single', undefined, true),
    truth('retry-name', 'Tên lớp lúc chạy vẫn là mã giao thức ổn định ngay cả khi công cụ tối ưu thay đổi tên lớp (obfuscation).', false, 'Tên có thể đổi theo build.', 'Dùng mã explicit.'),
    fill('retry-class', 'Điền phần đứng sau `obj` để lấy `KClass` của một đối tượng Kotlin. Bắt đầu bằng `::`.', '::class', 'obj::class cho KClass của object.'),
    choice('retry-tool', 'Khi nào nên tạo mã adapter lúc build để thay cho truy cập bằng reflection lúc chạy?', 'Compiler biết cấu trúc trước runtime.', [['Schema biết lúc build và cần lỗi sớm', 'Tool có thể sinh code có kiểu.'], ['Chỉ biết plugin động sau deploy', 'Có thể phải dùng cơ chế dynamic hoặc contract plugin riêng.']], [0]),
    choice('retry-receiver', 'Lambda kiểu `Builder.() -> Unit` giúp bạn gọi phương thức của `Builder` như thế nào bên trong `plan { ... }`?', 'Phạm vi lambda dùng Builder làm this.', [['Gọi method builder không cần prefix', 'Receiver implicit.'], ['Tự tạo nhiều instance builder', 'Số instance do factory quyết định.']], [0]),
  ],
  cards: [['dsl', 'Receiver lambda và DSL marker phụ trách gì?', 'Receiver cho gọi API lĩnh vực; marker giới hạn implicit receivers khi lồng scope.'], ['reflect', 'Callable reference khác lookup tên chuỗi thế nào?', 'Reference kiểm kiểu lúc biên dịch, lookup string có thể thất bại runtime.']],
})
