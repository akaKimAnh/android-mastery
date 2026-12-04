import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const flowState = kotlinLesson({
  id: 'android-flow-hot-lifecycle', topic: 'flow', title: 'StateFlow, SharedFlow, Channel và lifecycle collection',
  level: 2, module: 'Coroutines và Flow', prerequisites: ['android-flow-operators'], minutes: 65,
  overview: 'Chọn StateFlow để giữ trạng thái, SharedFlow để phát cho nhiều bên hoặc Channel để chuyển phần tử. Thu thập đúng theo vòng đời của màn hình.',
  assumptions: 'Ví dụ JVM dùng kotlinx-coroutines-core:1.10.2. Đoạn Android dùng Fragment và Lifecycle 2.9.4, phù hợp với repeatOnLifecycle; cần các import được nêu.',
  objectives: ['Chọn giữa StateFlow, SharedFlow và Channel theo cách giá trị đến bên nhận.', 'Giải thích giá trị nào được phát lại, khi nào giá trị trung gian có thể bị bỏ qua và phạm vi giữ luồng hoạt động.', 'Thu thập giá trị theo vòng đời của View và công bố trạng thái giao diện bất biến.'],
  definitions: [
    ['StateFlow', 'Hot flow có giá trị hiện hành, yêu cầu initial value, replay trạng thái mới nhất và conflation dựa trên equality.'],
    ['SharedFlow', 'Hot broadcast stream cho tập subscriber, có cấu hình replay và buffer; không đóng như Channel thông thường.'],
    ['Channel', 'Primitive gửi/nhận qua hàng đợi hoặc rendezvous. Mỗi phần tử được một receiver lấy, không broadcast.'],
  ],
  mechanism: [
    'StateFlow hữu ích cho snapshot UI: state holder lưu MutableStateFlow private, công bố StateFlow qua asStateFlow. Đổi state bằng giá trị mới hoặc update. Sửa mutable list bên trong mà không thay snapshot có thể không phát lại vì equality.',
    'SharedFlow dùng cho broadcast không bền vững. replay=0 không lưu lịch sử cho subscriber đến muộn. Replay không cung cấp exactly-once hoặc durability khi tiến trình chết. Với thông tin quan trọng cần hiển thị lại đúng, mô hình hóa thành state có acknowledgement hoặc lưu bền vững.',
    'Channel dùng để phân phối item cho receiver, có capacity/overflow contract. send có thể suspend. Khi đóng, consumer có thể drain dữ liệu đã có. Nếu có nhiều receiver cùng đọc, mỗi item được lấy ở một receiver, không phải ở tất cả.',
    'stateIn/shareIn cần CoroutineScope sở hữu upstream. SharingStarted.WhileSubscribed có thể dừng upstream khi không còn collector. Tham số stopTimeout ảnh hưởng tần suất kết nối lại qua chuyển cấu hình; chọn theo độ đắt khởi động và dữ liệu cũ có được phép giữ hay không.',
    'Trong Fragment, gọi viewLifecycleOwner.lifecycleScope.launch { viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) { ... } } từ onViewCreated. Repeat khởi động block khi STARTED và hủy khi xuống dưới. Nhiều flow lâu sống bên trong block cần launch riêng. Compose có collectAsStateWithLifecycle cho state UI.',
  ],
  examples: [
    ['Collector mới lấy trạng thái hiện tại', 'Dùng first để lấy một giá trị rồi kết thúc.',
      `import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

data class Panel(val count: Int)

fun main() = runBlocking {
    val state = MutableStateFlow(Panel(0))
    val exposed = state.asStateFlow()
    state.update { it.copy(count = 4) }
    println(exposed.first())
    println(exposed.value.count)
}`, 'Panel(count=4)\n4',
      'Terminal mới đọc snapshot 4, không cần biết đã từng có 0. Dùng copy để không sửa trực tiếp object đã phát.'],
    ['Channel có sẵn dữ liệu khi receiver tới', 'Capacity 1 cho phép send trước receive trong kịch bản định trước.',
      `import kotlinx.coroutines.*
import kotlinx.coroutines.channels.Channel

fun main() = runBlocking {
    val items = Channel<String>(capacity = 1)
    items.send("box")
    items.close()
    println(items.receive())
    println(items.receiveCatching().isClosed)
}`, 'box\ntrue',
      'Đóng channel không xóa item đã buffer. Sau khi drain, nhận tiếp thấy channel đóng. Với rendezvous, send trước receiver có thể chờ.'],
    ['Collect theo vòng đời view', 'Thêm hàm này vào tệp Kotlin có module AndroidX lifecycle-runtime-ktx và Fragment. Gọi từ onViewCreated; render là hàm cập nhật view hiện hành.',
      `import androidx.fragment.app.Fragment
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

fun Fragment.bindCounter(state: StateFlow<Int>, render: (Int) -> Unit) {
    viewLifecycleOwner.lifecycleScope.launch {
        viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
            state.collect { count -> render(count) }
        }
    }
}`, 'Khi view STARTED, render nhận state hiện tại; khi view xuống dưới STARTED, collection bị hủy. View được tạo lại sẽ có collector mới.',
      'Scope gắn view, không phải thời gian sống của fragment instance. Caller nên tránh giữ reference render ngoài lifecycle.', 'android'],
  ],
  applications: [
    ['UI state hiện hành và cấu hình thay đổi', 'StateFlow trong ViewModel và collect theo lifecycle. Dùng saved state/persistence nếu cần process restoration.', 'StateFlow không phải lịch sử full và không tự sống sau khi Android tạo lại tiến trình.'],
    ['Phát nhịp cập nhật tới nhiều subscriber đang có mặt', 'SharedFlow nếu mất nhịp tạm là chấp nhận được; nêu replay/overflow.', 'Muốn mỗi item tiêu thụ một lần bởi worker thì dùng Channel hoặc queue bền vững nếu môi trường có process death.'],
  ],
  mistakes: [
    ['Collector chạy sau view đã hủy.', 'Launch gắn vòng đời fragment hoặc owner sống lâu hơn view.', 'Dùng viewLifecycleOwner và repeatOnLifecycle đúng trạng thái.'],
    ['SharedFlow replay=0 được dùng cho lệnh quan trọng khi UI chưa collect.', 'Không có subscriber tồn tại để nhận lệnh.', 'Dùng state hoặc persistence có acknowledgement theo yêu cầu.'],
  ],
  practices: ['Không công khai MutableStateFlow ra ngoài owner.', 'Đọc API sharing và test nhiều subscriber.', 'Kiểm collector dừng, khởi động lại và dữ liệu mới nhất.'],
  summary: ['StateFlow giữ giá trị hiện tại. SharedFlow phát giá trị cho nhiều bên đang thu thập. Mỗi phần tử từ Channel được chuyển đến một bên nhận.', 'Vòng đời của View giúp xác định khi nào nên bắt đầu và dừng thu thập dữ liệu cho màn hình.'],
  glossary: [['Replay', 'Số emission được cấp lại cho subscriber mới.'], ['Rendezvous', 'Channel không buffer, sender và receiver cần gặp nhau.']],
  references: [['Android StateFlow and SharedFlow', 'https://developer.android.com/kotlin/flow/stateflow-and-sharedflow'], ['Android Fragment lifecycle', 'https://developer.android.com/guide/fragments/lifecycle']],
  exercises: [
    ['Cập nhật state an toàn qua biên hẹp', 'Viết Points với private MutableStateFlow(0), expose state read-only và add dùng update.',
      'import kotlinx.coroutines.flow.*\n\nfun main() {\n    val points = Points()\n    points.add(4)\n    points.add(3)\n    println(points.state.value)\n}', '7',
      'class Points {\n    private val current = MutableStateFlow(0)\n    val state: StateFlow<Int> = current.asStateFlow()\n    fun add(value: Int) { current.update { it + value } }\n}',
      'update phù hợp thao tác cộng atomic. Lambda update có thể được gọi lại khi có cạnh tranh, nên tránh side effect trong lambda.', ['Không công khai mutable flow.', 'Dùng update.', 'State ban đầu bằng 0.']],
    ['Phát thông báo có replay một giá trị', 'Viết latestNotice dùng MutableSharedFlow(replay=1), emit một chuỗi trước first, rồi trả chuỗi.',
      'import kotlinx.coroutines.*\nimport kotlinx.coroutines.flow.*\n\nfun main() = runBlocking { println(latestNotice("open")) }', 'open',
      'suspend fun latestNotice(text: String): String {\n    val events = MutableSharedFlow<String>(replay = 1)\n    events.emit(text)\n    return events.first()\n}',
      'Subscriber muộn đọc replay. Nếu replay=0 thì first chờ emission mới, không đọc giá trị cũ.', ['Replay đúng một.', 'Không dùng delay để chờ.', 'Nêu điều xảy ra với replay=0.']],
  ],
  interviews: [
    ['StateFlow khác SharedFlow replay=1?', 'StateFlow có value hiện hành, initial value và equality conflation. SharedFlow cấu hình replay/buffer dành cho broadcast tổng quát.'],
    ['Tại sao dùng viewLifecycleOwner?', 'View ngắn vòng đời hơn Fragment. Collector chạm view cần dừng theo view.'],
    ['Channel có broadcast không?', 'Không. Nhiều receivers cạnh tranh nhận item, mỗi item tới một receiver.'],
  ],
  quiz: [
    choice('state', 'Màn hình mới bắt đầu theo dõi dữ liệu cần nhận ngay trạng thái hiện tại. Trong hai lựa chọn, loại Flow nào phù hợp?', 'StateFlow có initial và current value.', [['StateFlow', 'Collector mới nhận state mới nhất.'], ['SharedFlow replay=0', 'Subscriber mới không lấy giá trị cũ.']], [0], 'single', undefined, true),
    truth('broadcast', 'Mỗi phần tử gửi vào `Channel` được phân phối cho tất cả coroutine đang nhận từ channel đó.', false, 'Channel phân phối mỗi item cho một receiver.', 'Broadcast dùng SharedFlow.'),
    fill('repeat', 'API lifecycle nào bắt đầu lại khối thu thập Flow khi đạt trạng thái yêu cầu và hủy khối khi xuống dưới trạng thái đó? Nhập tên hàm.', ['repeatOnLifecycle', 'repeatOnLifecycle()'], '`repeatOnLifecycle()` khởi chạy khối mỗi lần lifecycle trở lại trạng thái phù hợp.'),
    choice('replay', 'Một `SharedFlow` có `replay = 0` phát giá trị khi chưa có ai thu thập. Người thu thập đăng ký sau đó có nhận được giá trị cũ không?', 'Không giữ replay.', [['Không nhận emission cũ', 'Thiếu subscriber thì emission đi qua.'], ['Luôn nhận đúng một lần', 'Không có quy ước rõ ràng này.']], [0]),
    choice('view', 'Fragment chỉ nên cập nhật View khi View còn tồn tại và đạt trạng thái `STARTED`. Nên dùng những thành phần nào?', 'Owner và ngưỡng phù hợp vòng đời View.', [['viewLifecycleOwner', 'View bị hủy thì scope kết thúc.'], ['repeatOnLifecycle STARTED', 'Dừng khi rời trạng thái.'], ['Scope singleton cho View binding', 'Có thể giữ View đã hủy.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-ack', 'Thông báo quan trọng cần xuất hiện lại sau khi Android kết thúc và tạo lại tiến trình ứng dụng. Nên lưu trạng thái thông báo bằng cách nào?', 'Cần contract bền vững và acknowledgement.', [['Lưu trạng thái đang chờ có thể khôi phục', 'Giữ ý nghĩa nghiệp vụ.'], ['SharedFlow replay=0', 'Không durable.']], [0], 'single', undefined, true),
    truth('retry-state', '`StateFlow` coi hai giá trị bằng nhau theo `equals` là cùng một trạng thái nên không phát lại giá trị bằng giá trị hiện tại.', true, '`StateFlow` dùng phép so sánh bằng nhau để loại giá trị lặp.', 'Nếu bạn sửa cùng một đối tượng tại chỗ, `StateFlow` có thể không nhận ra cần thông báo trạng thái mới.'),
    fill('retry-owner', 'Thuộc tính nào của `Fragment` trả về đối tượng quản lý vòng đời của riêng View?', 'viewLifecycleOwner', 'Scope View chạy từ lúc View sẵn sàng.'),
    choice('retry-hot', 'Hàm nào chuyển một cold Flow thành `StateFlow` chạy trong một coroutine scope đã chọn?', 'stateIn nêu scope, started và initial.', [['stateIn', 'Tạo StateFlow chia sẻ.'], ['toList trên flow không kết thúc', 'Chờ vô hạn, không tạo state.']], [0]),
    choice('retry-channel', 'Một `Channel` còn một tin nhắn trong bộ đệm. Sau khi gọi `close()` bình thường, bên nhận còn đọc được tin nhắn đó không?', 'Có thể drain buffer rồi nhận trạng thái closed.', [['Receiver có thể nhận message đã buffer', 'Close không xóa item sẵn.'], ['Close luôn xóa mọi item ngay', 'Không phải contract close bình thường.']], [0]),
  ],
  cards: [['state-event', 'StateFlow, SharedFlow và Channel dùng khác thế nào?', 'Snapshot, broadcast, và phân phối item cho receiver.'], ['owner', 'Collect UI trong Fragment theo owner nào?', 'Theo viewLifecycleOwner và trạng thái STARTED thông qua API repeatOnLifecycle.']],
})
