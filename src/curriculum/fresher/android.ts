import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const androidBasics = kotlinLesson({
  id: 'android-components-lifecycle', topic: 'android-basics', title: 'Cấu trúc dự án Android và vòng đời của Activity, Fragment',
  level: 1, module: 'Android Core', prerequisites: ['kotlin-constructors', 'kotlin-interface-abstract'], minutes: 70,
  overview: 'Theo dõi cách Android tạo thành phần ứng dụng. Phân biệt vòng đời của màn hình, View và dữ liệu người dùng.',
  assumptions: 'Ví dụ dùng Kotlin trong ứng dụng Android riêng, compileSdk 34 trở lên. Phần Fragment dùng AndroidX Fragment 1.6.2 hoặc mới hơn. Cần cấu hình manifest/resources theo hướng dẫn từng ví dụ. Kết quả mô tả hành vi cần quan sát trên thiết bị hoặc emulator.',
  objectives: ['Đọc cấu trúc module app, manifest, res và R.', 'Mở Activity bằng explicit Intent, giữ quyền ở boundary.', 'Chọn Context phù hợp và theo dõi Activity/Fragment view lifecycle.'],
  definitions: [
    ['Manifest', 'Tệp mô tả các thành phần, quyền và cách Android mở ứng dụng. Khi build, công cụ có thể gộp manifest của ứng dụng, biến thể build và thư viện.'],
    ['Resource', 'Dữ liệu trong res/ như string hoặc layout, được tham chiếu bằng R và Android chọn biến thể theo cấu hình.'],
    ['Activity và Fragment', 'Activity là component màn hình do hệ thống tạo. Fragment AndroidX là phần UI và lifecycle được host quản lý; view có vòng đời riêng.'],
    ['Context và Intent', 'Context cung cấp truy cập tài nguyên, service hoặc thao tác liên quan đến môi trường ứng dụng/UI. Intent mô tả yêu cầu mở component hoặc truyền dữ liệu nhỏ qua extras.'],
  ],
  mechanism: [
    'Gradle build module app với mã ở src/main/java hoặc kotlin, tài nguyên ở src/main/res và manifest ở src/main/AndroidManifest.xml. Namespace định vị lớp R trong code; applicationId định danh app cài đặt. Layout tự lấy string theo locale từ resources. Kiểm tab Merged Manifest để biết cấu hình thực ở một variant.',
    'Launcher Activity được công bố với MAIN/LAUNCHER và android:exported="true". Activity chi tiết chỉ dùng nội bộ có thể khai android:exported="false" và được mở bằng explicit Intent. Thành phần có intent-filter cần khai exported rõ khi target Android 12 trở lên. Dữ liệu từ entry point bên ngoài cần validate theo cam kết của API.',
    'Activity onCreate tạo UI, onStart thể hiện bắt đầu hiển thị, onResume tương ứng tương tác foreground. onStop là nơi dừng công việc gắn với hiển thị. onDestroy không phải hook duy nhất để lưu dữ liệu người dùng; hệ thống có thể kết thúc process mà không gọi nó.',
    'Xoay màn hình thường tạo Activity mới. Lưu state nhỏ, tạm thời qua onSaveInstanceState hoặc cơ chế AndroidX tương đương, dùng persistence cho dữ liệu cần qua lần mở ứng dụng. Chỉ giữ ID/selection nhỏ trong Bundle thay vì cả collection lớn.',
    'Fragment có vòng đời instance và vòng đời view riêng. Cài listener/view binding sau onViewCreated và giải phóng reference binding ở onDestroyView. Khi observe dữ liệu để vẽ view, gắn với viewLifecycleOwner; Fragment có thể còn sống khi view đã bị tháo.',
    'Dùng Activity/Context có theme khi dựng UI cần theme. Application context phù hợp collaborator sống lâu cần tài nguyên hoặc service cấp app. Không để singleton giữ Activity context cần được thu hồi.',
  ],
  examples: [
    ['Mở phòng chi tiết bằng explicit Intent', 'Tạo module Android No Activity với namespace viet.mastery.demo. Đăng ký RoomList làm launcher và RoomDetail làm Activity nội bộ. Tạo string resource open_room = "Open room" trong res/values/strings.xml.',
      `package viet.mastery.demo

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.widget.Button
import android.widget.TextView

class RoomList : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val button = Button(this).apply {
            setText(R.string.open_room)
            setOnClickListener {
                startActivity(Intent(this@RoomList, RoomDetail::class.java).putExtra("room", "A7"))
            }
        }
        setContentView(button)
    }
}

class RoomDetail : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val room = intent.getStringExtra("room")?.takeIf { it.isNotBlank() }
        if (room == null) {
            finish()
            return
        }
        setContentView(TextView(this).apply { text = room })
    }
}`, 'Màn hình đầu có nút Open room. Khi bấm, màn hình RoomDetail hiển thị A7. Back về RoomList.',
      'Intent có component cụ thể và payload String. Launcher là entry point bên ngoài, RoomDetail khai exported=false và chỉ hiển thị khi extras hợp lệ.', 'android'],
    ['View lifecycle của Fragment', 'Thêm dependency androidx.fragment:fragment:1.6.2 vào project có FragmentActivity. Đặt Fragment này trong FragmentContainerView hoặc transaction của host trong một container có ID. Nếu host tự add, chỉ add khi savedInstanceState == null để tránh tạo bản sao khi restore.',
      `package viet.mastery.demo

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.fragment.app.Fragment

class DetailFragment : Fragment() {
    private var heading: TextView? = null

    override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, savedInstanceState: Bundle?): View =
        TextView(requireContext())

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        heading = view as TextView
        heading?.text = "Room detail"
    }

    override fun onDestroyView() {
        heading = null
        super.onDestroyView()
    }
}`, 'Màn hình host hiển thị Room detail. Khi fragment view bị tháo, heading trở về null; lần tạo view kế tiếp gán TextView mới.',
      'Vòng đời view có thể kết thúc trước fragment instance. Không dùng instance-wide reference tới view cũ khi view đã mất. Ví dụ dùng chuỗi cố định để tập trung lifecycle; đưa nội dung thật vào resources.', 'android'],
  ],
  applications: [
    ['Truyền tới màn hình chi tiết', 'Gửi ID ngắn, đọc lại record phía đích. Khi cần chia sẻ với app ngoài dùng Intent qua contract công bố và validate input.', 'Gửi cả object lớn tiện trước mắt nhưng dễ cũ và tốn Bundle/Binder. ID cần data source có sẵn hoặc xử lý loading.'],
    ['Lưu chỉnh sửa khi thay đổi cấu hình', 'State tạm nhỏ dùng saved state; dữ liệu đã xác nhận ghi vào repository.', 'Saved state giúp tái tạo UI nhưng bị giới hạn kích thước và không thay database.'],
  ],
  mistakes: [
    ['Fragment dùng binding sau onDestroyView.', 'Binding giữ view có vòng đời ngắn hơn Fragment.', 'Clear binding và observe qua viewLifecycleOwner; tạo binding mới ở vòng đời view tiếp theo.'],
    ['Singleton giữ Activity context.', 'Activity đã đóng vẫn reachable.', 'Dùng applicationContext khi đúng nhu cầu hoặc hạn scope object theo Activity.'],
    ['Launcher không mở được hoặc Activity bị expose sai.', 'Merged Manifest sai filter/exported hoặc component chưa đăng ký.', 'Kiểm variant và đăng ký entry point nhỏ nhất cần thiết.'],
  ],
  practices: ['Đưa chuỗi UI thật vào res/values/strings.xml và dùng resources theo context.', 'Kiểm xoay màn hình, Back, ra nền rồi trở lại và start với extras thiếu.', 'Tách xử lý nghiệp vụ khỏi callback lifecycle để có thể kiểm thử.'],
  summary: ['Hệ thống mở component dựa trên manifest và Intent.', 'Chọn scope của Context và lifecycle owner có chủ đích.', 'Saved state cho dữ liệu nhỏ dùng tái tạo UI; persistence dùng cho dữ liệu bền vững.'],
  glossary: [['Merged manifest', 'Manifest sau khi Gradle hợp nhất các nguồn của ứng dụng, variant và dependency.'], ['Explicit Intent', 'Intent nêu rõ component đích.'], ['Configuration change', 'Thay đổi cấu hình như xoay màn hình; Android có thể thay instance màn hình để nạp lại resources phù hợp.']],
  references: [['Android Application fundamentals', 'https://developer.android.com/guide/components/fundamentals'], ['Android App manifest overview', 'https://developer.android.com/guide/topics/manifest/manifest-intro'], ['Android Activity lifecycle', 'https://developer.android.com/guide/components/activities/activity-lifecycle'], ['Android Fragment lifecycle', 'https://developer.android.com/guide/fragments/lifecycle']],
  exercises: [
    ['Bộ đếm giữ state khi xoay màn hình', 'Tạo app No Activity mới với namespace viet.mastery.counter. Dùng CounterActivity làm launcher, thêm khai báo MAIN/LAUNCHER với exported=true trong phần application của manifest. Ghép lời giải thành hàm khai báo ngoài lớp dùng Bundle rồi gọi từ Activity mẫu.',
      `package viet.mastery.counter

import android.app.Activity
import android.os.Bundle
import android.widget.Button

class CounterActivity : Activity() {
    private var steps = 0
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        steps = readSteps(savedInstanceState)
        val button = Button(this)
        button.text = steps.toString()
        button.setOnClickListener { steps++; button.text = steps.toString() }
        setContentView(button)
    }
    override fun onSaveInstanceState(outState: Bundle) {
        writeSteps(outState, steps)
        super.onSaveInstanceState(outState)
    }
}`, 'Lần mở đầu nút hiển thị 0. Bấm hai lần và xoay màn hình, nút giữ 2 trong trường hợp Activity được tái tạo từ saved state.',
      'fun readSteps(state: Bundle?): Int = state?.getInt("steps", 0) ?: 0\nfun writeSteps(state: Bundle, steps: Int) {\n    state.putInt("steps", steps)\n}',
      'Đọc state trước khi dựng chuỗi UI. Khi process mới xuất phát từ launcher không có saved state, bắt đầu lại 0 là đúng với hợp đồng này.', ['Không lưu reference View trong Bundle.', 'Mở đầu với 0.', 'Hai lần tăng rồi xoay giữ 2.'], 'android'],
    ['Màn hình đọc mã kho', 'Tạo app No Activity với namespace viet.mastery.slot. Khai báo MainActivity làm launcher với MAIN/LAUNCHER và exported=true. Đăng ký SlotActivity với exported=false. Ghép lời giải cuối cùng vào cùng tệp Kotlin.',
      `package viet.mastery.slot

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.widget.Button
import android.widget.TextView

class MainActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(Button(this).apply {
            text = "Open slot"
            setOnClickListener { startActivity(slotIntent(this@MainActivity, "B2")) }
        })
    }
}

class SlotActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(TextView(this).apply { text = readSlot(intent) })
    }
}`, 'Bấm Open slot, màn hình đích hiện B2. Với Intent nội bộ không có key, màn hình hiện Unknown slot.',
      'fun slotIntent(owner: Activity, code: String): Intent = Intent(owner, SlotActivity::class.java).putExtra("slot", code)\nfun readSlot(intent: Intent): String = intent.getStringExtra("slot")?.takeIf { it.isNotBlank() } ?: "Unknown slot"',
      'Một cặp hàm ghi/đọc cùng contract key. Hướng phát triển sau bài này là thêm bộ test input thiếu, blank và đúng key.', ['Intent chỉ đúng Activity đích.', 'Key ghi và đọc trùng.', 'Đích nội bộ và có fallback.'], 'android'],
  ],
  interviews: [
    ['onDestroyView và onDestroy của Fragment khác nhau ra sao?', 'onDestroyView kết thúc vòng đời View của fragment. Fragment instance có thể tồn tại tiếp, nên không giữ binding tới View cũ.'],
    ['Khi nào dùng Application context?', 'Với collaborator sống lâu và tác vụ cần môi trường app. UI cần theme và window thường cần Activity context.'],
    ['Tại sao tránh save database record hết vào Bundle?', 'Saved state có giới hạn và chỉ phục vụ tái tạo. Lưu ID hoặc input tối thiểu rồi đọc lại dữ liệu bền vững.'],
  ],
  quiz: [
    choice('view', 'Trong vòng đời của Fragment, callback nào thích hợp để bỏ tham chiếu ViewBinding vì View đã bị hủy?', 'Release cùng thời điểm view kết thúc lifecycle.', [['onDestroyView', 'View mới sẽ có binding mới.'], ['Chỉ onDestroy của Fragment', 'View có thể bị tháo sớm hơn.']], [0], 'single', undefined, true),
    truth('process', 'Android luôn gọi `onDestroy()` trước khi kết thúc tiến trình ứng dụng.', false, 'Không có bảo đảm phù hợp để chỉ ghi dữ liệu ở callback này.', 'Dữ liệu bền vững nên được lưu ở thời điểm nghiệp vụ phù hợp.'),
    fill('extras', 'Phương thức nào của `Intent` đọc giá trị phụ kiểu `String` theo khóa? Nhập tên phương thức.', ['getStringExtra', 'getStringExtra()'], '`getStringExtra()` trả về `String?` vì có thể không có giá trị tương ứng với khóa.'),
    choice('manifest', 'Màn hình chi tiết chỉ được mở từ nội bộ ứng dụng. Cấu hình nào phù hợp?', 'Giới hạn bề mặt công bố.', [['exported=false và dùng explicit Intent', 'Không công bố component cho app ngoài.'], ['exported=true cho mọi Activity', 'Cấp quyền không cần thiết.']], [0]),
    choice('context', 'Những cách sử dụng `Context` nào phù hợp khi dựng giao diện và tránh giữ `Activity` quá lâu?', 'Giao diện cần Context cung cấp theme thích hợp. Các đối tượng sống lâu nên tránh giữ Activity vì Activity có thể bị tạo lại.', [['Dùng Context có theme phù hợp để dựng giao diện', 'Theme ảnh hưởng giá trị dùng khi tạo View.'], ['Tránh giữ Activity trong singleton', 'Singleton có thể tồn tại lâu hơn Activity.'], ['Dùng Application Context thay cho Activity Context trong mọi tình huống', 'Application Context không thay được ngữ cảnh của Activity khi thành phần cần theme hoặc cửa sổ tương ứng.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-restore', 'Sau khi xoay màn hình, bạn muốn khôi phục một bộ đếm trên giao diện. Dữ liệu nào phù hợp để lưu trong `Bundle`?', 'Giữ snapshot nhỏ có kiểu phù hợp.', [['Giá trị Int bộ đếm', 'Dữ liệu tối thiểu.'], ['Activity và các View', 'Không phù hợp saved state.']], [0], 'single', undefined, true),
    truth('retry-host', 'Đối tượng `Fragment` có thể vẫn tồn tại sau khi `View` của nó bị hủy.', true, 'Hai lifecycle có biên riêng.', 'Binding phải đi theo view.'),
    fill('retry-res', 'Dưới `src/main`, thư mục nào chứa tài nguyên Android như chuỗi và layout?', 'res', 'AAPT và Gradle xử lý resources từ res của source set.'),
    choice('retry-entry', 'Vì sao manifest của bản build có thể khác tệp `AndroidManifest.xml` trong mã nguồn chính?', 'Build kết hợp nhiều nguồn.', [['Manifest của variant và thư viện được merge', 'Xem Merged Manifest để kiểm.'], ['Runtime sửa trực tiếp source XML', 'Source build không được runtime chỉnh.']], [0]),
    choice('retry-launch', 'Bạn cần mở màn hình chi tiết sản phẩm. Nên truyền dữ liệu nào để màn hình tìm lại sản phẩm cần hiển thị?', 'Truyền key và đọc data từ source appropriate.', [['ID sản phẩm ổn định', 'Payload nhỏ, state có thể tải lại.'], ['Cả tập catalog lớn', 'Tốn Bundle và có thể lỗi giới hạn.']], [0]),
  ],
  cards: [['view-lifecycle', 'View của Fragment nên được observe theo lifecycle owner nào?', 'viewLifecycleOwner khi mục tiêu là cập nhật/sở hữu View.'], ['saved', 'Saved state có thay thế dữ liệu bền vững không?', 'Không. Giữ state nhỏ để tái tạo màn hình; lưu dữ liệu nghiệp vụ ở nơi bền vững.']],
})
