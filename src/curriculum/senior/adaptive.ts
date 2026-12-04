import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const adaptive = kotlinLesson({
  id: 'android-adaptive-accessible-at-scale', topic: 'adaptive', title: 'Adaptive layouts và accessibility ở quy mô lớn',
  level: 4, module: 'Android UI', prerequisites: ['android-localization-accessibility', 'android-compose-stability-snapshots'], minutes: 65,
  overview: 'Giữ mục đang chọn và thao tác nhất quán khi cửa sổ đổi kích thước. Kiểm tra khả năng tiếp cận trên nhiều tính năng.',
  assumptions: 'Mẫu dùng dữ liệu thử lớp cửa sổ đơn giản và Compose layout primitives; khi có Material3 Adaptive, lấy windowSizeClass/display features theo thư viện đã chọn. Điểm ngắt demo không là chuẩn hệ thống bắt buộc.',
  objectives: ['Dùng window constraints thay giả định loại thiết bị.', 'Tách state selection khỏi một/two-pane presentation.', 'Chuẩn hóa semantics và ma trận kiểm thử accessibility.'],
  definitions: [
    ['Window size class', 'Phân loại cửa sổ hiện có cho quyết định layout. Giá trị có thể đổi khi resize, chia cửa sổ, xoay hoặc mở/gập thiết bị.'],
    ['List-detail', 'Cùng luồng list và detail; cửa sổ đủ rộng có thể hiện hai panes, hẹp chỉ hiện pane hiện hành.'],
    ['Design system accessibility', 'Contract dùng chung cho roles, labels, hit targets, focus, contrast và font scale. Feature thêm nội dung có ý nghĩa của miền.'],
  ],
  mechanism: [
    'Layout phụ thuộc không gian ứng dụng hiện tại và các insets/hinge thực tế. Điện thoại có thể có window rộng khi xoay, tablet vẫn hẹp khi chia màn hình. Hình thức có thể chuyển ngay khi window thay đổi; owner giữ selection và navigation state qua thay đổi đó.',
    'List-detail trên compact hiển thị detail nếu có selection, Back xóa selection để quay list. Expanded có thể hiện cả hai và giữ highlight. Định nghĩa Back/focus destination theo chế độ, test chuyển compact→expanded→compact không mất ID.',
    'Thiết kế component mặc định semantic role, trạng thái enabled/selected, label phù hợp, focus và vùng chạm có thể kiểm. Không chỉ tăng font mà giữ fixed height. Ở large-screen/keyboard, kiểm Tab/D-pad, restoration focus sau navigation và vùng bị hinge/cutout che.',
    'Mở rộng chất lượng bằng visual checks theo window/font/locale, semantics/UI assertions ở feature quan trọng và test tay với TalkBack, switch hoặc bàn phím. Automation bắt regression nhưng không đánh giá hết cách sử dụng.',
  ],
  examples: [
    ['State layout và selection độc lập', 'Mô hình thuần chọn pane, giữ cùng ID trong transitions.',
      `data class Selection(val id: String?)
fun presentation(wide: Boolean, state: Selection): String = when {
    wide -> "list+detail"
    state.id != null -> "detail"
    else -> "list"
}
fun main() {
    val selected = Selection("A7")
    println(presentation(false, selected))
    println(presentation(true, selected))
    println(selected.id)
}`, 'detail\nlist+detail\nA7', 'Window đổi presentation chứ không làm mất selection. Adaptation code không ghi lại state nghiệp vụ.'],
    ['Thay bố cục giữ cùng callback', 'Mẫu Compose nhận giá trị wide đã tính từ window owner. List và Detail slots cùng dùng one state owner.',
      `import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.runtime.Composable

@Composable
fun AdaptivePanels(wide: Boolean, selected: Boolean, list: @Composable () -> Unit, detail: @Composable () -> Unit) {
    if (wide) {
        Row { list(); detail() }
    } else {
        Column {
            if (selected) detail() else list()
        }
    }
}`, 'Pane compact chuyển list/detail theo selected; rộng hiển thị cả hai. Slot có thể được tái tạo, nên state quan trọng phải được hoist.',
      'Ví dụ cấu trúc đơn giản chưa xử lý hinge và layout weight. Chọn adaptive scaffolds và constraints thực cho app.', 'android'],
  ],
  applications: [
    ['Danh mục trên điện thoại, tablet và multi-window', 'Dùng window classes, giữ route IDs và chọn navigation pattern phù hợp.', 'Nhiều layouts cần QA cho Back, deep link, focus và resize.'],
    ['Thư viện UI cho nhiều team', 'Chuẩn hóa components semantically correct và các bài test shared.', 'Không thể đoán nội dung label nghiệp vụ. Feature owner cần kiểm bối cảnh dùng thật.'],
  ],
  mistakes: [
    ['Dựa vào tên thiết bị tablet rồi cố định two-pane.', 'Window có thể hẹp dù màn hình vật lý lớn.', 'Ra quyết định dựa size class, insets và display features.'],
    ['Selection chỉ lưu trong row của list.', 'Row bị recreate khi thay layout.', 'Hoist ID selection để survive thay đổi presentation.'],
  ],
  practices: ['Test window đổi động, hinge/cutout, font lớn, RTL và keyboard.', 'Dùng semantics trước assertions tọa độ khi có thể.', 'Rà touch targets, contrast và text alternatives theo component.'],
  summary: ['Adapt theo window, không theo loại thiết bị. State UI cần tách khỏi cách bố trí.', 'Accessibility ở quy mô lớn bắt đầu từ component contract và test các hành trình thật.'],
  glossary: [['Insets', 'Vùng do hệ thống, bàn phím hoặc cutout chiếm cần cân trong layout.'], ['Two-pane', 'Hai vùng nội dung đồng thời hiển thị trong cửa sổ đủ rộng.']],
  references: [['Android Get started with adaptive apps', 'https://developer.android.com/develop/ui/compose/layouts/adaptive/get-started-with-adaptive-apps'], ['Android Compose Semantics', 'https://developer.android.com/develop/ui/compose/accessibility/semantics']],
  exercises: [
    ['Back trong compact', 'Viết back trả null khi compact đang có selection; cửa sổ rộng giữ selection.',
      'fun main() {\n    println(back("D1", compact = true))\n    println(back("D1", compact = false))\n}', 'null\nD1',
      'fun back(selected: String?, compact: Boolean): String? = if (compact) null else selected',
      'Fixture chỉ xử lý Back trong list/detail, không thay hệ thống navigation. Nếu compact và null, owner tiếp tục xử lý Back lên cấp cha.', ['Compact bỏ ID.', 'Expanded giữ ID.']],
    ['Kiểm một case matrix thuần', 'Viết hasCoverage kiểm ma trận có compact keyboard, wide keyboard và compact TalkBack.',
      'fun main() {\n    println(hasCoverage(setOf("compact:keyboard", "wide:keyboard", "compact:talkback")))\n    println(hasCoverage(setOf("compact:touch")))\n}', 'true\nfalse',
      'fun hasCoverage(cases: Set<String>): Boolean =\n    cases.containsAll(setOf("compact:keyboard", "wide:keyboard", "compact:talkback"))',
      'Có tên ca trong fixture không chứng minh test pass. Dùng ma trận để lập kế hoạch test thực.', ['Máy đủ case trả true.', 'Thiếu biến thể trả false.']],
  ],
  interviews: [
    ['Tại sao xem window size thay device type?', 'Kích thước app đổi từ split screen, orientation, fold và layout constraints.'],
    ['Giữ selection ở đâu trong list-detail?', 'State holder của flow, không ở riêng composable có thể bị thay.'],
    ['Chỉ test server renderer đủ accessibility không?', 'Không. Cần semantics và tương tác trên input devices/screen reader cùng layout thực.'],
  ],
  quiz: [
    choice('adaptive', 'Máy tính bảng đang chia đôi màn hình. Nên dựa vào thông tin nào để quyết định hiển thị một hay hai vùng nội dung?', 'Cửa sổ hiện tại quyết định không gian.', [['Window size và display features', 'Phù hợp runtime.'], ['Tên tablet cố định', 'Không biết app window hiện hẹp.']], [0], 'single', undefined, true),
    truth('selection', 'Nên lưu ID của mục được chọn riêng với cách bố trí giao diện ở kích thước hẹp hay rộng.', true, 'Presentation đổi không mất state.', 'Owner giữ shared state.'),
    fill('geometry', 'Thuật ngữ tiếng Anh nào chỉ khoảng cách cần chừa để nội dung không bị thanh hệ thống hoặc phần khuyết màn hình che?', ['insets', 'window insets'], 'Insets cho biết phần không gian giao diện cần tính đến khi bố trí.', true),
    choice('focus', 'Người dùng mở vùng chi tiết bằng bàn phím, rồi bấm Quay lại. Cần kiểm tra điều gì về điểm focus?', 'Chuyển focus phải rõ và quay về nơi phù hợp.', [['Thứ tự focus và restoration khi Back', 'Chọn vùng thao tác đúng.'], ['Chỉ độ rộng window', 'Không kiểm khả năng thao tác.']], [0]),
    choice('matrix', 'Những điều kiện nào cần đưa vào kiểm thử khi giao diện phải thích nghi và hỗ trợ khả năng tiếp cận?', 'Test vừa layout vừa khả năng tương tác.', [['Font scale', 'Nội dung co giãn.'], ['RTL và keyboard/TalkBack', 'Input và hướng bố trí.'], ['Chỉ tên file layout', 'Không phản ánh behavior.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-layout', 'Người dùng đã chọn một mục ở cửa sổ hẹp rồi mở rộng cửa sổ. Màn hình nên giữ mục đang chọn như thế nào?', 'Giữ cùng ID và đổi presentation.', [['Mở list và detail với selection cũ', 'Không làm mất state.'], ['Reset selection mỗi resize', 'Thay đổi nghiệp vụ không cần.']], [0], 'single', undefined, true),
    truth('retry-font', 'Nên kiểm tra bố cục khi dùng cỡ chữ lớn và ngôn ngữ có bản dịch dài.', true, 'Có thể cắt nội dung nếu constraints cứng.', 'Kiểm wrapping và hierarchy.'),
    fill('retry-selection', 'Mẫu bố cục nào hiển thị danh sách và chi tiết trong một hoặc hai vùng tùy kích thước cửa sổ? Nhập tên tiếng Anh.', ['list-detail', 'list detail'], 'Mẫu list-detail hiển thị một hoặc hai vùng mà vẫn giữ mục đang chọn.', true),
    choice('retry-a11y', 'Cần kiểm tra những gì để biết một thành phần giao diện dùng được với bàn phím và trình đọc màn hình?', 'Quan sát semantics và thao tác thật.', [['Kiểm tra nhãn, vai trò, thứ tự focus và thao tác bằng bàn phím hoặc trình đọc màn hình', 'Kiểm hành vi usable.'], ['Chỉ kiểm tra ảnh chụp màu sắc trên máy tính', 'Thiếu input.']], [0]),
    choice('retry-hinge', 'Màn hình gập có bản lề che hoặc chia nội dung. Ngoài nhóm kích thước chiều rộng, cần xét thêm đặc điểm nào?', 'Xét display feature và bounds.', [['Hinge/insets hiện tại', 'Đặt panes quanh vùng chia cắt.'], ['Chỉ screen width cố định', 'Không biết vùng bị che.']], [0]),
  ],
  cards: [['adaptive', 'Window class khác device class ở đâu?', 'Window mô tả không gian app hiện tại và thay đổi động.'], ['test', 'Kiểm accessibility quy mô app gồm gì?', 'Component defaults và test hành trình với window/font/locale và trợ năng.']],
})
