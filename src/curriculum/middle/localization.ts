import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const localization = kotlinLesson({
  id: 'android-localization-accessibility', topic: 'inclusive', title: 'Localization, plurals và accessibility',
  level: 3, module: 'Android UI', prerequisites: ['android-views-recyclerview', 'android-compose-effects-navigation'], minutes: 60,
  overview: 'Giữ nội dung và cách thao tác dễ hiểu khi người dùng đổi ngôn ngữ, hướng chữ, cỡ chữ hoặc dùng công cụ hỗ trợ.',
  assumptions: 'Đoạn resource dùng Android Resources/Compose Material 3. Ví dụ định dạng dùng Kotlin/JVM; output số kiểm với JDK và Locale được chỉ định.',
  objectives: ['Dùng string/plural resources và format theo locale.', 'Hỗ trợ RTL và phóng chữ.', 'Dùng nhãn, semantic role, focus và kiểm TalkBack.'],
  definitions: [
    ['Localization', 'Chuẩn bị và cung cấp nội dung, định dạng ngày/số, layout direction phù hợp với locale.'],
    ['Plural category', 'Nhóm số lượng phụ thuộc ngữ pháp locale như one/other/few/many, không suy từ một ngôn ngữ.'],
    ['Accessibility semantics', 'Thông tin để người dùng bằng screen reader, switch access hoặc bàn phím hiểu trạng thái, tên, vai trò và hành động.'],
  ],
  mechanism: [
    'Để toàn câu trong resources, dùng positional format khi cần đảo tham số, và không nối chuỗi vụn theo thứ tự tiếng Anh. Locale quyết định cách phân nhóm số, dấu thập phân và thời gian. Data layer giữ representation không phụ thuộc bản dịch.',
    'Với plurals, quantity chọn category theo locale và formatArgs truyền giá trị để hiển thị. Trường hợp số 0 đặc biệt về nghiệp vụ có thể dùng empty state riêng; category zero không được giả định chọn cho 0 ở mọi locale.',
    'Dùng start/end thay left/right khi hướng bố trí có thể đổi; biểu tượng có ý nghĩa chiều cần mirror có chọn lọc. Dùng sp cho text và layout co giãn thay chiều cao cứng khiến chữ lớn bị cắt.',
    'Chọn control chuẩn để có semantics mặc định. Icon action có nhãn rõ, icon trang trí đặt contentDescription=null nếu ý nghĩa đã truyền ở nơi khác. Không dựa màu đơn độc. Kiểm cỡ chữ lớn, nút chạm, focus order và các thao tác bằng TalkBack/keyboard.',
  ],
  examples: [
    ['Định dạng số theo locale', 'Một quantity nghiệp vụ nguyên; cùng giá trị biểu diễn khác separators.',
      `import java.text.NumberFormat
import java.util.Locale

fun main() {
    println(NumberFormat.getIntegerInstance(Locale.US).format(1234))
    println(NumberFormat.getIntegerInstance(Locale.GERMANY).format(1234))
}`, '1,234\n1.234',
      'Chỉ format lúc render. Không parse dữ liệu wire từ định dạng UI này.'],
    ['Plural Android có quantity lẫn format argument', 'Trong namespace viet.mastery.i18n, thêm plurals inbox_count ở res/values/plurals.xml với one là "%1$d message" và other là "%1$d messages". Đặt locale tiếng Anh khi so kết quả.',
      `package viet.mastery.i18n

import android.content.Context

fun inboxLabel(context: Context, count: Int): String =
    context.resources.getQuantityString(R.plurals.inbox_count, count, count)`, 'count=1 hiện 1 message. count=4 hiện 4 messages.',
      'count đầu để chọn category, count thứ hai thay format. Bản dịch khác phải theo category và câu đầy đủ của ngôn ngữ đó.', 'android'],
    ['Tên và hành động không dựa hình icon', 'Render DismissNotice trong Compose; nhãn thật lấy từ resources trong ứng dụng.',
      `import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun DismissNotice(onDismiss: () -> Unit) {
    Button(onClick = onDismiss) { Text("Dismiss notice") }
}`, 'Người dùng đọc được Dismiss notice và kích hoạt bằng chạm hoặc focus. Không cần mô tả icon trùng với nhãn text.',
      'Component chuẩn mang role/hành động. Với icon-only action cần label riêng phù hợp.', 'android'],
  ],
  applications: [
    ['Màn hình có nhiều số lượng và đơn vị', 'Dùng plurals hoặc formatter locale, giữ dữ liệu domain dùng kiểu số.', 'Testing cần vài locale đại diện, kể cả nhóm plural nhiều hơn hai.'],
    ['Công cụ có custom điều khiển màu sắc', 'Thêm text/semantics state, hỗ trợ thao tác bàn phím và vùng chạm.', 'Kiểm thử với custom rendering cần xác minh semantics tree cùng behavior.'],
  ],
  mistakes: [
    ['n == 1 ? singular : plural cho mọi locale.', 'Các ngôn ngữ có quy tắc plural khác.', 'Dùng plurals resource với quantity.'],
    ['Đặt box height cứng khiến dịch dài và font lớn bị cắt.', 'Layout không cho text wrap hoặc tăng chiều cao.', 'Test font scale lớn, strings mở rộng và thiết kế constraints mềm.'],
  ],
  practices: ['Bắt UI strings từ resources thay ghép câu.', 'Kiểm RTL với start/end và localised layout.', 'Kiểm semantics rõ cho trạng thái lỗi và focus path.'],
  summary: ['Localize cả câu và định dạng ở UI boundary.', 'Accessibility cần thông tin tương đương, không phụ thuộc màu/hình đơn độc.'],
  glossary: [['RTL', 'Hướng đọc từ phải sang trái.'], ['Pseudolocalization', 'Locale giả để thử string kéo dài hoặc layout RTL trước khi dịch đầy đủ.']],
  references: [['Android String resources', 'https://developer.android.com/guide/topics/resources/string-resource'], ['Android Compose Semantics', 'https://developer.android.com/develop/ui/compose/accessibility/semantics']],
  exercises: [
    ['Định dạng số theo locale đầu vào', 'Viết formatCount nhận Locale rõ. Kiểm 2500 ở US và Germany.',
      'import java.util.Locale\nimport java.text.NumberFormat\n\nfun main() {\n    println(formatCount(2500, Locale.US))\n    println(formatCount(2500, Locale.GERMANY))\n}', '2,500\n2.500',
      'fun formatCount(count: Int, locale: Locale): String = NumberFormat.getIntegerInstance(locale).format(count)',
      'Không lấy default locale ẩn trong test. Domain tiếp tục giữ Int.', ['Locale ảnh hưởng đúng dấu phân nhóm.', 'Input 0 hoạt động.']],
    ['Đặt label cho tác vụ lưu', 'Trong ứng dụng Compose, viết SaveAction nhận nhãn localized, enabled và onSave. Dùng Button chuẩn.',
      'import androidx.compose.material3.Button\nimport androidx.compose.material3.Text\nimport androidx.compose.runtime.Composable',
      'Khi enabled, người dùng focus và kích hoạt được nút có nhãn truyền vào. Khi disabled, thao tác không gọi onSave.',
      '@Composable\nfun SaveAction(label: String, enabled: Boolean, onSave: () -> Unit) {\n    Button(onClick = onSave, enabled = enabled) { Text(label) }\n}',
      'Role và disabled semantics từ Button. Label đến từ resources ở nơi gọi.', ['Có tên action rõ.', 'Không chỉ đổi màu để thể hiện disabled.', 'Kiểm focus và screen reader.'], 'android'],
  ],
  interviews: [
    ['Vì sao getQuantityString thường truyền hai lần count?', 'Một count chọn category, một count dùng format placeholder.'],
    ['start và end giúp gì trong RTL?', 'Đảo theo layout direction thay vì cố định trái/phải cho mọi locale.'],
    ['Khi nào icon không cần contentDescription?', 'Icon trang trí hoặc ý nghĩa đã được nói đầy đủ bởi label cùng control.'],
  ],
  quiz: [
    choice('plural', 'Dùng `n == 1` để chọn dạng số ít và số nhiều cho mọi ngôn ngữ có chính xác không?', 'Plural category khác theo ngôn ngữ.', [['Không, dùng plurals resources', 'Android chọn theo locale.'], ['Có, mọi ngôn ngữ có hai nhóm giống English', 'Không đúng ngữ pháp đa ngôn ngữ.']], [0], 'single', undefined, true),
    truth('color', 'Chỉ thay đổi màu là đủ để mọi người dùng biết giao diện đang báo lỗi.', false, 'Cần thông tin tương đương dạng text/semantics.', 'Màu không truyền đủ ý nghĩa.'),
    fill('resource', 'Trong tài nguyên Android, phần tử XML nào bao các dạng câu khi số lượng thay đổi theo ngôn ngữ?', 'plurals', 'Các item dùng quantity theo category.'),
    choice('rtl', 'Nên dùng cặp hướng nào để vị trí đầu và cuối tự thích nghi khi đổi sang ngôn ngữ viết từ phải sang trái (RTL)?', 'start/end phản ánh chiều đọc.', [['start/end', 'Layout tự đảo phù hợp.'], ['left/right cố định', 'Có thể ngược mục đích.']], [0]),
    choice('format', 'Ứng dụng nhận một số qua API và hiển thị theo ngôn ngữ của người dùng. Nên xử lý số đó như thế nào?', 'Format ở UI; dữ liệu giữ representation ổn định.', [['Giữ raw number và format theo locale khi render', 'Không trộn storage với presentation.'], ['Lưu dấu phân nhóm locale dùng chung cho API', 'Có thể parse sai.']], [0]),
  ],
  retry: [
    choice('retry-access', 'Nút tìm kiếm chỉ có biểu tượng kính lúp. Cần thêm gì để người dùng trình đọc màn hình biết nút làm gì?', 'Icon action cần nhãn.', [['Tên action tìm kiếm cho screen reader', 'Vai trò và ý nghĩa rõ.'], ['Không mô tả vì ai cũng thấy hình', 'Không phục vụ người dùng không thấy icon.']], [0], 'single', undefined, true),
    truth('retry-font', 'Một ô có chiều cao cố định có thể cắt mất nội dung khi người dùng tăng cỡ chữ.', true, 'Layout cần cho text wrap/tăng size.', 'Test font scale thực.'),
    fill('retry-quantity', 'Phương thức nào của `Resources` lấy chuỗi từ tài nguyên số lượng (plurals)? Nhập tên phương thức.', ['getQuantityString', 'getQuantityString()'], 'Quantity điều khiển category.'),
    choice('retry-sentence', 'Vì sao ghép từng mảnh `"You have" + số lượng + "files"` làm câu khó dịch tự nhiên?', 'Thứ tự và ngữ pháp dịch khác nhau.', [['Khó dịch trọn câu đúng locale', 'Dùng resource câu đầy đủ.'], ['Không có nếu dùng +', 'Toán tử không giải quyết ngữ pháp.']], [0]),
    choice('retry-test', 'Bạn muốn kiểm tra giao diện với chữ dài và ngôn ngữ viết từ phải sang trái. Cách kiểm thử nào phù hợp?', 'Dùng dữ liệu thử locale phù hợp và tương tác thật.', [['Pseudolocale, font lớn, focus/TalkBack', 'Kiểm nội dung và khả năng dùng.'], ['Chỉ snapshot English mặc định', 'Không bao phủ biến thể.']], [0]),
  ],
  cards: [['plural', 'Quantity và formatArguments trong plurals khác gì?', 'Một chọn category locale, một điền giá trị hiển thị.'], ['semantics', 'Không dựa vào màu/hình đơn độc vì sao?', 'Cần nhãn/trạng thái có thể nhận bằng các phương thức sử dụng khác.']],
})
