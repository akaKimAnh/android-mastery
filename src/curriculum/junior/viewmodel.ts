import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const viewModel = kotlinLesson({
  id: 'android-viewmodel-saved-state', topic: 'process-death', title: 'Khôi phục màn hình với ViewModel và SavedStateHandle',
  level: 2, module: 'Trạng thái màn hình', prerequisites: ['android-flow-hot-lifecycle', 'android-components-lifecycle'], minutes: 60,
  overview: 'Chọn nơi giữ trạng thái tùy trường hợp: xoay màn hình, rời màn hình, Android tạo lại tiến trình hoặc người dùng mở lại ứng dụng.',
  assumptions: 'Các ví dụ cần AndroidX Lifecycle 2.9.4. Khởi tạo ViewModel qua owner có SavedStateRegistry và factory hỗ trợ SavedStateHandle; ví dụ unit cần dependency Lifecycle và kotlinx-coroutines.',
  objectives: ['So configuration change và process recreation.', 'Phân biệt state tái tạo, dữ liệu bền vững và nội dung có thể tải lại.', 'Dùng SavedStateHandle giữ ID/filter nhỏ và kiểm ca restore.'],
  definitions: [
    ['ViewModelStoreOwner', 'Owner của tập ViewModel, ví dụ Activity, Fragment hoặc navigation back stack entry. Store cho phép lấy cùng ViewModel trong lifetime tương ứng.'],
    ['SavedStateHandle', 'API key-value ViewModel dùng giữ dữ liệu nhỏ cho phục hồi hệ thống theo saved state contract.'],
    ['Process death', 'Tiến trình app kết thúc và mọi object trong RAM mất. Khi Android tái tạo task/back stack phù hợp, state đã ghi nhận có thể phục hồi.'],
  ],
  mechanism: [
    'Khi Activity được tái tạo vì configuration change, ViewModel thuộc store được giữ qua sự thay instance nếu scope còn. Khi destination bị pop hoặc owner kết thúc, ViewModel có thể bị clear. Khi tiến trình bị kết thúc, không còn instance ViewModel; owner mới tạo lại với state hợp lệ được hệ thống cung cấp.',
    'Giữ search query, tab hoặc ID bản ghi trong SavedStateHandle. Tạo lại UI state từ thông tin tối thiểu và repository. Không lưu hình bitmap, list hàng nghìn mục, network response lớn hoặc View. State bền vững của người dùng ghi Room/DataStore/file theo nghiệp vụ.',
    'Saved state gắn với back stack/task và thời điểm owner lưu state. Không cam kết phục hồi sau mọi thao tác, chẳng hạn force-stop, xóa task, hoặc khởi chạy độc lập mới. Test riêng rotate và hệ thống tái tạo process ở task được giữ.',
    'viewModelScope bị hủy khi ViewModel clear. Process death không bảo đảm cleanup callback. Chọn work bền vững nếu hợp đồng yêu cầu tiếp tục khi ứng dụng không hiện. ViewModel nên giữ state và dependency theo scope thay vì giữ Activity context/View.',
  ],
  examples: [
    ['Tạo query từ handle', 'Thêm vào app Android dùng Lifecycle ViewModel và SavedStateHandle. Tạo từ Activity hoặc Fragment có default factory hỗ trợ handle.',
      `import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.StateFlow

class SearchViewModel(private val handle: SavedStateHandle) : ViewModel() {
    val query: StateFlow<String> = handle.getStateFlow("query", "")

    fun setQuery(raw: String) {
        handle["query"] = raw.take(120)
    }
}`, 'Với handle mới, query.value là "". Sau setQuery("camera"), query.value là "camera". Với handle khởi tạo query="lens", ViewModel mới phát lens.',
      'Handle là nguồn của query. Khởi tạo ViewModel mới có thể đọc lại giá trị đã phục hồi. Kết quả tìm kiếm được truy vấn lại, không lưu cùng handle.', 'android'],
    ['Tách selection khỏi dữ liệu bền vững', 'Repository giữ tên thực thể. Dùng SavedStateHandle giữ ID trong ViewModel.',
      `import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel

interface FileNames {
    fun cachedTitle(id: String): String?
}

class SelectionModel(
    private val handle: SavedStateHandle,
    private val names: FileNames
) : ViewModel() {
    fun select(id: String) {
        require(id.isNotBlank())
        handle["selected"] = id
    }

    fun title(): String? =
        handle.get<String>("selected")?.let(names::cachedTitle)
}`, 'Handle chứa selected="F7" và fake repository ánh xạ F7 → Report thì title() trả Report; ID đã bị xóa khỏi nguồn trả null.',
      'cachedTitle trong ví dụ yêu cầu lookup rẻ/sync. Với I/O, expose state và load bằng coroutine ở biên thích hợp. Factory production phải cung cấp cả handle và dependency.', 'android'],
  ],
  applications: [
    ['Màn hình lọc danh sách', 'Lưu filter ID/query trong saved state; nội dung đưa từ repository.', 'Query có thể lỗi thời; validate ID và fallback rõ khi bản ghi bị xóa.'],
    ['Bản nháp người dùng muốn mở sau vài ngày', 'Lưu vào local persistence theo hành vi sản phẩm, dùng saved state để nhớ ID/dữ liệu tạm nhỏ.', 'Persistence cần schema/điều kiện xóa và chính sách quyền riêng tư. Saved state đơn giản cho trạng thái ngắn hạn.'],
  ],
  mistakes: [
    ['Nói ViewModel sống sau khi tiến trình bị kết thúc rồi được tạo lại.', 'Nhầm rotate với việc toàn bộ RAM mất.', 'Test hai tình huống riêng và khởi tạo model mới từ handle có dữ liệu.'],
    ['Giữ View trong ViewModel để cập nhật khi có kết quả.', 'View lifecycle ngắn hơn ViewModel.', 'Công bố state và collect ở UI lifecycle.'],
  ],
  practices: ['Định danh owner ViewModel trước khi chọn scope.', 'Phân loại mỗi field state theo thời gian cần tồn tại.', 'Test restored ID, thiếu ID và bản ghi bị xóa.'],
  summary: ['ViewModel giữ state qua config theo owner; process death tạo instance mới.', 'SavedStateHandle giữ input nhỏ để tái tạo. Persistence giữ dữ liệu người dùng.'],
  glossary: [['Config recreation', 'Tái tạo UI cùng process khi cấu hình đổi, ví dụ rotate.'], ['Restoration', 'Dựng lại trạng thái từ DTO nhỏ hoặc local source khi không còn đối tượng cũ.']],
  references: [['Android ViewModel overview', 'https://developer.android.com/topic/libraries/architecture/viewmodel'], ['Android Saved State module for ViewModel', 'https://developer.android.com/topic/libraries/architecture/viewmodel/viewmodel-savedstate']],
  exercises: [
    ['Phục hồi tab đang chọn', 'Trong unit test của module Android, tạo SavedStateHandle với tab=2, truyền vào TabsModel rồi chọn tab 1. Viết class theo lời giải và quan sát giá trị.',
      'import androidx.lifecycle.SavedStateHandle\nimport androidx.lifecycle.ViewModel\nimport kotlinx.coroutines.flow.StateFlow\n\nfun verifyTabs(): List<Int> {\n    val handle = SavedStateHandle(mapOf("tab" to 2))\n    val model = TabsModel(handle)\n    val before = model.tab.value\n    model.select(1)\n    return listOf(before, model.tab.value)\n}', '[2, 1]',
      'class TabsModel(private val handle: SavedStateHandle) : ViewModel() {\n    val tab: StateFlow<Int> = handle.getStateFlow("tab", 0)\n    fun select(index: Int) {\n        require(index in 0..2)\n        handle["tab"] = index\n    }\n}',
      'Tạo model mới với handle có state mô phỏng phép restore. Đây không phải test giết process thật.', ['Nếu key vắng, tab là 0.', 'Khôi phục 2 trước thao tác.', 'Chọn 1 cập nhật cả state flow và handle.'], 'android'],
    ['Phân tầng state cho màn hình ghi chú', 'Viết EditorModel lưu id nhỏ vào handle; tìm nội dung qua hàm đọc không blocking được inject. Khi không có id trả null.',
      'import androidx.lifecycle.SavedStateHandle\nimport androidx.lifecycle.ViewModel\n\nfun verifyEditor(): List<String?> {\n    val handle = SavedStateHandle(mapOf("noteId" to "n1"))\n    val model = EditorModel(handle) { if (it == "n1") "Draft" else null }\n    return listOf(model.content(), EditorModel(SavedStateHandle()) { null }.content())\n}', '[Draft, null]',
      'class EditorModel(private val handle: SavedStateHandle, private val find: (String) -> String?) : ViewModel() {\n    fun content(): String? = handle.get<String>("noteId")?.let(find)\n}',
      'Handle giữ ID chứ không giữ toàn bộ nội dung. Đưa dữ liệu bền vững vào repository thật khi triển khai.', ['ID restore đọc đúng.', 'No-ID không gọi nguồn đọc.', 'ID không tồn tại trả null.'], 'android'],
  ],
  interviews: [
    ['ViewModel còn sống khi hệ thống kết thúc tiến trình không?', 'Không. Có thể tạo instance mới và tái tạo từ saved state và persistence.'],
    ['Khi nào SavedStateHandle phù hợp hơn Room?', 'State UI nhỏ cần tái tạo, gắn với back stack. Room phù hợp dữ liệu bền vững có query và migration.'],
    ['Test ViewModel restore bằng cách nào?', 'Unit test khởi tạo instance mới với handle có key cũ; thêm test hệ thống để kiểm behavior thật của task/process.'],
  ],
  quiz: [
    choice('process', 'Sau khi hệ thống kết thúc tiến trình ứng dụng và tạo tiến trình mới, `ViewModel` cũ còn tồn tại không?', 'Mọi RAM của tiến trình cũ mất.', [['Không còn; tạo object mới', 'Tái tạo từ nguồn khác.'], ['Giữ nguyên instance như khi xoay màn hình', 'Nhầm hai phạm vi.']], [0], 'single', undefined, true),
    truth('handle-db', 'Nên dùng `SavedStateHandle` thay cơ sở dữ liệu để lưu ghi chú lâu dài.', false, 'Handle cho state nhỏ, gắn restoration.', 'Ghi chú cần storage bền vững.'),
    fill('scope', 'Phạm vi coroutine nào có sẵn trên `ViewModel` và bị hủy khi `ViewModel` được giải phóng?', 'viewModelScope', 'Scope được hủy khi ViewModel bị clear.'),
    choice('id', 'Bạn muốn khôi phục màn hình chi tiết từ dữ liệu đã lưu trong cơ sở dữ liệu. Nên giữ thông tin nào trong `SavedStateHandle`?', 'Giữ ID tối thiểu.', [['ID bản ghi', 'Tải lại nội dung từ repository.'], ['Bitmap và toàn bộ danh sách', 'Quá lớn cho mục tiêu.']], [0]),
    choice('owner', 'Trong những tình huống nào bạn không thể tiếp tục dùng `ViewModel` cũ của màn hình?', 'Ownership stop hoặc cả process kết thúc.', [['Destination bị pop khỏi back stack', 'Owner có thể bị giải phóng.'], ['Hệ thống kết thúc tiến trình', 'RAM mất.'], ['Mọi recomposition của Compose', 'Recomposition không đổi store tự động.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-rotate', 'Khi xoay màn hình, `Activity` được tạo lại nhưng `ViewModelStore` tương ứng vẫn được giữ. Điều gì xảy ra với `ViewModel`?', 'ViewModel có thể được giữ trong store qua config.', [['UI instance mới lấy lại ViewModel', 'State owner giữ qua recreation.'], ['Toàn bộ process chắc chắn chết', 'Không phải contract rotate.']], [0], 'single', undefined, true),
    truth('retry-force', '`SavedStateHandle` bảo đảm khôi phục dữ liệu sau mọi lần buộc dừng ứng dụng (force stop).', false, 'Task và saved state contract có giới hạn.', 'Dữ liệu dài hạn phải lưu bền.'),
    fill('retry-api', 'Kiểu nào trong AndroidX cho phép `ViewModel` đọc và ghi dữ liệu khôi phục theo cặp khóa và giá trị?', 'SavedStateHandle', 'Dùng cho state nhỏ để dựng lại UI.'),
    choice('retry-view', 'Một `ViewModel` có nên giữ trực tiếp tham chiếu tới View của màn hình không?', 'View sống ngắn hơn model.', [['Không, công bố state', 'UI collect theo lifecycle.'], ['Có, để sửa View từ background', 'Leak và vi phạm UI thread.']], [0]),
    choice('retry-missing', 'Ứng dụng khôi phục được ID, nhưng bạn tra cơ sở dữ liệu và thấy bản ghi đã bị xóa. Màn hình nên xử lý thế nào?', 'State phục hồi không bảo đảm data cũ còn nguyên.', [['Hiển thị chưa có hoặc đã xóa và thoát có kiểm soát', 'Contract phục hồi an toàn.'], ['Force unwrap record', 'Có thể crash khi state cũ.']], [0]),
  ],
  cards: [['lifetime', 'Rotate và process death khác nhau ở ViewModel?', 'Rotate có thể giữ store, death luôn mất instance.'], ['state-split', 'Dữ liệu nào nên đưa vào SavedStateHandle?', 'ID, query, tab nhỏ dùng tái tạo; dữ liệu nghiệp vụ lưu persistence.']],
})
