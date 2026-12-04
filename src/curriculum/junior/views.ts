import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const views = kotlinLesson({
  id: 'android-views-recyclerview', topic: 'views', title: 'XML Views, ViewBinding, RecyclerView và measure/layout',
  level: 2, module: 'Android UI', prerequisites: ['android-components-lifecycle', 'android-viewmodel-saved-state'], minutes: 75,
  overview: 'Theo dõi cách Android đo và bố trí View. Gắn lại đầy đủ dữ liệu để một ViewHolder được tái sử dụng vẫn hiển thị đúng.',
  assumptions: 'Dự án Android có RecyclerView 1.3.1 và ViewBinding bật qua android.buildFeatures.viewBinding. Ví dụ chỉ rõ cấu trúc resource và host; Kotlin/JVM thích hợp cho kiểm thử logic thuần tách khỏi View.',
  objectives: ['Hiểu layout params, measure specs và vị trí sau layout.', 'Bind toàn bộ trạng thái một dòng theo item ID.', 'Giữ ViewBinding theo đúng vòng đời và chọn custom view khi cần.'],
  definitions: [
    ['LayoutParams và MeasureSpec', 'LayoutParams mô tả yêu cầu của child cho parent. MeasureSpec là constraint kích thước parent truyền khi measure: EXACTLY, AT_MOST hoặc UNSPECIFIED.'],
    ['ViewBinding', 'Build sinh lớp binding có kiểu từ tệp XML để truy cập các View ID tương ứng.'],
    ['ViewHolder và adapter', 'RecyclerView tái sử dụng holder/View; adapter tạo và bind dữ liệu. LayoutManager quyết định vị trí và item cần trên viewport.'],
  ],
  mechanism: [
    'Inflater tạo cây View theo XML. Khi LayoutManager/parent inflate row, truyền parent và attachToRoot=false để giữ LayoutParams đúng kiểu mà không gắn view sớm. ViewBinding sinh class theo tên file như item_ticket.xml thành ItemTicketBinding.',
    'Measure chọn kích thước theo constraints, layout đặt vị trí trong parent, draw vẽ. Custom View phải dùng setMeasuredDimension/resolveSize và tính cả padding khi cần. requestLayout yêu cầu đo/bố trí lại; invalidate yêu cầu vẽ lại khi hình dạng layout không đổi.',
    'RecyclerView bind holder nhiều lần cho các item khác. Gán lại text, checkbox, trạng thái visibility và listener ở mỗi lượt bind. Listener click nên capture item/ID hiện tại thay vì giữ index ban đầu. Với ListAdapter, ID so identity, fields hiển thị so content. Gửi snapshot list mới thay vì mutate list đã submit.',
    'Activity có thể giữ binding theo lifetime Activity. Fragment phải tách binding theo view lifecycle, clear ở onDestroyView. Logic lấy data thuộc ViewModel/state owner, adapter chỉ trình bày. Dùng ContentDescription cho icon có nghĩa và kiểm focus/đọc màn hình cho control.',
  ],
  examples: [
    ['ListAdapter bind đủ state', 'Tạo res/layout/item_ticket.xml có root LinearLayout, TextView id ticketTitle và TextView id ticketStatus. Đặt cả hai nằm trong cùng row root. Đổi import binding theo namespace app. Host gán LinearLayoutManager và adapter cho RecyclerView.',
      `import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import viet.mastery.views.databinding.ItemTicketBinding

data class Ticket(val id: String, val name: String, val sent: Boolean)

class TicketAdapter(private val selected: (String) -> Unit) :
    ListAdapter<Ticket, TicketAdapter.Holder>(diff) {

    class Holder(val binding: ItemTicketBinding) : RecyclerView.ViewHolder(binding.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): Holder =
        Holder(ItemTicketBinding.inflate(LayoutInflater.from(parent.context), parent, false))

    override fun onBindViewHolder(holder: Holder, position: Int) {
        val item = getItem(position)
        with(holder.binding) {
            ticketTitle.text = item.name
            ticketStatus.text = if (item.sent) "Sent" else "Pending"
            root.setOnClickListener { selected(item.id) }
        }
    }

    companion object {
        val diff = object : DiffUtil.ItemCallback<Ticket>() {
            override fun areItemsTheSame(old: Ticket, new: Ticket) = old.id == new.id
            override fun areContentsTheSame(old: Ticket, new: Ticket) = old == new
        }
    }
}`, 'Hai dòng gửi/chưa gửi hiển thị Sent/Pending đúng sau khi cuộn và bind lại. Bấm dòng bất kỳ gửi đúng ID của item đang hiển thị.',
      'Không giữ position khi click. Cả hai nhánh status đều set lại khi reuse. Tách strings thành resources trong ứng dụng thực.', 'android'],
    ['View chọn kích thước trong constraint', 'Thêm SquareBadge vào một layout, test wrap_content và constraint nhỏ hơn kích thước gợi ý.',
      `import android.content.Context
import android.util.AttributeSet
import android.view.View

class SquareBadge(context: Context, attrs: AttributeSet? = null) : View(context, attrs) {
    override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
        val desiredPx = (48 * resources.displayMetrics.density + 0.5f).toInt()
        val width = resolveSize(maxOf(suggestedMinimumWidth, desiredPx + paddingLeft + paddingRight), widthMeasureSpec)
        val height = resolveSize(maxOf(suggestedMinimumHeight, desiredPx + paddingTop + paddingBottom), heightMeasureSpec)
        setMeasuredDimension(width, height)
    }
}`, 'Nếu parent cho kích thước mong muốn thì view nhận khoảng 48 dp cộng padding. Nếu EXACTLY buộc 60x30 px thì kết quả 60x30 px dù tên chứa Square.',
      'Constraint cha được ưu tiên; muốn bảo toàn tỷ lệ nội dung trong bounds khác vuông có thể vẽ một hình vuông nhỏ hơn ở giữa bằng onDraw.', 'android'],
  ],
  applications: [
    ['Danh sách dữ liệu thay đổi và cần giữ UI cũ của ứng dụng', 'RecyclerView + ListAdapter với ID/domain snapshot rõ.', 'Views có lifecycle và imperative binding. Compose LazyColumn phù hợp GUI mới khi team có hạ tầng tương ứng.'],
    ['Component hình học đặc thù', 'Custom View nếu cần measure/draw chính xác. Tái sử dụng component mặc định nếu đã đáp ứng semantics.', 'Custom view buộc tự xử lý accessibility, input, padding và state.'],
  ],
  mistakes: [
    ['Một dòng đã đọc khiến dòng khác cũng hiện đã đọc khi cuộn.', 'Không bind lại đầy đủ cả hai nhánh state.', 'Đặt mọi thuộc tính biến động ở onBind theo item mới.'],
    ['Fragment giữ binding sau onDestroyView.', 'Giữ view cũ qua vòng đời fragment instance.', 'Xóa tham chiếu đến binding khi View bị hủy. Quan sát dữ liệu theo vòng đời của View.'],
  ],
  practices: ['Kiểm list rỗng, insert/remove và cuộn qua nhiều lượt reuse.', 'Dùng px trong measure callback, chuyển dp bằng density.', 'Dùng semantic label và kiểm kích thước font lớn.'],
  summary: ['Measure chọn size; layout đặt vị trí.', 'ViewBinding theo view lifecycle.', 'RecyclerView reuse View, nên bind state theo item hiện hành.'],
  glossary: [['DiffUtil', 'So identity và content của danh sách cũ/mới để suy ra cập nhật.'], ['AT_MOST', 'Constraint cho phép kích thước không vượt quá mức parent cấp.']],
  references: [['Android RecyclerView', 'https://developer.android.com/develop/ui/views/layout/recyclerview'], ['Android View binding', 'https://developer.android.com/topic/libraries/view-binding'], ['Android Custom view components', 'https://developer.android.com/develop/ui/views/layout/custom-views/custom-components']],
  exercises: [
    ['Bind hàng tồn kho theo state', 'Trong ứng dụng Android thử tạo TextViews bằng host hiện có. Viết bindStock luôn thiết lập hai field, kể cả khi recycled.',
      'import android.view.View\nimport android.widget.TextView\n\nfun renderStock(name: TextView, label: TextView, inStock: Boolean) {\n    bindStock(name, label, "Notebook", inStock)\n}',
      'Notebook luôn hiện. Khi inStock=true, label hiện In stock; sau đó inStock=false thì label chuyển GONE.',
      'fun bindStock(name: TextView, label: TextView, title: String, inStock: Boolean) {\n    name.text = title\n    label.text = if (inStock) "In stock" else ""\n    label.visibility = if (inStock) View.VISIBLE else View.GONE\n}',
      'Cả visible lẫn gone được gán trực tiếp, không phụ thuộc lượt bind trước.', ['Test false sau true.', 'Test true sau false.', 'Không giữ index.'], 'android'],
    ['Xác định kích thước đo', 'Trong custom View có desired 80 px, viết measureWidth dùng Android resolveSize. Kiểm EXACTLY 40, AT_MOST 50 và UNSPECIFIED.',
      'import android.view.View\n\nfun testWidths(): List<Int> = listOf(\n    measureWidth(View.MeasureSpec.makeMeasureSpec(40, View.MeasureSpec.EXACTLY)),\n    measureWidth(View.MeasureSpec.makeMeasureSpec(50, View.MeasureSpec.AT_MOST)),\n    measureWidth(View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED))\n)',
      '[40, 50, 80]', 'fun measureWidth(spec: Int): Int = View.resolveSize(80, spec)',
      'EXACTLY yêu cầu đúng size, AT_MOST cắt theo cap, UNSPECIFIED cho desired.', ['Đúng 3 mode.', 'Không hiểu size là dp trong callback.'], 'android'],
  ],
  interviews: [
    ['Vì sao pin click bằng adapter position dễ lỗi?', 'Vị trí có thể đổi qua cập nhật list. Capture ID hiện bind hoặc lấy bindingAdapterPosition rồi kiểm NO_POSITION đúng lúc.'],
    ['invalidate và requestLayout khác nhau gì?', 'invalidate yêu cầu vẽ lại; requestLayout yêu cầu pass đo/layout nếu kích thước/vị trí cần đổi.'],
    ['Khi nào ViewBinding của Fragment phải clear?', 'Ở onDestroyView, vì view lifecycle ngắn hơn instance Fragment.'],
  ],
  quiz: [
    choice('rebind', 'Một ViewHolder vừa hiển thị hàng được chọn, nay được dùng để hiển thị hàng chưa chọn. Khi gắn dữ liệu mới, phải làm gì?', 'Gán lại trạng thái ở cả hai nhánh.', [['Set selected = false cho row mới', 'Ghi đè state từ reuse.'], ['Không set vì default View là false', 'Holder cũ có state khác.']], [0], 'single', undefined, true),
    truth('measure', 'Khi View cha đặt chế độ đo `EXACTLY`, View con vẫn luôn được tự chọn kích thước khác kích thước yêu cầu.', false, 'EXACTLY buộc kích thước trong spec.', 'Desired không override constraint.'),
    fill('layoutmanager', 'Thành phần nào của `RecyclerView` chịu trách nhiệm sắp xếp các mục trên màn hình?', 'LayoutManager', 'Adapter cung cấp item, LayoutManager bố trí.'),
    choice('diff-identity', '`DiffUtil.areItemsTheSame` nên dựa vào gì để nhận ra một `Ticket` trước và sau khi trạng thái của nó đổi?', 'Identity cần giữ khi content đổi.', [['id ổn định', 'Row giữ định danh.'], ['Toàn bộ field gồm trạng thái sent', 'Đổi trạng thái có thể bị xem thành item khác.']], [0]),
    choice('binding-lifecycle', 'Những việc nào phù hợp khi dùng ViewBinding cho View của một `Fragment`?', 'Binding gắn view lifecycle.', [['Tạo sau khi tạo view', 'Đúng vòng đời.'], ['Bỏ tham chiếu trong onDestroyView', 'Không giữ root cũ.'], ['Giữ tới singleton app', 'Scope sai.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-position', 'Có nên lưu lại vị trí adapter lúc gắn dữ liệu để dùng khi người dùng bấm, kể cả khi trước đó danh sách đã chèn thêm phần tử không?', 'List có thể đổi trước click.', [['Không, capture ID item đang bind hoặc lấy vị trí hợp lệ lúc click', 'Tránh dùng index cũ.'], ['Có, position không đổi', 'Update có thể dịch item.']], [0], 'single', undefined, true),
    truth('retry-layout', 'Trong quy trình View, bước layout đặt vị trí cho View sau bước đo kích thước (measure).', true, 'Layout dùng kết quả measure để bố trí.', 'Draw là giai đoạn khác.'),
    fill('retry-clear', 'Callback nào của Fragment dùng để bỏ tham chiếu ViewBinding khi View bị hủy? Nhập tên callback.', ['onDestroyView', 'onDestroyView()'], 'Cuối lifecycle view.'),
    choice('retry-xml', 'Khi tạo View của một hàng từ XML, vì sao truyền View cha nhưng đặt `attachToRoot = false`?', 'Parent cung cấp LayoutParams, adapter gắn row về sau.', [['Giữ LayoutParams đúng và chưa attach', 'Phù hợp holder.'], ['Gắn ngay hai lần', 'attach=false tránh gắn ở inflate.']], [0]),
    choice('retry-sizing', 'Bạn chỉ đổi màu cách vẽ của custom View. Kích thước và vị trí vẫn giữ nguyên. Thường gọi phương thức nào?', 'Chỉ cần draw lại.', [['invalidate()', 'Yêu cầu vẽ lại.'], ['requestLayout() bắt buộc', 'Không cần đo lại theo ca này.']], [0]),
  ],
  cards: [['reuse', 'Vì sao phải bind đủ mọi trạng thái RecyclerView?', 'Holder đã từng hiện item khác, mọi thuộc tính biến động cần cập nhật lại.'], ['binding-owner', 'Clear Fragment binding ở đâu?', 'onDestroyView.']],
})
