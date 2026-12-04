import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const composeDeep = kotlinLesson({
  id: 'android-compose-stability-snapshots', topic: 'compose-deep', title: 'Compose stability, snapshots, CompositionLocal và custom layout',
  level: 3, module: 'Android UI', prerequisites: ['android-compose-effects-navigation', 'android-testing-behavior'], minutes: 70,
  overview: 'Theo dõi composable nào đọc trạng thái và đo lại phần giao diện phải dựng. Hiểu khi nào nên dùng snapshot hoặc effect trước khi thêm @Stable.',
  assumptions: 'Ví dụ dùng Compose Runtime/UI/Foundation và Material 3 với compiler plugin Kotlin 2.x. Quy tắc skipping cụ thể phụ thuộc configuration compiler; đối chiếu tài liệu khi nâng phiên bản.',
  objectives: ['Giải thích stability, snapshot reads/writes và skipping.', 'Chọn CompositionLocal theo scope thay vì che dependency.', 'Đo/bố trí custom layout hợp constraints và xử lý effects.'],
  definitions: [
    ['Stability', 'Thuộc tính mà compiler/runtime dùng để đưa ra quyết định skipping dựa trên kiểu, equality và quan sát thay đổi.'],
    ['Snapshot', 'Cơ chế Compose đọc và ghi observable state nhất quán theo phạm vi, theo dõi nơi đọc bị invalidated.'],
    ['CompositionLocal', 'Giá trị cung cấp theo cây composition để descendants đọc mà không truyền qua mọi tham số.'],
  ],
  mechanism: [
    'Đọc state trong composition có thể gây recompose; đọc ở layout/draw có thể chỉ phải làm lại phase tương ứng. Đo bằng tooling trước khi đổi. @Stable/@Immutable cam kết hành vi, không biến MutableList thường thành observable. Một compiler có strong skipping có thể skip một số call khác cách dùng stability đời trước.',
    'Đối với collection mutable, snapshotStateListOf cho các thao tác list quan sát được; object mutable bên trong phần tử chưa tự observable. Giữ immutable UI models hoặc thay row state riêng. snapshotFlow chạy block đọc snapshot state và phát khi kết quả mới khác giá trị trước; block phải thuần vì có thể chạy lại.',
    'CompositionLocal hợp cho dữ liệu ambient như theme/density hoặc capability subtree có default hợp lý. Business dependency riêng screen nên được truyền explicit để preview/test độc lập. Providable local scope gần nhất thắng; hierarchy không nên trở thành service locator.',
    'Trong Layout measure lambda, đo child với constraints hợp lệ và đặt kích thước layout trong cận, rồi placeRelative để tôn trọng layout direction. Tránh đo child hai lần trong layout pass thường. Khi mục đích chỉ offset/padding, dùng modifier chuẩn trước khi tự viết Layout.',
    'DisposableEffect đi cùng cleanup, LaunchedEffect keys bao các giá trị mà thay đổi cần restart, và derivedStateOf chỉ nên dùng khi tần suất state đầu vào cao hơn kết quả hữu ích (ví dụ Boolean vượt ngưỡng). Không dùng effect để sửa state liên tục theo body.',
  ],
  examples: [
    ['CompositionLocal scope và override', 'Gọi ThemeLabel trong ứng dụng Compose; phần con đọc theme label của scope gần nhất.',
      `import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf

val LocalLabel = compositionLocalOf { "Default" }

@Composable
fun ThemeLabel() {
    CompositionLocalProvider(LocalLabel provides "Lab") {
        Text(LocalLabel.current)
    }
}`, 'Text bên trong provider là Lab. Một consumer ngoài provider đọc Default.',
      'Đây là dữ liệu ambient demo. Workflow nghiệp vụ có dependency riêng nên nhận qua tham số.', 'android'],
    ['Custom layout một child theo constraints', 'Ví dụ dùng Layout với đúng một child. Áp dụng placeRelative để hỗ trợ layout direction.',
      `import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.Layout

@Composable
fun OneSlot(modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    Layout(content = content, modifier = modifier) { measurables, constraints ->
        val child = measurables.single().measure(constraints)
        layout(child.width, child.height) { child.placeRelative(0, 0) }
    }
}`, 'Kích thước của OneSlot bằng child trong constraints cha. Gọi với hai children vi phạm contract một slot.',
      'Tách đo và đặt. Kiểm min/max constraints, RTL và font scale trước khi thêm chức năng khác.', 'android'],
  ],
  applications: [
    ['Danh sách mỗi frame đọc vị trí cuộn', 'Di chuyển state read gần phase cần nó hoặc dùng derived state nếu chỉ quan tâm vượt ngưỡng.', 'Thêm derivedStateOf có overhead. Đo chênh lệch recomp/layout trên fixture đại diện.'],
    ['Cài theme subtree hoặc cấu hình locale', 'Dùng CompositionLocal khi cùng ngữ cảnh có nhiều consumer.', 'Default và preview cần rõ, tránh giấu dependency nghiệp vụ.'],
  ],
  mistakes: [
    ['Dán @Immutable lên model chứa MutableList có writer ngoài.', 'Compiler nhận một lời hứa bị phá.', 'Dùng dữ liệu bất biến thật hoặc state có thông báo phù hợp.'],
    ['Đăng ký listener trong body composable.', 'Recomposition lặp setup, thiếu cleanup.', 'Dùng DisposableEffect với key owner và onDispose.'],
  ],
  practices: ['Đo skipping với build/compiler phù hợp, không đoán từ log.', 'Dùng semantics và layout direction chuẩn.', 'Kiểm bounds và chỉ đo mỗi measurable một lần trong Layout thường.'],
  summary: ['State read quyết định invalidation. Stability là contract chứ không phải phép đóng băng.', 'Local dùng cho môi trường subtree. Custom layout phải giữ constraints và đặt vị trí hợp RTL.'],
  glossary: [['Skipping', 'Tối ưu cho phép không chạy lại composable khi điều kiện inputs phù hợp.'], ['Derived state', 'State tính từ state khác với chính sách invalidation hữu ích khi output ít thay đổi hơn input.']],
  references: [['Android Compose stability', 'https://developer.android.com/develop/ui/compose/performance/stability'], ['Android Side-effects', 'https://developer.android.com/develop/ui/compose/side-effects'], ['Android Custom layouts', 'https://developer.android.com/develop/ui/compose/layouts/custom']],
  exercises: [
    ['Boolean ngưỡng cuộn', 'Viết Threshold đọc provider offset và trả Boolean > 100 qua derivedStateOf. Provider được cập nhật mà không capture cũ.',
      'import androidx.compose.runtime.*',
      'Offset 101 và 150 cùng true; 100 trả false. Khi Boolean không đổi, consumer chỉ phụ thuộc derived state không cần cập nhật vì giá trị số đổi.',
      '@Composable\nfun Threshold(offset: () -> Int): Boolean {\n    val latest by rememberUpdatedState(offset)\n    val past by remember { derivedStateOf { latest() > 100 } }\n    return past\n}',
      'Provider cần đọc observable state để derivedStateOf nhận thay đổi. Khi làm state holder, không dùng cho phép tính thay đổi cùng tần suất input.', ['Đúng cận 100/101.', 'Không capture provider cũ.', 'Giải thích điều kiện offset observable.'], 'android'],
    ['Local ghi đè theo subtree', 'Thêm composable PreviewScope cung cấp LocalMode "Test" cho content để sử dụng trong fixture.',
      'import androidx.compose.runtime.*\n\nval LocalMode = compositionLocalOf { "Default" }',
      'Con bên trong PreviewScope đọc Test; bên ngoài vẫn Default.',
      '@Composable\nfun PreviewScope(content: @Composable () -> Unit) {\n    CompositionLocalProvider(LocalMode provides "Test", content = content)\n}',
      'Provider giới hạn ảnh hưởng theo composition tree. Preview độc lập có thể gọi scope này.', ['Không thay global default.', 'Content thực thi trong provider.'], 'android'],
  ],
  interviews: [
    ['@Stable có làm mọi writer được Compose quan sát?', 'Không. Nó là semantic contract, cần observable state hoặc giá trị bất biến theo thiết kế.'],
    ['snapshotFlow có phải chạy block đúng một lần?', 'Không. Block có thể chạy lại khi snapshot reads đổi, nên giữ thuần và trả kết quả cần quan sát.'],
    ['CompositionLocal phù hợp dependency nào?', 'Dữ liệu ambient theo subtree. Dependency nghiệp vụ explicit dễ kiểm thử và dễ thấy hơn.'],
  ],
  quiz: [
    choice('promise', 'Một model được gắn `@Immutable` nhưng chứa danh sách mà nơi khác còn sửa được. Annotation này có tự biến danh sách thành bất biến không?', 'Annotation không đổi underlying state.', [['Không làm list bất biến', 'Lời hứa có thể sai.'], ['Tự copy mọi field', 'Compiler không thực hiện deep copy.']], [0], 'single', undefined, true),
    truth('local', 'Có thể cung cấp giá trị `CompositionLocal` khác riêng cho một nhánh trong cây composition.', true, 'Provider áp trong phạm vi con.', 'Provider gần nhất thắng.'),
    fill('snapshot', 'API Compose nào theo dõi giá trị đọc từ snapshot state và phát kết quả qua Flow? Nhập tên hàm.', ['snapshotFlow', 'snapshotFlow()'], 'Đưa snapshot change thành emission theo kết quả.'),
    choice('layout', 'Trong custom layout của Compose, sau khi đo các phần tử con, bước nào đặt kích thước layout và vị trí phần tử con?', 'Đặt bounds và placement.', [['layout rồi placeRelative nếu hỗ trợ RTL', 'Placement respect direction.'], ['Bỏ qua constraints cha', 'Có thể vi phạm hợp đồng đo.']], [0]),
    choice('effect', 'API nào cho phép đăng ký listener trong composition và hủy đăng ký khi không còn dùng?', 'Lifecycle setup/disposal.', [['DisposableEffect', 'Có onDispose.'], ['Body composable trần', 'Có thể recompose lặp.']], [0]),
  ],
  retry: [
    choice('retry-block', 'Trong khối `snapshotFlow`, nên làm gì để khối có thể được chạy lại an toàn?', 'Block có thể được chạy lại.', [['Đọc/tính kết quả thuần', 'Side effect ở collector hoặc owner.'], ['Ghi DB mỗi lần block lần đầu đọc', 'Không bảo đảm đúng một lần.']], [0], 'single', undefined, true),
    truth('retry-size', 'Trước khi viết `Layout` tùy chỉnh, nên kiểm tra xem các Modifier có sẵn đã đáp ứng yêu cầu bố cục chưa.', true, 'Modifier sẵn có giúp giảm lượng mã cần tự xử lý và dùng lại các quy tắc đo, bố trí hoặc thông tin hỗ trợ tiếp cận phù hợp.', 'Nên viết Layout tùy chỉnh khi Modifier sẵn có chưa đáp ứng hành vi cần thiết.'),
    fill('retry-derived', 'API Compose nào tạo một trạng thái được tính từ các trạng thái khác? Nhập tên hàm.', ['derivedStateOf', 'derivedStateOf()'], '`derivedStateOf()` hữu ích khi dữ liệu đầu vào thay đổi thường xuyên hơn giá trị mà giao diện cần.'),
    choice('retry-current', 'Bạn muốn thay một dependency riêng của màn hình trong test. Cách truyền nào giúp dễ nhìn thấy dependency và dễ thay nó?', 'Dependency explicit ở boundary.', [['Constructor/tham số', 'Fixture cung cấp fake.'], ['Local app-global giấu nguồn', 'Khó lần dependency.']], [0]),
    choice('retry-fields', 'Nếu phần tử trong `SnapshotStateList` là một đối tượng thông thường, danh sách có tự theo dõi mọi lần sửa thuộc tính bên trong phần tử không?', 'Snapshot list quan sát cấu trúc, không mọi field.', [['Không', 'Dùng item observable/replace snapshot.'], ['Có, mọi object được proxy', 'Không có bảo đảm đó.']], [0]),
  ],
  cards: [['snapshot', 'Snapshot state list bảo đảm thấy thay đổi gì?', 'Thao tác cấu trúc list; field mutable thường bên trong item cần observable riêng hoặc replace.'], ['local', 'CompositionLocal dùng khi nào?', 'Giá trị ambient theo subtree, tránh giấu capability nghiệp vụ riêng screen.']],
})
