import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const architecture = kotlinLesson({
  id: 'android-udf-di', topic: 'junior-architecture', title: 'MVVM, unidirectional data flow và DI',
  level: 2, module: 'Trạng thái màn hình', prerequisites: ['android-viewmodel-saved-state', 'kotlin-interface-abstract'], minutes: 60,
  overview: 'Để giao diện gửi sự kiện và hiển thị trạng thái, giao trách nhiệm đọc ghi dữ liệu cho repository. Tạo và kết nối các dependency ở một nơi rõ ràng.',
  assumptions: 'Ví dụ JVM dùng Kotlin và kotlinx-coroutines-core:1.10.2. Phần Hilt là Kotlin cấu hình cho Android, cần Hilt plugin, processor phù hợp và AndroidX Lifecycle.',
  objectives: ['Theo dõi đường event → state holder → UI.', 'Tách dependency interface biên I/O.', 'Phân biệt manual DI, Hilt binding và scope.'],
  definitions: [
    ['MVVM', 'View hiển thị, ViewModel giữ và tạo UI state, model/data layer cung cấp dữ liệu và nghiệp vụ. Ranh giới thực tế còn phụ thuộc app.'],
    ['UDF', 'State đi xuống UI; event đi lên nơi quyết định cập nhật. Owner ghi state tập trung.'],
    ['Dependency injection', 'Đưa dependency vào từ ngoài qua constructor/factory thay vì tự tạo bên trong consumer. Hilt quản graph và component gắn lifecycle.'],
  ],
  mechanism: [
    'Một tap retry gửi event cho state holder. State holder chuyển Loading, gọi repository và công bố Content hoặc Error. giao diện đọc state, không quyết định chính sách cache hoặc gọi data source trực tiếp. Dùng sealed type khi mỗi state bắt buộc payload khác nhau.',
    'Persistent state và sự kiện một lần có nghĩa khác nhau. State kiểm thử từ input; các sự kiện quan trọng cần contract giữ hoặc acknowledgement qua lifecycle. Không dùng SharedFlow replay tùy ý để sửa lỗi navigation/delivery.',
    'Manual DI nối implementation ở composition root, giữ constructor rõ. Với Hilt, Application khai @HiltAndroidApp, entry point Android tương ứng có @AndroidEntryPoint, ViewModel khai @HiltViewModel và constructor @Inject. Dùng @Binds cho interface binding đến implementation; @Provides cho factory cần code như Retrofit.',
    'Scope phù hợp lifecycle mà dependency thực sự cần. @Singleton dùng cho tài nguyên process-level theo graph, không để singleton giữ Activity hoặc screen state. Concurrency của dependency vẫn cần contract riêng, kể cả scoped.',
  ],
  diagram: {
    caption: 'Từ thao tác thử lại đến lần vẽ UI tiếp theo',
    headers: ['Bước', 'Luồng dữ liệu', 'Điều người dùng thấy'],
    rows: [
      { state: 'Nhấn thử lại', first: 'UI → state holder: Retry', second: 'State holder công bố Loading' },
      { state: 'Đọc dữ liệu', first: 'State holder → repository: tải lại', second: 'UI vẽ theo Loading hiện tại' },
      { state: 'Có kết quả', first: 'Repository → state holder: thành công hoặc lỗi', second: 'UI vẽ Content hoặc Error' },
    ],
  },
  examples: [
    ['Reducer giữ state đi một hướng', 'UI gửi ý định thay số lượng, không sửa ngang reference.',
      `data class Cart(val count: Int)
sealed interface Action {
    data object Add : Action
    data object Remove : Action
}

fun reduce(current: Cart, action: Action): Cart = when (action) {
    Action.Add -> current.copy(count = current.count + 1)
    Action.Remove -> current.copy(count = (current.count - 1).coerceAtLeast(0))
}

fun main() {
    val old = Cart(0)
    val next = reduce(old, Action.Add)
    println(old.count)
    println(next.count)
    println(reduce(old, Action.Remove).count)
}`, '0\n1\n0',
      'UI vẽ next, old giữ snapshot độc lập. Reducer bảo toàn invariant 0 trong miền đếm của bài.'],
    ['Inject repository để thử trường hợp lỗi', 'ViewModel-like holder JVM dùng fake repository, state rõ ràng.',
      `import java.io.IOException

interface BoardRepo { fun load(): List<String> }
sealed interface Ui {
    data class Ready(val items: List<String>) : Ui
    data object Offline : Ui
}
class Holder(private val repository: BoardRepo) {
    fun load(): Ui = try {
        Ui.Ready(repository.load().toList())
    } catch (_: IOException) {
        Ui.Offline
    }
}
fun main() {
    val good = object : BoardRepo { override fun load() = listOf("A") }
    val bad = object : BoardRepo { override fun load(): List<String> = throw IOException() }
    println((Holder(good).load() as Ui.Ready).items)
    println(Holder(bad).load() == Ui.Offline)
}`, '[A]\ntrue',
      'JVM demo dùng fake không blocking; trong Android đặt nguồn blocking ở dispatcher phù hợp và expose state qua ViewModel.'],
    ['Binding interface với Hilt', 'Khai báo trong ứng dụng Android đã áp Hilt plugin và processor. Thêm Application @HiltAndroidApp, đăng ký application trong manifest và dùng @AndroidEntryPoint ở Activity lấy ViewModel.',
      `import androidx.lifecycle.ViewModel
import dagger.Binds
import dagger.Module
import dagger.hilt.InstallIn
import dagger.hilt.android.lifecycle.HiltViewModel
import dagger.hilt.components.SingletonComponent
import javax.inject.Inject

interface ClockLabel { fun label(): String }

class SystemClockLabel @Inject constructor() : ClockLabel {
    override fun label() = "Clock"
}

@Module
@InstallIn(SingletonComponent::class)
abstract class ClockModule {
    @Binds abstract fun bindClock(source: SystemClockLabel): ClockLabel
}

@HiltViewModel
class ClockModel @Inject constructor(private val source: ClockLabel) : ViewModel() {
    val title = source.label()
}`, 'Sau khi Hilt tạo ClockModel từ owner Android, title là Clock.',
      'Binding nối interface với class có @Inject constructor. InstallIn đặt binding trên component; mẫu này không gắn @Singleton cho object.', 'android'],
  ],
  applications: [
    ['Tính năng hiển thị có network và cache', 'Giữ hợp đồng repository sau constructor boundary và đưa state ra UI theo UDF.', 'Các tầng giúp test và thay data source. Tính năng nhỏ có thể không cần use case class riêng khi không có logic dùng lại.'],
    ['App nhiều module có dependency graph dài', 'Dùng Hilt khi cần graph/lifecycle thống nhất; với màn hình nhỏ, manual factory vẫn hợp lý.', 'Hilt giảm wiring lặp, thêm processor và rules scoping. Manual DI dễ thấy thứ tự tạo nhưng lắp nối tăng theo quy mô.'],
  ],
  mistakes: [
    ['UI gọi trực tiếp nhiều data source rồi tự sửa list.', 'Nơi quyết định trạng thái phân tán.', 'Đưa policy và adapter vào data layer, UI state vào owner riêng.'],
    ['Inject Android Activity vào singleton.', 'Scope lưu dài hơn owner UI.', 'Giảm scope, dùng Application context nếu phù hợp, hoặc inject abstraction không giữ UI.'],
  ],
  practices: ['Viết reducer pure khi hợp lý.', 'Test loading/error/empty/retry qua fake dependency.', 'Ghi rõ lifecycle và mục đích từng scope.'],
  summary: ['UDF đi một chiều giữa event và snapshot.', 'DI đặt cách tạo dependency bên ngoài consumer.', 'Hilt hỗ trợ dây nối và lifecycle nhưng không thay contract dữ liệu.'],
  glossary: [['Composition root', 'Điểm lắp ráp graph dependency.'], ['Binding', 'Quy tắc cung cấp implementation hoặc giá trị cho một dependency key.']],
  references: [['Android Architecture recommendations', 'https://developer.android.com/topic/architecture/recommendations'], ['Android Dependency injection with Hilt', 'https://developer.android.com/training/dependency-injection/hilt-android']],
  exercises: [
    ['Reducer chọn nhóm', 'Viết select trả Filter mới theo lựa chọn, giữ old. Nếu raw blank, dùng All.',
      'data class Filter(val selected: String)\n\nfun main() {\n    val old = Filter("All")\n    println(select(old, "  Local ").selected)\n    println(old.selected)\n    println(select(old, "").selected)\n}', 'Local\nAll\nAll',
      'fun select(old: Filter, raw: String): Filter = old.copy(selected = raw.trim().ifEmpty { "All" })',
      'Reducer thuần và dễ kiểm thử độc lập.', ['Không mutate old.', 'Normalize đúng.', 'Không gọi repository từ reducer.']],
    ['Thử hai nhà cung cấp', 'Viết Presenter nhận Source qua constructor, header trả prefix cộng name. Dùng hai fake khác nhau.',
      'interface Source { fun name(): String }\n\nfun main() {\n    val a = object : Source { override fun name() = "North" }\n    val b = object : Source { override fun name() = "West" }\n    println(Presenter(a).header())\n    println(Presenter(b).header())\n}', 'Site North\nSite West',
      'class Presenter(private val source: Source) {\n    fun header(): String = "Site " + source.name()\n}',
      'Caller lắp dependency. Presenter không tự tạo nguồn hoặc giữ singleton mutable.', ['Inject constructor.', 'Cùng class hoạt động với hai nguồn.']],
  ],
  interviews: [
    ['UDF hướng state/event ra sao?', 'UI state đi xuống; event đi lên state holder. Một owner tập trung cập nhật.'],
    ['Khi nào chọn @Binds thay @Provides?', '@Binds nối interface với implementation đã có dependency graph; @Provides cần body tạo instance hoặc gọi factory.'],
    ['Inject singleton có làm thread-safe không?', 'Không. Scope chỉ mô tả lifetime và reuse; concurrency cần thiết kế riêng.'],
  ],
  quiz: [
    choice('owner', 'Trong luồng dữ liệu một chiều (UDF), thành phần nào nhận sự kiện từ giao diện và quyết định trạng thái tiếp theo?', 'State holder sở hữu cập nhật.', [['ViewModel hoặc state holder', 'UI gửi action.'], ['Mọi component ghi chung trạng thái có thể thay đổi', 'Mất phân định owner.']], [0], 'single', undefined, true),
    truth('di', 'Nhận dependency qua constructor giúp bài kiểm thử truyền vào một bản giả (fake) mà không phải sửa lớp sử dụng.', true, 'Dependency nhận từ bên ngoài.', 'Bên sử dụng không cần tự khởi tạo implementation.'),
    fill('binds', 'Annotation Hilt/Dagger nào nối một interface với lớp triển khai trong một phương thức abstract? Nhập tên, có thể kèm `@`.', ['Binds', '@Binds'], 'Phương thức `@Binds` nhận lớp triển khai làm tham số và trả về kiểu interface.'),
    choice('lifetime', 'Một dependency sống suốt vòng đời ứng dụng có nên giữ tham chiếu tới một `Activity` cụ thể không?', 'Activity có lifetime ngắn hơn.', [['Không, chọn abstraction có scope phù hợp', 'Giảm leak.'], ['Có, mọi Activity cùng một object suốt app', 'Activity có thể tái tạo và bị hủy.']], [0]),
    choice('results', 'Khi tải danh sách, ngoài trạng thái đã có dữ liệu, những trạng thái nào cần được biểu diễn riêng để giao diện phản hồi rõ ràng?', 'Loading, content và lỗi là các nhánh có ý nghĩa thực.', [['Loading', 'UI biết đang chờ.'], ['Error', 'UI hiện retry tùy lỗi.'], ['Chỉ mutable list, rỗng biểu thị mọi trường hợp', 'Không phân biệt loading/empty/error.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-root', 'Nơi nào phù hợp để tạo Retrofit và repository rồi cung cấp chúng cho `ViewModel`?', 'Lắp graph tại composition root hoặc DI container.', [['Factory/Hilt graph theo scope', 'Consumer nhận dependency.'], ['Mọi Composable tự new stack network', 'Khó tái dùng và test.']], [0], 'single', undefined, true),
    truth('retry-view', '`ViewModel` có thể cho giao diện theo dõi luồng trạng thái chỉ đọc, đồng thời giữ quyền cập nhật bên trong.', true, 'Owner giữ MutableFlow private.', 'UI không cần quyền ghi trực tiếp.'),
    fill('retry-factory', 'Annotation Hilt/Dagger nào đánh dấu một phương thức có thân hàm dùng để tạo và cung cấp dependency? Nhập tên, có thể kèm `@`.', ['Provides', '@Provides'], 'Phương thức `@Provides` chứa mã cần thiết để tạo đối tượng.'),
    choice('retry-use-case', 'Với một thao tác đọc đơn giản, có bắt buộc thêm use case nếu lớp đó chỉ gọi lại repository mà không có quy tắc nghiệp vụ riêng không?', 'Thêm lớp khi đem lại logic/domain boundary cụ thể.', [['Không bắt buộc', 'Repository có thể đủ trong ứng dụng nhỏ.'], ['Luôn cần bất kể nhu cầu', 'Tăng indirection không có lợi.']], [0]),
    choice('retry-test', 'Bạn muốn kiểm thử luồng gửi lại yêu cầu sau lần lỗi đầu tiên. Cách nào giúp tái hiện kết quả ổn định?', 'Fake cho phép xác định thứ tự lỗi rồi thành công.', [['Inject fake repository có kết quả theo lần gọi', 'Chủ động kiểm state.'], ['Gọi production server và hi vọng timeout', 'Không xác định.']], [0]),
  ],
  cards: [['udf', 'UDF truyền event và state theo chiều nào?', 'Event đi lên owner, state đi xuống UI.'], ['binding', '@Binds và @Provides khác vai trò?', 'Binds nối interface với implementation. Provides cho factory có body.']],
})
