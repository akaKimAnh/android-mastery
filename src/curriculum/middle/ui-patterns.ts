import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const uiPatterns = kotlinLesson({
  id: 'android-mvc-mvp-mvvm-mvi', topic: 'ui-patterns', title: 'MVC, MVP, MVVM và MVI: so sánh theo luồng thay đổi',
  level: 3, module: 'Kiến trúc và kiểm thử', prerequisites: ['android-udf-di', 'android-clean-boundaries'], minutes: 55,
  overview: 'So sánh ai nhận event, ai giữ state, ai cập nhật view và nơi có thể kiểm thử.',
  objectives: ['Mô tả bốn cách tổ chức UI theo contract thực tế.', 'Chọn pattern theo ứng dụng legacy hoặc state phức tạp.', 'Tránh phụ thuộc tên pattern thay vì kiểm bằng flow.'],
  definitions: [
    ['MVC', 'Controller xử lý input và phối hợp model/view. Với Android Views, Activity/Fragment thường dễ ôm cả controller lẫn view nếu không tách.'],
    ['MVP', 'Presenter xử lý input và thường ra lệnh lên view interface; view lifecycle cần attach/detach hoặc owner tương ứng.'],
    ['MVVM', 'ViewModel công bố observable state cho View. View gửi event thay vì được ViewModel giữ trực tiếp.'],
    ['MVI', 'Tên dùng cho các biến thể input → thay đổi model/state → render. Thường có intent/action, reducer và effect handler với luồng một chiều rõ.'],
  ],
  mechanism: [
    'Xem hành trình lỗi thực tế: click Refresh → loading → kết quả hoặc lỗi → rotate → retry. MVC có thể đi qua Controller trực tiếp. MVP phát lệnh view.showLoading/showError. MVVM công bố state để view mới đọc. MVI thể hiện thay đổi qua reducer/action, effect xử lý I/O. Nhiều triển khai MVVM cũng có UDF; tên không quyết định behavior.',
    'Imperative view contract trong MVP dễ fake và phù hợp lúc di chuyển legacy. Presenter cần biết khi view tháo và cách replay trạng thái, nếu không có thể gọi view cũ. Snapshot ở MVVM giảm coupling tới view, nhưng cần thiết kế event, lifecycle và trạng thái một lần.',
    'Reducer của MVI phù hợp khi có nhiều chuyển trạng thái xác định và cần test trình tự. I/O không nằm trong reducer thuần. Một màn hình rất nhỏ có thể không cần event/effect framework; giữ model đơn giản và điều chỉnh theo độ phức tạp thật.',
    'Dữ liệu dài hạn phải có owner riêng bất kể chọn pattern. Thiết kế cách state khôi phục, hủy tác vụ và error handling trước khi đổi tên lớp hoặc scaffold.',
  ],
  examples: [
    ['Presenter lập lệnh cho view', 'View fake in các lệnh nhận được.',
      `interface BoardView {
    fun showTitle(value: String)
    fun showEmpty()
}
class Presenter(private val view: BoardView) {
    fun render(title: String?) {
        if (title == null) view.showEmpty() else view.showTitle(title)
    }
}
fun main() {
    val view = object : BoardView {
        override fun showTitle(value: String) = println(value)
        override fun showEmpty() = println("Empty")
    }
    Presenter(view).render("Teams")
    Presenter(view).render(null)
}`, 'Teams\nEmpty', 'Presenter phụ thuộc view interface. Nếu async, phải đảm bảo không gửi lệnh vào view đã detach.'],
    ['Snapshot state qua reducer', 'Cùng state đầu, event hợp lệ tạo state mới.',
      `data class Screen(val loading: Boolean, val title: String?)
sealed interface Event {
    data object Refresh : Event
    data class Loaded(val title: String) : Event
}
fun update(state: Screen, event: Event): Screen = when (event) {
    Event.Refresh -> state.copy(loading = true)
    is Event.Loaded -> Screen(false, event.title)
}
fun main() {
    val a = update(Screen(false, null), Event.Refresh)
    val b = update(a, Event.Loaded("Teams"))
    println(a.loading)
    println(b.title)
}`, 'true\nTeams', 'Reducer không gọi mạng. Owner chạy tác vụ và đưa kết quả Loaded vào luồng state.'],
  ],
  applications: [
    ['Legacy Activity phình to', 'Tách presenter/reducer nhỏ quanh flow có rủi ro trước, giữ UI đang chạy và test behavior.', 'Migrate từng phần giảm rủi ro phát hành nhưng cần quy tắc hai đường data không cạnh tranh.'],
    ['Workflow nhiều phiên xử lý và retry', 'Dùng UDF/reducer tường minh nếu cần reproducible transitions.', 'Thêm event/effect types; nhiều state đơn giản có thể dùng ViewModel trực tiếp.'],
  ],
  mistakes: [
    ['Đổi Activity thành Controller mà giữ mọi task và DB trong cùng class.', 'Tên đổi nhưng quyền sở hữu/trách nhiệm chưa đổi.', 'Tách lifecycle, rendering và data contract có thể test.'],
    ['MVI reducer gọi I/O.', 'Cùng input không còn bảo đảm output xác định.', 'Effect handler thực hiện I/O rồi trả action kết quả.'],
  ],
  practices: ['Chọn mô hình dựa vào ca test và độ phức tạp.', 'Khai rõ owner của transient và durable state.', 'Kiểm rotate, back stack, retry và out-of-order results.'],
  summary: ['So pattern bằng luồng render và quyền ghi.', 'MVI và MVVM có thể cùng dùng UDF; behavior quan trọng hơn tên.'],
  glossary: [['Reducer', 'Hàm nhận old state và action, trả next state.'], ['Intent UI', 'Ý định tương tác của người dùng trong luồng MVI, khác Android Intent component.']],
  references: [['Android UI layer', 'https://developer.android.com/topic/architecture/ui-layer'], ['Android Architecture recommendations', 'https://developer.android.com/topic/architecture/recommendations']],
  exercises: [
    ['Presenter với view ghi nhận', 'Viết Presenter gửi empty khi items rỗng và gửi count khi có dữ liệu.',
      'interface View { fun empty(); fun count(value: Int) }\n\nfun main() {\n    val view = object : View {\n        override fun empty() = println("Empty")\n        override fun count(value: Int) = println(value)\n    }\n    Presenter(view).show(emptyList())\n    Presenter(view).show(listOf("A", "B"))\n}', 'Empty\n2',
      'class Presenter(private val view: View) {\n    fun show(items: List<String>) {\n        if (items.isEmpty()) view.empty() else view.count(items.size)\n    }\n}',
      'View interface giúp test command thay vì Android View trực tiếp.', ['Chỉ một command mỗi lần.', 'Empty có đường riêng.']],
    ['Reducer cho bộ lọc', 'Viết update trả state có selected mới. Không thay biến old hoặc bắt đầu I/O.',
      'data class Filter(val selected: String)\n\nfun main() {\n    val old = Filter("all")\n    val next = update(old, "local")\n    println(old.selected)\n    println(next.selected)\n}', 'all\nlocal',
      'fun update(old: Filter, value: String): Filter = old.copy(selected = value)',
      'Reducer deterministic. Owner quyết định load lại data khi filter đổi.', ['Old không bị mutate.', 'Next phản ánh action.']],
  ],
  interviews: [
    ['MVP với MVVM khác ở view reference?', 'MVP presenter thường gọi view interface. MVVM ViewModel công bố state, không giữ View owner.'],
    ['MVI có luôn tốt hơn MVC?', 'Chọn theo độ phức tạp. Reducer/event thêm cấu trúc hữu ích cho flow nhiều chuyển trạng thái nhưng có chi phí.'],
    ['Side effect nằm đâu trong reducer pattern?', 'Ở handler/owner bên ngoài reducer; kết quả quay lại dưới action.'],
  ],
  quiz: [
    choice('mvp', 'Pattern nào thường dùng Presenter gọi một view interface?', 'Presenter phối hợp imperatively.', [['MVP', 'View dependency theo contract.'], ['MVVM với snapshot state thuần', 'ViewModel không cần gọi view.']], [0], 'single', undefined, true),
    truth('mvi', 'Reducer thuần nên gọi trực tiếp network để trả UI.', false, 'I/O nằm ngoài reducer.', 'Duy trì tính xác định từ input và state.'),
    fill('state', 'Điền tên hàm nhận old state và action rồi sinh next state trong MVI.', 'reducer', 'Reducer xác định transition.'),
    choice('rotate', 'ViewModel không giữ View giúp gì sau rotate?', 'View mới đọc state mà không cần instance cũ.', [['Giảm coupling lifecycle view', 'Render từ snapshot.'], ['Tự lưu database dài hạn', 'Cần persistence riêng.']], [0]),
    choice('pattern-name', 'Cách so sánh UI pattern nào đáng tin?', 'Xem flow và contract chạy thật.', [['Ai nhận input và ai ghi state', 'Chỉ ra sự khác nhau.'], ['Chỉ theo hậu tố tên class', 'Không chứng minh behavior.']], [0]),
  ],
  retry: [
    choice('retry-work', 'Flow có nhiều transition và muốn kiểm deterministic. Chọn gì?', 'Tách reducer và effect.', [['Reducer thuần và side effect handler', 'Test được trình tự.'], ['I/O và view mutation cùng một callback', 'Thay state khó kiểm.']], [0], 'single', undefined, true),
    truth('retry-overlap', 'MVVM có thể dùng luồng UDF và reducer.', true, 'Tên pattern có thể chồng về cơ chế.', 'Xem trách nhiệm cụ thể.'),
    fill('retry-controller', 'Điền acronym của Model–View–Controller.', 'MVC', 'Controller phối hợp input, model và view theo biến thể.'),
    choice('retry-detach', 'Presenter giữ view interface trong async load, lưu ý gì?', 'Phải theo lifecycle và attach/detach rõ.', [['Không cập nhật view đã tháo', 'Tránh lỗi/lifetime leak.'], ['Giữ view mãi để luôn cập nhật', 'Scope sai.']], [0]),
    choice('retry-choose', 'Feature nhỏ một nút và state đơn giản, cần framework MVI đầy đủ không?', 'Mô hình đủ dùng theo độ phức tạp.', [['Không bắt buộc', 'ViewModel/state đơn giản có thể đủ.'], ['Luôn cần dù không có transition', 'Tăng code không cần thiết.']], [0]),
  ],
  cards: [['patterns', 'So MVP và MVVM bằng ranh giới nào?', 'Presenter phát command tới view interface; ViewModel công bố trạng thái cho view.'], ['reducer', 'Reducer làm gì với network?', 'Không gọi I/O; owner chạy effect và gửi action kết quả.']],
})
