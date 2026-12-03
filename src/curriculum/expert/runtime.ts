import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const runtimeInternals = kotlinLesson({
  id: 'android-zygote-art-dex', topic: 'internals', title: 'Zygote, process, ART, DEX, GC và JIT/AOT',
  level: 6, module: 'Android internals', prerequisites: ['android-performance-evidence', 'android-adaptive-accessible-at-scale', 'jvm-stack-heap'], minutes: 80,
  overview: 'Giải thích startup và bộ nhớ từ runtime Android, tách public lifecycle hợp đồng khỏi chi tiết AOSP phụ thuộc phiên bản.',
  assumptions: 'Mô hình dựa trên AOSP và cần gắn với build/API/thiết bị khi đo. Kotlin/JVM fixture minh họa identity và retention, không mô phỏng collector hoặc fork của ART.',
  objectives: ['Nói đúng vai trò Zygote, app process, DEX và ART.', 'Phân biệt interpreter/JIT/AOT, profile-guided optimization và GC.', 'Thiết kế thí nghiệm tách startup, allocation và retained paths.'],
  definitions: [
    ['Zygote', 'Process khởi tạo trước một phần runtime/framework; Android thường tạo app process từ zygote theo kiến trúc phiên bản tương ứng.'],
    ['ART và DEX', 'ART thực thi mã định dạng DEX trên Android. JVM bytecode .class được toolchain chuyển thành DEX trong build Android.'],
    ['JIT/AOT và GC', 'JIT biên dịch phần nóng khi chạy; AOT biên dịch trước theo chế độ/profile; GC thu hồi object không còn reachable đủ điều kiện.'],
  ],
  mechanism: [
    'Mô hình startup cold: hệ thống yêu cầu process cho app, đường zygote/fork hoặc cơ chế prewarmed phù hợp phiên bản tạo process, runtime và class loading được thiết lập, Application/Activity tạo UI và pipeline render frame. Nếu process/window đã tồn tại, khác cold path. Không suy thứ tự callback nội bộ hoặc preload chính xác từ public SDK.',
    'Fork có thể tận dụng bộ nhớ copy-on-write từ zygote cho các pages chia sẻ lúc đầu. Runtime GC heap theo process, không chia sẻ biến Java/Kotlin bằng việc chạy nhiều process. Nếu manifest đặt component riêng process, singleton ứng dụng không còn là global giữa các process; dùng IPC và data durability theo yêu cầu.',
    'D8/R8 build thành DEX; ART có thể thực thi qua interpreter và compilation theo device/version/profile. Startup Profile ảnh hưởng tổ chức code DEX ở build; Baseline Profile giúp ART tối ưu các methods/classes trong path. JIT/AOT không hứa mọi method nóng lên ngay theo thứ tự giống nhau.',
    'GC tối ưu latency/throughput với implementation thay đổi; allocation không đồng nghĩa leak. Đo heap retained và allocation churn riêng, kiểm pauses trong trace. Không dựa System.gc hoặc giả định finalizer/lúc collection để đóng file. Dùng use/close và hợp đồng lifecycle.',
  ],
  examples: [
    ['State trong heap của từng owner', 'Hai object Session mô phỏng hai process owners độc lập, không tạo process thật.',
      `class Session { var counter = 0 }

fun main() {
    val origin = Session()
    val other = Session()
    origin.counter++
    println(origin.counter)
    println(other.counter)
}`, '1\n0', 'Owner độc lập không dùng chung address/state. Giả lập này chỉ minh họa contract, không suy kích thước bộ nhớ process.'],
    ['Đường giữ callback', 'Mô hình object owner sống lâu hơn màn hình.',
      `class Screen(val name: String)
class ListenerHost {
    var listener: (() -> Unit)? = null
}

fun main() {
    val host = ListenerHost()
    val screen = Screen("List")
    host.listener = { println(screen.name) }
    host.listener?.invoke()
    host.listener = null
    println(host.listener == null)
}`, 'List\ntrue',
      'Xóa callback bỏ một đường giữ từ host. Nó không khẳng định lúc GC thu hồi Screen, vì các đường khác hoặc biến local vẫn có thể sống.'],
  ],
  applications: [
    ['Phân tích cold start của app có thời gian init kéo dài', 'Đo startup mode đúng, nhìn trace process creation/initialization và đối chiếu cùng build profile.', 'Tối ưu preload có thể dời thời gian tới thao tác sau. Đo TTID, TTFD và first interaction.'],
    ['App có provider/service chạy process khác', 'Tách state in-memory theo process; dùng durable store hoặc IPC có contract.', 'Đồng bộ cross-process thêm latency, lỗi process death và ma trận testing.'],
  ],
  mistakes: [
    ['Coi singleton shared giữa process vì cùng app ID.', 'Mỗi process có memory riêng.', 'Dùng contract IPC/durable storage.'],
    ['Hứa profile hoặc manual GC sửa leak.', 'Profile tối ưu code path, GC không giải phóng object vẫn reachable.', 'Tìm root path và sửa vòng đời.'],
  ],
  practices: ['Nêu API/build/device khi nói internals.', 'Đo artifact và trace thay vì khẳng định universal fixed order.', 'Tách allocation rate, retained heap và CPU/memory metric.'],
  summary: ['Zygote giúp tạo process, ART thực thi DEX theo chế độ runtime.', 'Reachability và resource lifecycle khác nhau. Các chi tiết collector/JIT là implementation.'],
  glossary: [['Copy-on-write', 'Pages dùng chung đến khi một bên ghi, lúc đó copy riêng phần được cập nhật.'], ['Allocation churn', 'Nhiều cấp phát/tạm thời gây áp lực collector dù không có leak giữ lại.']],
  references: [['AOSP Android runtime and Dalvik', 'https://source.android.com/docs/core/runtime'], ['Android App startup time', 'https://developer.android.com/topic/performance/issues/launch-time'], ['Android Baseline Profiles overview', 'https://developer.android.com/topic/performance/baselineprofiles/overview']],
  exercises: [
    ['Xác định cold path giả lập', 'Viết mode từ processAlive và activityReady. Khi chưa có process trả cold; có process nhưng chưa Activity trả warm; cả hai true hot trong fixture đơn giản.',
      'fun main() {\n    println(mode(false, false))\n    println(mode(true, false))\n    println(mode(true, true))\n}', 'cold\nwarm\nhot',
      'fun mode(processAlive: Boolean, activityReady: Boolean): String = when {\n    !processAlive -> "cold"\n    !activityReady -> "warm"\n    else -> "hot"\n}',
      'Thực tế startup metrics có mô tả chi tiết hơn theo Android; không dùng fixture này để gắn nhãn telemetry production.', ['Ba ca tương ứng.', 'Giải thích vì sao phải đo mode thực.']],
    ['Mô tả đường giữ object', 'Viết holdsScreen trả true khi có callback đăng ký. Test clear loại đường giữ duy nhất của host.',
      'class Host(var listener: (() -> Unit)? = null)\n\nfun main() {\n    val host = Host { println("work") }\n    println(holdsScreen(host))\n    host.listener = null\n    println(holdsScreen(host))\n}', 'true\nfalse',
      'fun holdsScreen(host: Host): Boolean = host.listener != null',
      'Chỉ mô phỏng điều kiện host còn callback, không kiểm toàn bộ GC roots, capture target hay lúc thu hồi.', ['Đúng trước/sau clear.', 'Phân biệt đường giữ cụ thể với chứng minh leak.']],
  ],
  interviews: [
    ['ART đọc JVM .class trực tiếp như HotSpot không?', 'Android app code được toolchain chuyển sang DEX. ART thực thi DEX kết hợp modes phụ thuộc hệ thống.'],
    ['Zygote và app singleton liên hệ thế nào?', 'Zygote tạo process qua cơ chế platform; singleton ứng dụng sống trong memory của process/classloader, không tự share cross-process.'],
    ['Allocation churn khác leak?', 'Churn tạo nhiều object tạm; leak giữ object lâu vì vẫn reachable. Đo bằng tín hiệu khác nhau.'],
  ],
  quiz: [
    choice('dex', 'ART thực thi định dạng bytecode Android nào?', 'ART dùng DEX.', [['DEX', 'Toolchain chuyển app code sang dạng đó.'], ['Luôn .class trực tiếp như HotSpot', 'Không đúng pipeline Android.']], [0], 'single', undefined, true),
    truth('shared', 'Singleton Kotlin tự chia sẻ giữa hai Android processes của cùng ứng dụng.', false, 'Memory theo process.', 'Phải dùng IPC/storage rõ ràng.'),
    fill('preload', 'Điền tên process Android thường được dùng làm gốc tạo app processes.', 'Zygote', 'Zygote preload phần runtime và hỗ trợ tạo process.'),
    choice('leak', 'Object vẫn reachable qua singleton. Gọi GC có xử lý leak?', 'GC không thu hồi reachable object hợp lệ.', [['Không, bỏ đường giữ', 'Sửa lifetime.'], ['Có, mọi object cũ sẽ mất', 'Reachability vẫn giữ.']], [0]),
    choice('profiles', 'Chọn nhận định đúng về profile/runtime.', 'Tối ưu phụ thuộc code path và mode.', [['Baseline profile có thể giúp ART AOT', 'Profile-guided compilation.'], ['JIT có thể tối ưu method nóng lúc chạy', 'Tùy runtime.'], ['Baseline ép network đáp ứng nhanh', 'Không đổi I/O.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-proof', 'Thứ tự internal preload thay giữa Android releases. Cách nêu đúng?', 'Nêu implementation và version.', [['Quan sát trên AOSP/build cụ thể', 'Không coi public guarantee.'], ['Cam kết áp cho mọi thiết bị', 'Không có cơ sở.']], [0], 'single', undefined, true),
    truth('retry-cow', 'Copy-on-write cho phép chia sẻ pages ban đầu và copy khi ghi.', true, 'Không phải tự chia sẻ mutable app state.', 'Mỗi process vẫn có memory logic riêng.'),
    fill('retry-jit', 'Điền viết tắt cho compilation thực hiện lúc chạy.', 'JIT', 'Just in time.'),
    choice('retry-gc', 'Dọn dữ liệu bằng finalizer có phù hợp với file quan trọng?', 'Thời điểm GC không bảo đảm.', [['Không, close/use theo scope', 'Cleanup có chủ đích.'], ['Có, cứ đợi GC chạy ngay sau hàm', 'Không có lịch đảm bảo.']], [0]),
    choice('retry-mode', 'So cold và hot numbers trực tiếp để tìm cải thiện sau code change có ổn?', 'Startup mode khác có điều kiện khác.', [['Giữ cùng mode để so', 'Phân biệt process/display work.'], ['Gộp mọi mode và suy nguyên nhân', 'Đổi workload.']], [0]),
  ],
  cards: [['zygote', 'Zygote có làm singleton app share nhiều process?', 'Không. App state theo process; copy-on-write ở VM không thay ownership.'], ['jit-aot', 'ART JIT/AOT liên quan gì tới DEX?', 'ART thực thi DEX; compiler runtime hoặc precompile code paths tùy chế độ/profile.']],
})
