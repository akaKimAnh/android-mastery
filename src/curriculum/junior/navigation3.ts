import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

const openScreen = 'fun open(stack: MutableList<String>, id: Int) {\n    stack.add("detail:$id")\n}'
const goBack = 'fun goBack(stack: MutableList<String>) {\n    if (stack.size > 1) stack.removeAt(stack.lastIndex)\n}'
const openOnce = 'fun openOnce(stack: MutableList<String>, id: Int) {\n    val destination = "detail:$id"\n    if (stack.lastOrNull() != destination) stack.add(destination)\n}'

export const navigation3 = kotlinLesson({
  id: 'android-compose-navigation3', topic: 'navigation3', level: 2, module: 'Android UI',
  title: 'Chuyển màn hình và quay lại với Navigation 3',
  prerequisites: ['android-compose-effects-navigation', 'android-viewmodel-saved-state'], minutes: 60,
  overview: 'Bạn bấm vào sách số 7, mở trang chi tiết, rồi bấm Quay lại. Hãy theo dõi danh sách màn hình thay đổi ra sao và ứng dụng cần giữ gì để mở lại trang chi tiết sau khi hệ thống tạo lại màn hình.',
  assumptions: 'Mẫu Android dùng navigation3-runtime và navigation3-ui phiên bản 1.0.1, Compose Material 3 và plugin Kotlin Serialization cùng phiên bản Kotlin của dự án. Tạo dự án Empty Activity, thêm hai thư viện AndroidX, thêm kotlinx-serialization-core và gọi BookNavigation() trong setContent. Hai bài tập chạy bằng Kotlin/JVM, dùng chuỗi để mô phỏng thứ tự màn hình.',
  objectives: ['Đọc được màn hình nào mở trước, màn hình nào đang hiển thị.', 'Dùng khóa có kiểu dữ liệu để mở chi tiết theo ID.', 'Phân biệt khôi phục đường dẫn với khôi phục dữ liệu của màn hình.'],
  definitions: [
    ['Back stack', 'Danh sách màn hình theo thứ tự mở. Trong luồng một khung, màn hình ở cuối danh sách nằm trên cùng.'],
    ['NavKey', 'Khóa xác định màn hình và dữ liệu tối thiểu cần để mở màn hình đó, chẳng hạn mã sách.'],
    ['NavEntry', 'Mục gắn khóa điều hướng với nội dung của một màn hình.'],
    ['NavDisplay', 'Thành phần Compose hiển thị các màn hình dựa trên back stack và cách bố trí được chọn.'],
  ],
  mechanism: [
    'Trong Navigation 3, ứng dụng giữ back stack và tự quyết định sẽ thêm hay bỏ khóa nào. Nên để nơi điều phối luồng xử lý thao tác này. Màn hình danh sách chỉ phát sự kiện người dùng vừa chọn một cuốn sách.',
    'rememberNavBackStack có thể lưu lại danh sách khóa để Android khôi phục khi tạo lại Activity hoặc tiến trình và còn saved state. Mỗi kiểu khóa trong mẫu Android triển khai NavKey và có @Serializable. Khi mở lại Book(7), màn hình dùng ID 7 để đọc dữ liệu từ repository.',
    'Việc nhớ bạn đang mở Book(7) khác với giữ trạng thái nhập liệu của màn hình đó. Với rememberSaveable theo từng màn hình, tìm hiểu saveable state holder decorator. Bản nháp cần giữ qua lần mở ứng dụng sau nên lưu vào kho dữ liệu riêng.',
    'Trên cửa sổ rộng, một Scene có thể bố trí danh sách và chi tiết cạnh nhau. Khi cửa sổ hẹp lại, vẫn có thể giữ cùng back stack và thay bố cục hiển thị.',
  ],
  examples: [
    ['Theo dõi thứ tự mở và quay lại', 'Thử bằng Kotlin trước khi gắn giao diện.', `${openScreen}
${goBack}
fun main() {
    val stack = mutableListOf("list")
    open(stack, 7)
    println(stack.last())
    goBack(stack)
    println(stack.last())
}`, 'detail:7\nlist', 'Mở chi tiết thêm một phần tử. Quay lại bỏ phần tử cuối và giữ màn hình gốc.'],
    ['Mở trang chi tiết bằng một khóa có kiểu', 'Đặt đoạn này trong tệp Kotlin của dự án Android đã cấu hình ở đầu bài. Giữ dòng package tương ứng với dự án của bạn.', `import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.navigation3.runtime.NavKey
import androidx.navigation3.runtime.entryProvider
import androidx.navigation3.runtime.rememberNavBackStack
import androidx.navigation3.ui.NavDisplay
import kotlinx.serialization.Serializable

@Serializable
data object BookList : NavKey

@Serializable
data class Book(val id: Int) : NavKey

@Composable
fun BookNavigation() {
    val backStack = rememberNavBackStack(BookList)
    NavDisplay(
        backStack = backStack,
        onBack = { if (backStack.size > 1) backStack.removeAt(backStack.lastIndex) },
        entryProvider = entryProvider {
            entry<BookList> {
                Button(onClick = { backStack.add(Book(7)) }) { Text("Mở sách số 7") }
            }
            entry<Book> { key -> Text("Sách số " + key.id) }
        }
    )
}`, 'Bấm Mở sách số 7 → Sách số 7. Bấm Quay lại → nút Mở sách số 7.', 'NavDisplay tra Book(7) qua entryProvider. Ví dụ chỉ đọc ID từ khóa; ứng dụng thật sẽ dùng ID để tải dữ liệu.', 'android'],
  ],
  applications: [
    ['Luồng Compose mới có vài màn hình', 'Bắt đầu với một back stack và truyền sự kiện từ màn hình con lên nơi điều phối.', 'Nếu sau này có nhiều thẻ điều hướng, cần quyết định thẻ nào giữ lịch sử riêng và Quay lại sẽ xử lý thế nào.'],
    ['Ứng dụng đang dùng Navigation 2 ổn định', 'Giữ luồng hiện có nếu chưa có nhu cầu chuyển đổi. Thử một luồng riêng nếu cần chuyển sang cách quản lý back stack của Navigation 3.', 'Trước khi chuyển, kiểm tra đường dẫn sâu, thao tác Quay lại và việc khôi phục màn hình.'],
  ],
  mistakes: [
    ['Mở một trang chi tiết hai lần khi người dùng bấm nhanh', 'Cả hai sự kiện đều thêm cùng một khóa.', 'Nếu yêu cầu sản phẩm chỉ cho mở một lần liên tiếp, kiểm tra phần tử cuối trước khi thêm.'],
    ['Màn hình chi tiết mở lại nhưng thiếu dữ liệu', 'Ứng dụng giữ nội dung sách trong bộ nhớ tạm và tưởng việc lưu khóa sẽ giữ luôn nội dung đó.', 'Lưu ID trong khóa và đọc lại từ repository. Hiển thị trạng thái không tìm thấy nếu sách đã bị xóa.'],
  ],
  practices: ['Kiểm thử theo chuỗi thao tác danh sách → chi tiết → Quay lại. Kiểm thử thêm trường hợp khôi phục khóa chi tiết sau khi hệ thống tạo lại màn hình.'],
  summary: ['Ứng dụng quản lý thứ tự khóa màn hình. NavDisplay dùng các khóa đó để hiển thị nội dung.', 'Giữ thông tin điều hướng nhỏ và nạp lại dữ liệu màn hình qua ID.'],
  glossary: [['Scene', 'Cách sắp xếp một hoặc nhiều màn hình đang hiển thị.'], ['Destination', 'Đích điều hướng, ví dụ trang danh sách hoặc trang chi tiết.']],
  references: [
    ['Android Developers · Navigation 3 cơ bản', 'https://developer.android.com/guide/navigation/navigation-3/basics'],
    ['Android Developers · Lưu trạng thái điều hướng', 'https://developer.android.com/guide/navigation/navigation-3/save-state'],
    ['Android Developers · Scenes', 'https://developer.android.com/guide/navigation/navigation-3/scenes'],
    ['Android Developers · Các phiên bản Navigation 3', 'https://developer.android.com/jetpack/androidx/releases/navigation3'],
  ],
  exercises: [
    ['Giữ màn hình gốc', 'Viết goBack. Gọi hai lần khi ban đầu đang mở trang chi tiết. Màn hình gốc phải còn sau lần bấm thứ hai.',
      'fun goBack(stack: MutableList<String>) {\n    TODO("Xử lý nút Quay lại")\n}\nfun main() {\n    val stack = mutableListOf("list", "detail:3")\n    repeat(2) { goBack(stack) }\n    println(stack)\n}',
      '[list]', `${goBack}\nfun main() {\n    val stack = mutableListOf("list", "detail:3")\n    repeat(2) { goBack(stack) }\n    println(stack)\n}`,
      'Chỉ bỏ phần tử cuối khi còn ít nhất hai phần tử.', ['Sau hai lần Quay lại còn list.', 'Quay lại ở màn hình gốc không gây lỗi.']],
    ['Bỏ qua hai lần mở cùng một sách liên tiếp', 'Viết openOnce. Mở sách 5 hai lần, rồi mở sách 8. Chỉ chặn lần mở trùng với màn hình trên cùng.',
      'fun openOnce(stack: MutableList<String>, id: Int) {\n    TODO("Thêm nếu khác màn hình hiện tại")\n}\nfun main() {\n    val stack = mutableListOf("list")\n    openOnce(stack, 5)\n    openOnce(stack, 5)\n    openOnce(stack, 8)\n    println(stack)\n}',
      '[list, detail:5, detail:8]', `${openOnce}\nfun main() {\n    val stack = mutableListOf("list")\n    openOnce(stack, 5)\n    openOnce(stack, 5)\n    openOnce(stack, 8)\n    println(stack)\n}`,
      'So sánh với phần tử cuối để trang khác vẫn có thể mở bình thường.', ['Danh sách khớp kết quả.', 'Chỉ so với màn hình hiện tại.']],
  ],
  interviews: [
    ['Ai sửa back stack trong Navigation 3?', 'Mã của ứng dụng thêm, bỏ hoặc thay thế các khóa. NavDisplay hiển thị các màn hình tương ứng.'],
    ['Vì sao nên lưu ID sách trong khóa thay vì cả đối tượng Book?', 'ID đủ để tìm nội dung, giữ trạng thái khôi phục nhỏ và cho phép đọc dữ liệu mới nhất.'],
    ['Bạn thử khôi phục màn hình chi tiết bằng cách nào?', 'Mở một ID có dữ liệu, thử tạo lại Activity rồi thử khôi phục sau khi hệ thống dừng tiến trình. Kiểm tra đúng ID, nội dung được đọc lại và nút Quay lại vẫn hoạt động.'],
  ],
  quiz: [
    choice('owner', 'Khi người dùng chọn sách, phần nào thêm khóa chi tiết vào back stack?', 'Ứng dụng quyết định đích điều hướng và cập nhật danh sách khóa.', [['Mã xử lý điều hướng của ứng dụng', 'Mã này biết người dùng vừa chọn ID nào.'], ['Room', 'Room đọc và ghi dữ liệu, không điều hướng.']], [0], 'single', undefined, true),
    truth('reload', 'Khi khôi phục được khóa Book(7), màn hình có thể dùng ID 7 để đọc lại nội dung sách.', true, 'Khóa chỉ cần giữ dữ liệu đủ để nhận ra đích.', 'Khôi phục khóa và đọc lại nội dung là hai bước riêng.'),
    fill('key', 'Điền tên interface mà khóa điều hướng trong mẫu Android triển khai.', 'NavKey', 'BookList và Book đều triển khai NavKey.'),
    choice('root', 'Back stack là [list, detail:7]. Bỏ phần tử cuối một lần thì màn hình nào nằm trên cùng?', 'Bỏ chi tiết để quay về màn hình trước đó.', [['list', 'Đây là phần tử còn lại.'], ['detail:7', 'Phần tử này vừa bị bỏ.']], [0]),
    choice('state', 'Ứng dụng cần giữ bản nháp kể cả khi người dùng đóng hẳn rồi mở lại. Nên lưu ở đâu?', 'Hãy lưu dữ liệu cần giữ lâu vào kho dữ liệu của ứng dụng.', [['Kho dữ liệu cục bộ', 'Có thể đọc lại theo ID của bản nháp.'], ['Chỉ trong biến remember', 'Biến này không dùng để lưu lâu dài.']], [0]),
  ],
  retry: [
    choice('provider', 'Thành phần nào ánh xạ khóa Book sang nội dung chi tiết?', 'entryProvider cung cấp NavEntry phù hợp với khóa.', [['entryProvider', 'Nó quyết định nội dung tương ứng với Book.'], ['Hàm onBack', 'Hàm này xử lý thao tác quay lại.']], [0]),
    truth('route-data', 'Chỉ cần truyền ID thì ứng dụng luôn tìm thấy sách sau khi khôi phục, kể cả khi sách đã bị xóa.', false, 'Màn hình cần xử lý trường hợp không còn dữ liệu cho ID đó.', 'ID cho biết cần tìm gì, không bảo đảm dữ liệu vẫn tồn tại.'),
    fill('save-stack', 'Điền tên hàm trong ví dụ dùng để tạo back stack có thể lưu và khôi phục.', 'rememberNavBackStack', 'Hàm này giữ danh sách khóa có thể lưu với saved state trên Android.'),
    choice('push', 'Trước khi mở sách 8, danh sách khóa là [list, detail:5]. Nếu chỉ thêm khóa mới vào cuối, danh sách thành gì?', 'Thêm khóa mới giữ nguyên các màn hình trước đó.', [['[list, detail:5, detail:8]', 'Có thể Quay lại để xem sách 5.'], ['[list, detail:8]', 'Đây là kết quả thay thế phần tử cuối.']], [0]),
    choice('wide', 'Điều gì có thể đổi để danh sách và chi tiết xuất hiện cạnh nhau trên màn rộng?', 'Scene có thể bố trí nhiều đích điều hướng trong cùng một khung hiển thị.', [['Cách bố trí Scene', 'Cùng các khóa có thể được hiển thị khác nhau theo kích thước cửa sổ.'], ['ID trong Book', 'Đổi ID sẽ dẫn đến nội dung khác.']], [0]),
  ],
  cards: [['stack', 'Quay lại thường làm gì với back stack?', 'Bỏ khóa trên cùng nếu có màn hình phía dưới để quay về.'],
    ['restore', 'Khôi phục khóa Book(7) xong, lấy nội dung sách ở đâu?', 'Đọc từ repository bằng ID 7 và xử lý trường hợp sách không còn tồn tại.']],
})
