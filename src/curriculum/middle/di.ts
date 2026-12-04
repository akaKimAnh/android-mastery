import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const dependencyInjection = kotlinLesson({
  id: 'android-hilt-scopes-components', topic: 'di', title: 'Manual DI, Hilt/Dagger components và scopes',
  level: 3, module: 'Kiến trúc và kiểm thử', prerequisites: ['android-clean-boundaries', 'android-udf-di'], minutes: 60,
  overview: 'Cung cấp dependency ở phạm vi phù hợp với vòng đời của nó. Giữ khả năng thay lớp triển khai và tránh giữ đối tượng đã hết vòng đời.',
  assumptions: 'Mẫu Hilt dùng dagger/hilt-android 2.55 với plugin và processor tương ứng. Mẫu manual DI chạy Kotlin/JVM.',
  objectives: ['Dự đoán instance reuse với component và scope.', 'Tách binding, qualifiers và factory có dependency.', 'Chọn test boundary và phát hiện mismatch scope.'],
  definitions: [
    ['Component', 'Graph giữ tập bindings khả dụng theo một owner. Component con có thể thấy bindings từ cha phù hợp; cha không phụ thuộc lifecycle con.'],
    ['Scope', 'Quyết định tái sử dụng một instance trong một component. Không đổi quyền truy cập hay thread safety.'],
    ['Qualifier', 'Annotation phân biệt nhiều bindings có cùng kiểu, ví dụ hai HTTP clients có cấu hình khác nhau.'],
  ],
  mechanism: [
    'Manual DI tạo object ở entry/composition root rồi truyền qua constructor. Để tài nguyên dùng chung tồn tại theo app, root giữ instance. Tạo một factory khác theo screen để state không chia sẻ ngoài owner. Dagger làm graph typed và kiểm thiếu/đụng binding ở build.',
    'Trong Hilt, SingletonComponent sống theo ứng dụng trong process. ActivityRetainedComponent sống qua configuration change của cùng Activity; ActivityComponent thuộc instance cụ thể. ViewModelComponent thuộc từng ViewModel và là con của ActivityRetainedComponent; không thể inject binding chỉ có trong ActivityComponent vào ViewModelComponent.',
    'Binding không scoped có thể tạo ở mỗi request. @Singleton, @ActivityScoped, @ViewModelScoped tương ứng với component phù hợp; một singleton có thể giữ dependency unscoped mà nó đã nhận, không có nghĩa mọi request đến kiểu đó đều ra cùng instance.',
    'Dùng @Qualifier khi hai nguồn cùng kiểu khác hợp đồng. Inject bằng chính qualifier ở consumer. Với test, constructor manual dễ thay fake ở unit, @TestInstallIn hoặc test replacement dùng cho integration graph. Không thay concurrency/persistence bằng scope.',
  ],
  examples: [
    ['Manual root giữ một cache chung', 'Hai screens dùng cùng cache nhưng không cùng state riêng.',
      `class Cache { var writes = 0 }
class Screen(private val cache: Cache) {
    var visits = 0
        private set
    fun visit() { visits++; cache.writes++ }
}
class AppGraph {
    val cache = Cache()
    fun screen() = Screen(cache)
}

fun main() {
    val graph = AppGraph()
    val first = graph.screen()
    val second = graph.screen()
    first.visit()
    second.visit()
    second.visit()
    println(first.visits)
    println(graph.cache.writes)
}`, '1\n3',
      'Reuse là do owner AppGraph giữ cache. Đây là JVM demo single-thread; không dùng var này làm atomic production.'],
    ['Hai binding cùng kiểu bằng qualifier', 'Ví dụ thêm vào project Hilt. Inject @CatalogTag vào constructor consumer khi cần label catalog.',
      `import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import javax.inject.Inject
import javax.inject.Qualifier

@Qualifier annotation class CatalogTag
@Qualifier annotation class UploadTag

@Module
@InstallIn(SingletonComponent::class)
object Labels {
    @Provides @CatalogTag fun catalog(): String = "Catalog"
    @Provides @UploadTag fun upload(): String = "Upload"
}

class CatalogHeader @Inject constructor(@param:CatalogTag private val tag: String) {
    fun title() = tag
}`, 'CatalogHeader.title() trả Catalog từ graph đã cấu hình. Consumer yêu cầu String không qualifier sẽ thiếu binding nếu không có binding mặc định.',
      'Qualifier là một phần của binding key. InstallIn đặt module ở component process-level, còn phương thức trong mẫu không scoped.', 'android'],
  ],
  applications: [
    ['Nhiều ViewModel đều gọi repository', 'Singleton theo process nếu repository có cache/app-level và không giữ Activity. Dependency contextual screen đặt scope riêng.', 'Global cache cần invalidation và kiểm thread-safety; không để scope dài hơn dữ liệu cá nhân.'],
    ['Hai backend chia sẻ HTTP kiểu giống nhau', 'Qualifier mỗi client/config với tên contract riêng.', 'Thêm qualifier vào mọi injection point liên quan giúp đọc đúng; đôi khi wrapper typed giảm nhầm lẫn hơn.'],
  ],
  mistakes: [
    ['Inject Activity-scoped dependency vào ViewModel sống qua config.', 'Phụ thuộc scope ngắn hơn và cha/con graph không tương thích.', 'Dùng abstraction phù hợp ViewModel hoặc giữ ở Activity.'],
    ['Gắn @Singleton để sửa race.', 'Scope chỉ reuse, mutable data vẫn có race.', 'Thiết kế atomicity riêng hoặc immutability.'],
  ],
  practices: ['Dò owner của dependency trước khi chọn annotation.', 'Giữ composition root và constructor explicit.', 'Test integration graph cho qualifiers và missing bindings quan trọng.'],
  summary: ['Component quyết định binding khả dụng; scope quyết định reuse.', 'Qualifier phân biệt kiểu trùng. Lifetime consumer không được dựa vào object đã hết scope.'],
  glossary: [['Binding key', 'Cặp kiểu và qualifier dùng chọn provider.'], ['Composition root', 'Điểm wiring các concrete dependencies vào consumer.']],
  references: [['Android Hilt components', 'https://dagger.dev/hilt/components.html'], ['Android Dependency injection with Hilt', 'https://developer.android.com/training/dependency-injection/hilt-android']],
  exercises: [
    ['Factory tách state giữa hai màn hình', 'Viết Graph có một Source, screen tạo hai owner khác nhưng truyền cùng source.',
      'class Source\nclass Owner(val source: Source)\n\nfun main() {\n    val graph = Graph()\n    val a = graph.screen()\n    val b = graph.screen()\n    println(a === b)\n    println(a.source === b.source)\n}', 'false\ntrue',
      'class Graph {\n    private val source = Source()\n    fun screen(): Owner = Owner(source)\n}',
      'Reuse instance ở root, không tái dùng Owner của màn hình.', ['Hai owner khác.', 'Source cùng định danh.']],
    ['Adapter inject fake clock', 'Viết Presenter nhận Clock qua constructor và in nhãn dựa vào now. Fake trả 7.',
      'interface Clock { fun now(): Int }\n\nfun main() {\n    val fake = object : Clock { override fun now() = 7 }\n    println(Presenter(fake).title())\n}', 'Time=7',
      'class Presenter(private val clock: Clock) {\n    fun title(): String = "Time=" + clock.now()\n}',
      'Unit test không cần Hilt vì consumer được tạo manual bằng fake.', ['Không tự new clock.', 'Không dùng wall clock thật.']],
  ],
  interviews: [
    ['ActivityRetainedComponent khác ActivityComponent ở đâu?', 'Retained scope giữ qua config, Activity scope theo instance cụ thể.'],
    ['Qualifier làm gì?', 'Phân biệt bindings cùng kiểu. Injection key gồm qualifier.'],
    ['Tại sao ViewModel không inject ActivityComponent?', 'Component ViewModel không phải child của ActivityComponent; lifetime ViewModel có thể dài hơn instance Activity.'],
  ],
  quiz: [
    choice('singleton', 'Gắn `@Singleton` có tự làm một repository có thể sửa trở nên an toàn khi nhiều luồng cùng cập nhật không?', 'Reuse không đồng nghĩa đồng bộ.', [['Không', 'Cần thiết kế bảo vệ trạng thái.'], ['Có', 'Scope xác định khi nào đối tượng được dùng lại và tồn tại trong bao lâu.']], [0], 'single', undefined, true),
    truth('retained', '`ActivityRetainedComponent` có thể tồn tại qua thay đổi cấu hình làm `Activity` được tạo lại.', true, 'Lifetime retained khác Activity instance.', 'Cùng task màn hình qua rotate giữ owner tương ứng.'),
    fill('qualifier', 'Dùng meta-annotation nào để tạo annotation phân biệt hai dependency cùng kiểu trong Hilt/Dagger? Nhập tên, có thể kèm `@`.', ['Qualifier', '@Qualifier'], 'Qualifier là một phần của khóa dùng để xác định dependency.'),
    choice('visibility', 'Một ViewModel cần dữ liệu từ dependency hiện chỉ được cung cấp trong `ActivityComponent` và có thể giữ `Activity`. Nên thiết kế lại thế nào?', 'Đặt contract phù hợp và đưa binding vào component khả dụng.', [['Đưa phần logic cần dùng sang dependency phù hợp với vòng đời của ViewModel, không giữ Activity', 'Đổi lifecycle theo nhu cầu thực.'], ['Buộc ViewModel lấy dependency trực tiếp từ ActivityComponent', 'Graph không hợp lệ.']], [0]),
    choice('manual', 'Khi tự truyền dependency không qua framework DI, cách nào giúp nhiều lớp dùng cùng một đối tượng?', 'Root giữ tài nguyên chung.', [['Giữ một instance và truyền vào nhiều consumer', 'Explicit lifetime.'], ['Mỗi consumer tự new lại', 'Không còn reuse.']], [0]),
  ],
  retry: [
    choice('retry-qualifier', 'Có hai giá trị `String` được phân biệt bằng `@Catalog` và `@Upload`. Nếu một lớp cần giá trị Catalog, phải khai báo tham số ra sao?', 'Injection cần qualifier chính xác.', [['Tham số @Catalog', 'Khớp key.'], ['Tham số String không qualifier luôn tự chọn Catalog', 'Không có rule này.']], [0], 'single', undefined, true),
    truth('retry-child', 'Component cha có thể tùy ý lấy dependency chỉ được khai báo ở component con.', false, 'Child thấy parent phù hợp; chiều ngược không bảo đảm.', 'Cha sống lâu hơn con.'),
    fill('retry-app', 'Hilt dùng component nào cho các dependency có vòng đời gắn với `Application` trong một tiến trình?', 'SingletonComponent', 'Lifetime theo Application trong process.'),
    choice('retry-testing', 'Bạn cần unit test một lớp nhận dependency qua constructor. Cách nào đơn giản để thay dependency thật?', 'Tạo class trực tiếp với fake.', [['Tự truyền một bản giả qua constructor', 'Không cần boot Hilt cho unit.'], ['Bắt buộc dùng kiểm thử trên thiết bị Android', 'Không cần cho logic JVM thuần.']], [0]),
    choice('retry-lifetime', 'Đối tượng phải giữ tham chiếu đến View nên có vòng đời thế nào để hạn chế rò rỉ?', 'Không kéo dài quá owner của view.', [['Scope view phù hợp hoặc tránh giữ', 'Reference được nhả theo lifecycle.'], ['SingletonComponent mặc định', 'Giữ view lâu hơn.']], [0]),
  ],
  cards: [['lifetime', 'Scope khác component ở đâu?', 'Component xác định graph/lifetime bindings; scope bảo toàn instance trong component tương ứng.'], ['key', 'Binding key gồm gì?', 'Kiểu và qualifier nếu có.']],
})
