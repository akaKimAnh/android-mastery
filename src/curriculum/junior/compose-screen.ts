import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const composeScreen = kotlinLesson({
  id: 'android-compose-effects-navigation', topic: 'compose', title: 'Compose Effects, danh sách và điều hướng với Navigation 2',
  level: 2, module: 'Android UI', prerequisites: ['android-compose-layout-state'], minutes: 75,
  overview: 'Gắn tác dụng phụ với vòng đời phù hợp, dùng khóa ổn định cho các mục trong danh sách và truyền ID khi điều hướng.',
  assumptions: 'App Android Compose có Material 3, foundation, animation và navigation-compose 2.9.x cho ví dụ route dạng String. Thiết kế production nên kiểm các phiên bản thư viện đã khóa và dùng tài nguyên localized.',
  objectives: ['Dùng LaunchedEffect/DisposableEffect theo lifecycle và keys.', 'Chọn lazy item key, route ID và cách navigate.', 'Thiết kế animation có semantic state và thử với TalkBack.'],
  definitions: [
    ['Effect', 'API gắn side effect với vòng đời của composition. Key đổi có thể hủy và chạy lại work.'],
    ['Navigation destination', 'Màn hình/route có identifier, arguments và owner tương ứng trong back stack.'],
    ['Semantics', 'Mô tả vai trò, nhãn, giá trị và hành động UI cho accessibility service hoặc UI test.'],
  ],
  mechanism: [
    'LaunchedEffect(key) tạo coroutine theo composition, hủy khi ra khỏi composition hoặc key đổi. rememberUpdatedState giữ callback mới nhất khi không muốn thay đổi lifecycle của effect. DisposableEffect phù hợp đăng ký/hủy listener đồng bộ, cleanup trong onDispose. Việc user-initiated có thể dùng callback và owner scope thay vì effect chạy theo state giả.',
    'Navigation host nắm controller. Screen con nhận callback onOpen(id) hoặc onBack để preview/test độc lập. Truyền ID ổn định qua route argument, encode segment nếu là dữ liệu arbitrary và tải lại record ở màn hình đích. Chọn launchSingleTop/popUpTo khi semantics back stack yêu cầu, không bật để che lỗi double click.',
    'LazyColumn chỉ compose/measure item cần. key ổn định theo identity giúp state đi cùng item khi chèn/sắp lại. Nếu không có key, vị trí thường là identity mặc định. Animation theo state như AnimatedVisibility dùng để biểu diễn thay đổi cấu trúc; không trì hoãn ghi dữ liệu thật cho tới khi animation xong.',
    'Dùng Button, Switch và TextField chuẩn để thừa hưởng roles/actions. Icon truyền thông tin cần mô tả nếu không có label tương đương, icon thuần trang trí có thể đặt null. Giữ mục tiêu chạm, hỗ trợ font lớn và dùng semantics cho custom control. Test TalkBack và keyboard/focus path.',
  ],
  examples: [
    ['Danh sách khóa theo ID', 'Gọi Inbox từ host hiện có; dữ liệu id chỉ chứa ký tự route hợp lệ hoặc được encode ở host.',
      `import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

data class Ticket(val id: String, val title: String)

@Composable
fun Inbox(tickets: List<Ticket>, onOpen: (String) -> Unit) {
    LazyColumn {
        items(tickets, key = { it.id }) { ticket ->
            Button(onClick = { onOpen(ticket.id) }) { Text(ticket.title) }
        }
    }
}`, 'Danh sách hiển thị các ticket, click một dòng gửi ID của ticket đó. Khi chèn dòng trước, key của item cũ vẫn giữ nguyên.',
      'Label của Button là title. ID dùng làm identity và input callback, không dùng index.', 'android'],
    ['Navigation với route ID', 'Gọi DemoNavigation trong Empty Activity Compose. Mẫu dùng ID hằng A7 có ký tự an toàn; route từ dữ liệu tùy ý phải encode có quy ước rõ ràng.',
      `import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument

@Composable
fun DemoNavigation() {
    val nav = rememberNavController()
    NavHost(navController = nav, startDestination = "home") {
        composable("home") {
            Button(onClick = { nav.navigate("detail/A7") }) { Text("Open ticket") }
        }
        composable("detail/{id}", arguments = listOf(navArgument("id") { type = NavType.StringType })) { entry ->
            Text(entry.arguments?.getString("id") ?: "Unknown")
        }
    }
}`, 'Nhấn Open ticket vào trang A7; nhấn Back quay về home.',
      'Chỉ truyền ID sang detail. Trong ứng dụng thật lookup id ở owner đích và xử lý trạng thái chưa tìm thấy thay vì tin route tự có record.', 'android'],
    ['Effect chạy khi selection đổi', 'Đặt SelectionPreview dưới owner có selectedId và callback nhẹ; callback có thể thay khi composition cập nhật.',
      `import androidx.compose.animation.AnimatedVisibility
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberUpdatedState

@Composable
fun SelectionPreview(selectedId: String?, onSeen: (String) -> Unit) {
    val latestOnSeen by rememberUpdatedState(onSeen)
    LaunchedEffect(selectedId) {
        selectedId?.let { latestOnSeen(it) }
    }
    AnimatedVisibility(visible = selectedId != null) {
        Text("A ticket is selected")
    }
}`, 'Khi A7 được chọn, callback nhận A7 và vùng thông báo xuất hiện. Khi selection đổi thành B8, effect tạo theo key mới.',
      'Effect có lifecycle của composition và key, có thể chạy lại khi vào lại màn hình. Không dùng kiểu effect này để ghi nghiệp vụ đúng một lần.', 'android'],
  ],
  applications: [
    ['Hàng dài cập nhật thường xuyên', 'Dùng LazyColumn và key bất biến. Trạng thái tương tác quan trọng thuộc owner, không chịu mất theo row recycle.', 'Mỗi mục cần một key riêng. Nếu dữ liệu chưa có ID, tạo ID một lần khi nhập dữ liệu để key giữ nguyên giữa các lần hiển thị.'],
    ['Form navigation nhiều màn hình', 'Callback rõ và ID route nhỏ; xử lý back stack ở host.', 'Giảm coupling; mỗi destination phải tự tải/restore hoặc giải thích cách đọc shared owner.'],
  ],
  mistakes: [
    ['LaunchedEffect(Unit) đọc giá trị đã cũ.', 'Effect giữ capture trong khi callback hoặc ID đổi.', 'Đưa ID vào key khi cần restart hoặc rememberUpdatedState khi cần giá trị mới không restart.'],
    ['LazyColumn dùng index làm key cho danh sách reorder.', 'State có thể đi theo slot thay vì item.', 'Dùng ID ổn định, không dùng title khả biến.'],
  ],
  practices: ['Test click nhiều lần, Back và rotation.', 'Dùng component chuẩn hoặc cung cấp semantics đầy đủ cho custom component.', 'Tôn trọng reduced motion và tránh animation che trạng thái hành động.'],
  summary: ['Effect theo lifecycle và keys.', 'Keep ID ổn định qua list và route.', 'Semantics truyền lớp thông tin mà màu và hình vẽ không thể hiện đủ.'],
  glossary: [['Effect key', 'Giá trị xác định khi effect cũ được hủy và phiên mới bắt đầu.'], ['Back stack', 'Các entry điều hướng còn hoạt động, dùng cho Back và quản state.']],
  references: [['Android Compose Side-effects', 'https://developer.android.com/develop/ui/compose/side-effects'], ['Android Lazy lists', 'https://developer.android.com/develop/ui/compose/lists'], ['Android Navigation', 'https://developer.android.com/guide/navigation'], ['Android Compose Semantics', 'https://developer.android.com/develop/ui/compose/accessibility/semantics']],
  exercises: [
    ['Tách callback mở dòng', 'Viết TicketButton không phụ thuộc NavController, gọi onOpen với id và dùng title làm nhãn.',
      'import androidx.compose.material3.Button\nimport androidx.compose.material3.Text\nimport androidx.compose.runtime.Composable\n\ndata class Ticket(val id: String, val title: String)\n\n@Composable\nfun TicketDemo(onOpen: (String) -> Unit) { TicketButton(Ticket("B3", "Board"), onOpen) }',
      'Nút tên Board; click gọi onOpen("B3").',
      '@Composable\nfun TicketButton(item: Ticket, onOpen: (String) -> Unit) {\n    Button(onClick = { onOpen(item.id) }) { Text(item.title) }\n}',
      'Data và event đều test được độc lập. Host quyết định route theo ID.', ['Nút có label.', 'Không gắn NavController trong component.', 'ID callback chính xác.'], 'android'],
    ['Nối listener theo owner', 'Viết ObserveSource. source.add nhận callback, source.remove cần đúng callback ban đầu. Callback mới từ caller được cập nhật không cần đăng ký lại.',
      'import androidx.compose.runtime.*\n\ninterface Source {\n    fun add(listener: (Int) -> Unit)\n    fun remove(listener: (Int) -> Unit)\n}',
      'Mỗi source được đăng ký khi vào composition và tháo đúng callback khi source đổi hoặc view rời composition.',
      '@Composable\nfun ObserveSource(source: Source, onValue: (Int) -> Unit) {\n    val current by rememberUpdatedState(onValue)\n    DisposableEffect(source) {\n        val listener: (Int) -> Unit = { current(it) }\n        source.add(listener)\n        onDispose { source.remove(listener) }\n    }\n}',
      'Effect lifecycle phụ thuộc source; latest callback cập nhật mà không tạo listener thứ hai.', ['Đăng ký và tháo đúng cùng instance.', 'Dispose khi source đổi.', 'Callback mới không giữ capture cũ.'], 'android'],
  ],
  interviews: [
    ['Khi nào dùng DisposableEffect?', 'Khi có setup đồng bộ đi kèm cleanup, với lifecycle và key rõ.'],
    ['Lazy item key ổn định giải quyết gì?', 'Giữ identity/state qua chèn và reorder. Không lấy index nếu item có identity riêng.'],
    ['Vì sao chỉ truyền ID khi navigate?', 'Payload nhỏ, dữ liệu hiện hành do owner đích tải/restore, giảm stale và giới hạn Bundle.'],
  ],
  quiz: [
    choice('effect', 'Khi một composable cần đăng ký listener và hủy đăng ký khi rời composition, nên dùng API nào?', 'Cần cleanup theo vòng đời.', [['DisposableEffect', 'onDispose tháo listener.'], ['Đăng ký trong body composable', 'Có thể lặp đăng ký và thiếu cleanup.']], [0], 'single', undefined, true),
    truth('keys', 'Dùng chỉ số vị trí làm khóa cho `LazyColumn` giữ được định danh của từng mục ngay cả khi đổi thứ tự danh sách.', false, 'Index có thể thuộc item khác sau reorder.', 'Dùng ID ổn định.'),
    fill('new-handler', 'API nào cho phép effect đang chạy đọc callback mới nhất mà không phải khởi động lại mỗi khi callback đổi? Nhập tên hàm.', ['rememberUpdatedState', 'rememberUpdatedState()'], '`rememberUpdatedState()` cho effect đọc giá trị hiện tại mà không phải dùng callback làm khóa của effect.'),
    choice('semantics', 'Nút chỉ có biểu tượng X để đóng thông báo. Cần cung cấp thông tin gì để trình đọc màn hình giúp người dùng thao tác?', 'Hành động phải có label cho accessibility.', [['Nhận vai trò và nhãn đóng phù hợp', 'Screen reader biết ý nghĩa.'], ['Chỉ đổi màu icon', 'Màu không thể hiện tên hành động.']], [0]),
    choice('navigation', 'Khi điều hướng đến màn hình chi tiết, nên truyền gì để màn hình đích tìm lại đúng dữ liệu?', 'Route nên mang tham số định danh/điều hướng tối thiểu.', [['ID ổn định', 'Màn hình đích đọc lại.'], ['Mọi object liên quan cùng bitmap', 'Dữ liệu truyền đi vừa lớn vừa có thể cũ trước khi màn hình đọc.']], [0]),
  ],
  retry: [
    choice('retry-key', 'Điều gì xảy ra với coroutine của `LaunchedEffect(id)` khi `id` thay đổi trong một lần recomposition?', 'Mỗi key có lifecycle riêng.', [['Effect cũ bị hủy, effect mới bắt đầu', 'Khi được áp dụng lại.'], ['Luôn giữ coroutine cũ mãi', 'Không đúng cam kết.']], [0], 'single', undefined, true),
    truth('retry-focus', 'Component chuẩn có thể cung cấp sẵn vai trò cho trình đọc màn hình. Bạn vẫn cần đặt nhãn thích hợp và thử thao tác với TalkBack.', true, 'Default hỗ trợ role, tác giả bổ sung nội dung phù hợp.', 'Không tự đảm bảo mọi luồng hoàn chỉnh.'),
    fill('retry-list', 'Composable nào tạo danh sách cuộn dọc và chỉ chuẩn bị mục khi cần?', 'LazyColumn', '`LazyColumn` là danh sách cuộn dọc. Compose không cần dựng toàn bộ danh sách cùng một lúc.'),
    choice('retry-dispose', 'API yêu cầu truyền đối tượng callback để gỡ listener. Bạn cần truyền đối tượng nào?', 'Hợp đồng listener thường dựa identity.', [['Cùng callback đã đăng ký', 'Đúng đường hủy.'], ['Tạo lambda mới có body giống hệt', 'Khác instance.']], [0]),
    choice('retry-host', 'Bạn muốn chạy preview của màn hình mà không có navigation graph. Nên truyền thao tác mở màn hình chi tiết vào composable dưới dạng nào?', 'Truyền một callback để màn hình báo khi cần điều hướng.', [['Nhận onOpen(id)', 'Host thực hiện điều hướng.'], ['Khởi tạo nav controller và toàn graph trong mỗi row', 'Mỗi hàng sẽ phải biết sơ đồ điều hướng và khó quản lý vòng đời hơn.']], [0]),
  ],
  cards: [['effects', 'Effect nào phù hợp setup và cleanup listener?', 'DisposableEffect với onDispose.'], ['route', 'Khi mở trang chi tiết, nên truyền dữ liệu gì?', 'Truyền ID ổn định. Trang chi tiết kiểm tra ID rồi tải nội dung tương ứng.']],
})
