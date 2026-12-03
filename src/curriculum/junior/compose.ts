import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const composeState = kotlinLesson({
  id: 'android-compose-layout-state', topic: 'compose', title: 'Compose layout, modifiers, state và recomposition',
  level: 2, module: 'Android UI', prerequisites: ['android-viewmodel-saved-state', 'android-udf-di'], minutes: 65,
  overview: 'Dựng giao diện từ trạng thái hiện tại. Chọn nơi giữ trạng thái và dự đoán kết quả khi đổi thứ tự các Modifier.',
  assumptions: 'Project Android dùng Compose compiler cùng Kotlin 2.x và Compose Material 3. Thêm các snippet vào app Empty Activity có Compose, rồi gọi Composable trong setContent.',
  objectives: ['Đọc constraints, size và placement trong Row/Column/Box.', 'Hoist state và chọn remember hoặc rememberSaveable.', 'Giải thích cách các lần đọc state kích hoạt recomposition.'],
  definitions: [
    ['Composable và recomposition', 'Composable mô tả UI. Khi state đã đọc thay đổi, Compose có thể chạy lại phạm vi đọc để cập nhật UI.'],
    ['Modifier chain', 'Chuỗi wrapper áp dụng theo thứ tự khai báo; thứ tự ảnh hưởng constraints, vẽ và vùng click.'],
    ['State hoisting', 'Đưa state và quyền cập nhật lên owner thích hợp, truyền giá trị và callback xuống child.'],
  ],
  mechanism: [
    'Composition xác định cây và mối quan hệ state. Layout đo theo constraints rồi bố trí. Draw vẽ. Khi đọc state, nơi đọc quyết định phạm vi cần chạy lại. Không hứa Composable chạy đúng một lần hay luôn chạy tuần tự theo thứ tự thấy trong source.',
    'Row xếp ngang, Column dọc, Box xếp chồng. Parent đưa constraints xuống child. Modifier.padding trước background tạo khoảng trống ngoài lớp màu, background trước padding tô cả padding. Caller Modifier thường được gắn đầu chain ở root để caller có quyền kiểm size/placement.',
    'remember giữ giá trị ở cùng vị trí composition trong quá trình recomposition; khi node rời composition thường mất. rememberSaveable dành cho giá trị có thể lưu hoặc Saver custom nhằm phục hồi UI qua owner saved state. Không lưu ảnh hay dữ liệu nghiệp vụ lớn ở đó.',
    'Hoist state đến owner thấp nhất dùng chung. TextField nhận value và onValueChange; child không giữ bản sao nguồn cạnh tranh. Dùng observable snapshot hoặc trạng thái bất biến mới thay vì mutate một MutableList thường rồi kỳ vọng Compose biết.',
  ],
  examples: [
    ['TextField hoisted, query survive rotate', 'Gọi SearchExample trong setContent. Dữ liệu query tạm nhỏ.',
      `import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Text
import androidx.compose.material3.TextField
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier

@Composable
fun SearchBox(query: String, onQuery: (String) -> Unit, modifier: Modifier = Modifier) {
    TextField(value = query, onValueChange = onQuery, modifier = modifier)
}

@Composable
fun SearchExample() {
    var query by rememberSaveable { mutableStateOf("") }
    Column {
        SearchBox(query, onQuery = { query = it })
        Text("Length: " + query.length)
    }
}`, 'Gõ abc làm text hiển thị Length: 3; xoay thiết bị và owner phục hồi saved state thì query vẫn là abc.',
      'SearchBox không sở hữu query. State nhỏ của screen nên có nguồn rõ. Với tìm kiếm dài/quan trọng có thể đưa query vào ViewModel/SavedStateHandle.', 'android'],
    ['Thứ tự background và padding', 'Gọi SpacingExample trong một surface có màu nền sáng.',
      `import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

@Composable
fun SpacingExample() {
    Column {
        Text("Outside", Modifier.padding(16.dp).background(Color.Yellow))
        Text("Inside", Modifier.background(Color.Yellow).padding(16.dp))
    }
}`, 'Dòng Outside có nền vàng bám vào vùng content sau padding ngoài. Dòng Inside có nền vàng bao cả khoảng padding.',
      'Modifier là chain có thứ tự, không phải tập thuộc tính ghi đè tùy ý. Padding làm đổi constraints và kích thước phần wrapper.', 'android'],
  ],
  applications: [
    ['Component dùng lại ở nhiều screen', 'Hoist value và callbacks; cho bên gọi truyền Modifier.', 'Stateless component dễ preview/test, owner cần làm wiring ở screen.'],
    ['State nhỏ chỉ dùng cho UI', 'remember hoặc rememberSaveable theo thời gian cần sống.', 'Saved state không bảo đảm durable; model nghiệp vụ nên ở repository.'],
  ],
  mistakes: [
    ['Gọi mạng trực tiếp trong body Composable.', 'Body có thể chạy lại hoặc bị bỏ qua.', 'Chuyển sang owner/effect lifecycle với keys và cancel phù hợp.'],
    ['Sửa MutableList thường mà không thấy hàng thay đổi.', 'Compose không theo dõi mọi mutation tùy ý.', 'Phát list bản chụp mới hoặc dùng snapshot-aware state theo cam kết của API.'],
  ],
  practices: ['Component nhận Modifier tại phần root thích hợp.', 'Đặt label cho control thay vì chỉ dùng màu.', 'Test trạng thái màn hình nhỏ, font lớn, rotate và keyboard.'],
  summary: ['Compose đọc state và có thể recompose; body giữ tính mô tả.', 'Modifier có thứ tự và constraints đi từ parent.', 'Hoist state theo owner và chọn lifetime nhỏ nhất đủ dùng.'],
  glossary: [['Constraint', 'Cận kích thước parent cấp cho child trong layout.'], ['Saver', 'Chuyển state sang dạng saveable và khôi phục lại.']],
  references: [['Android State and Compose', 'https://developer.android.com/develop/ui/compose/state'], ['Android Compose modifiers', 'https://developer.android.com/develop/ui/compose/modifiers']],
  exercises: [
    ['Bộ đếm hoisted', 'Trong app Compose, hoàn thiện CounterRow và owner có rememberSaveable. UI hiện số đếm và nút tăng.',
      'import androidx.compose.foundation.layout.Row\nimport androidx.compose.material3.Button\nimport androidx.compose.material3.Text\nimport androidx.compose.runtime.*\nimport androidx.compose.runtime.saveable.rememberSaveable\n\n@Composable\nfun CounterDemo() {\n    var count by rememberSaveable { mutableStateOf(0) }\n    CounterRow(count) { count++ }\n}',
      'Nút tăng từ 0 lên 1; rotate sau khi tăng thấy 1 nếu state được restore.',
      '@Composable\nfun CounterRow(value: Int, onIncrease: () -> Unit) {\n    Row {\n        Text(value.toString())\n        Button(onClick = onIncrease) { Text("Increase") }\n    }\n}',
      'CounterRow chỉ nhận dữ liệu và gửi ý định tăng. Owner định nghĩa lifetime.', ['Component con không giữ count thứ hai.', 'Click sử dụng callback.', 'Kiểm rotate hoặc activity recreation.'], 'android'],
    ['Card màu có padding bên trong', 'Viết InfoRow lấy Modifier từ caller, tô nền rồi thêm padding 12dp trước khi hiện Text.',
      'import androidx.compose.foundation.background\nimport androidx.compose.foundation.layout.padding\nimport androidx.compose.material3.Text\nimport androidx.compose.runtime.Composable\nimport androidx.compose.ui.Modifier\nimport androidx.compose.ui.graphics.Color\nimport androidx.compose.ui.unit.dp',
      'Nền vàng bao gồm khoảng 12dp quanh nội dung; caller có thể truyền modifier.',
      '@Composable\nfun InfoRow(value: String, modifier: Modifier = Modifier) {\n    Text(value, modifier.background(Color.Yellow).padding(12.dp))\n}',
      'Tôn trọng chain caller rồi áp lớp màu phía ngoài padding.', ['Truyền caller Modifier xuống root.', 'Background bao padding.'], 'android'],
  ],
  interviews: [
    ['remember và rememberSaveable khác nhau thế nào?', 'remember giữ qua recomposition tại vị trí đó. rememberSaveable còn dùng cơ chế saved state phù hợp để phục hồi giá trị đủ điều kiện.'],
    ['Hook state hoist value/callback giúp gì?', 'Tránh hai nguồn ghi và làm composable con dễ kiểm qua input/event.'],
    ['Vì sao Modifier order quan trọng?', 'Mỗi phần tử bao quanh công việc layout/draw/input; đặt padding ngoài background cho vùng màu khác.'],
  ],
  quiz: [
    choice('hoist', 'Khi đưa trạng thái của `TextField` lên composable cha (state hoisting), `TextField` nhận những dữ liệu hoặc callback nào?', 'Khi đưa trạng thái lên trên, bên giữ trạng thái truyền giá trị xuống và nhận sự kiện thay đổi từ TextField.', [['Giá trị `value` và callback `onValueChange`', 'TextField hiển thị giá trị hiện tại và báo khi người dùng chỉnh sửa.'], ['Một bản sao trạng thái riêng bên trong TextField', 'Hai nơi giữ cùng một giá trị có thể cập nhật lệch nhau.']], [0], 'single', undefined, true),
    truth('rotate', '`remember` tự giữ dữ liệu qua việc xoay màn hình làm Android tạo lại `Activity`.', false, 'remember chỉ giữ trong cùng composition phù hợp.', 'Dùng state owner/saved state.'),
    fill('saveable', 'API Compose nào lưu giá trị nhỏ vào saved state để có thể khôi phục khi giao diện được tạo lại? Nhập tên hàm.', ['rememberSaveable', 'rememberSaveable()'], '`rememberSaveable()` dùng cơ chế saved state cho giá trị lưu được hoặc có `Saver` phù hợp.'),
    choice('padding', 'Bạn muốn màu nền phủ cả phần đệm bên trong. Theo thứ tự viết modifier, cần gọi `background` và `padding` như thế nào?', 'Background bao phần padding khi đi trước.', [['background rồi padding', 'Vùng màu bao khoảng trống trong.'], ['padding rồi background', 'Padding ở ngoài nền.']], [0]),
    choice('snapshot', 'Những cách nào giúp Compose nhận ra danh sách đã thay đổi để cập nhật giao diện?', 'Compose cần nhận được thay đổi qua một trạng thái mà nó có thể theo dõi.', [['Đưa một danh sách mới vào state', 'Việc thay đổi giá trị state cho phép Compose phản ứng.'], ['Dùng kiểu danh sách state của Compose khi cần sửa tại chỗ', 'Ví dụ `mutableStateListOf()` cho phép theo dõi thao tác với danh sách.'], ['Sửa một danh sách thông thường tại chỗ rồi chờ giao diện tự cập nhật', 'Khi không ghi vào trạng thái quan sát được, Compose có thể không biết dữ liệu đã thay đổi.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-body', 'Phần thân composable nên làm công việc gì khi chạy lại trong quá trình recomposition?', 'Body mô tả UI, có thể chạy lại.', [['Tính UI từ state', 'Không gây mutation ngoại vi vô ý.'], ['Gửi request mỗi lần body bắt đầu', 'Dễ lặp do recomposition.']], [0], 'single', undefined, true),
    truth('retry-parent', 'Giới hạn kích thước do composable cha truyền xuống ảnh hưởng kích thước mà composable con có thể chọn.', true, 'Đo layout theo cận được truyền.', 'Modifier không hoàn toàn bỏ qua constraints.'),
    fill('retry-column', 'Composable nào xếp các phần tử con theo chiều dọc?', 'Column', 'Row xếp ngang, Box xếp chồng.'),
    choice('retry-owner', 'Chỉ một nhóm composable cùng dùng một trạng thái. Nên giữ trạng thái ở vị trí nào trong cây giao diện?', 'Owner hẹp nhất đủ cho tất cả consumer và policy.', [['Composable chung thấp nhất đủ để các bên liên quan đọc và cập nhật state', 'Giữ scope hẹp.'], ['Singleton của cả ứng dụng', 'Nâng lifetime không cần thiết.']], [0]),
    choice('retry-config', 'Ảnh dung lượng lớn cần giữ sau khi đóng và mở lại ứng dụng. Nên lưu ảnh ở đâu và giữ gì trong trạng thái giao diện?', 'Dữ liệu bền vững giữ ở storage phù hợp.', [['File/repository và giữ ID khi cần', 'Giảm dữ liệu saved state.'], ['rememberSaveable giữ toàn bộ bitmap lớn', 'Không hợp kích thước/lifetime.']], [0]),
  ],
  cards: [['saveable', 'rememberSaveable dùng cho dữ liệu nào?', 'State UI nhỏ có khả năng save/restore, không phải dữ liệu bền vững.'], ['modifier', 'Đổi vị trí padding và background có ảnh hưởng gì?', 'Đổi khu vực được tô màu và cách wrapper xử lý constraints.']],
})
