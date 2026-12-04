import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const designPatterns = kotlinLesson({
  id: 'android-design-patterns', topic: 'patterns', title: 'Factory, Builder, Strategy, Observer, Adapter, Decorator và State',
  level: 3, module: 'Kiến trúc và kiểm thử', prerequisites: ['android-solid-counterexamples', 'kotlin-dsl-reflection'], minutes: 75,
  overview: 'Chọn mẫu thiết kế theo việc cần làm: tạo đối tượng, nối hai interface, thay cách xử lý hoặc quản lý sự kiện và trạng thái.',
  objectives: ['Nhận diện bảy pattern từ vấn đề thực thay vì tên class.', 'Phối hợp các pattern và xác định trade-off.', 'Tránh state ẩn, observer leak và lớp trung gian thừa.'],
  definitions: [
    ['Factory và Builder', 'Factory chọn và tạo instance qua một điểm gọi. Builder tích lũy nhiều tùy chọn, validate rồi tạo object hợp lệ.'],
    ['Strategy và State', 'Strategy là policy có thể thay ở cùng boundary. State thay hành vi theo trạng thái hiện hành cùng các transition hợp lệ.'],
    ['Observer', 'Subscriber đăng ký nhận thay đổi từ một nguồn. Hợp đồng cần nêu thread, lifecycle, ordering và replay.'],
    ['Adapter và Decorator', 'Adapter đổi contract để consumer dùng nguồn khác. Decorator giữ nguyên cam kết của API rồi thêm hành vi quanh delegate.'],
  ],
  mechanism: [
    'Dùng Factory khi phải chọn decoder theo định dạng hoặc cấu hình. Với chỉ một constructor rõ thì không cần lớp Factory. Dùng Builder khi nhiều tùy chọn liên hệ và phải chốt invariant ở build; giữ snapshot độc lập để thay đổi builder sau đó không sửa kết quả.',
    'Strategy phù hợp cho thuật toán vượt biến động như policy tính phí. Context chọn strategy, strategy không tự chuyển trạng thái của context. State phù hợp cho workflow Pending → Running → Finished/Failed, event thay đổi state theo rule. Nếu state chỉ là dữ liệu đơn giản, sealed type + reducer thường dễ kiểm thử hơn nhiều class State.',
    'Observer có thể là listener, Flow hoặc callback registry. Xác định khi subscribe có nhận snapshot không, ai tháo và làm gì khi subscriber ném ngoại lệ. Tránh giữ registry có callback lâu hơn View owner; lifecycle-managed collection phù hợp UI Android.',
    'Adapter map API cũ sang interface mới, bảo toàn semantics nullable và lỗi. Decorator bọc chính interface để thêm log, metric hoặc caching. Order decorator có nghĩa: metric ngoài retry có thể đếm một operation, metric trong retry có thể đếm từng attempt. Test biên này rõ khi lắp.',
  ],
  examples: [
    ['Strategy và Decorator cùng contract', 'Chính sách render có thể đổi. Decorator thêm một dòng log trước kết quả.',
      `interface Format { fun show(value: Int): String }
class Plain : Format {
    override fun show(value: Int) = value.toString()
}
class Tagged(private val base: Format) : Format {
    override fun show(value: Int): String {
        println("render")
        return "[" + base.show(value) + "]"
    }
}

fun main() { println(Tagged(Plain()).show(4)) }`, 'render\n[4]',
      'Tagged giữ Format. Nếu biến đổi text chỉ là policy độc lập, có thể chọn implementation trực tiếp thay vì bọc decorator.'],
    ['State kiểm transition', 'Không khởi động lại khi job Running hoặc Done.',
      `sealed interface JobState {
    data object Pending : JobState
    data object Running : JobState
    data object Done : JobState
}

fun start(state: JobState): JobState = when (state) {
    JobState.Pending -> JobState.Running
    JobState.Running, JobState.Done -> state
}

fun main() {
    println(start(JobState.Pending) == JobState.Running)
    println(start(JobState.Done) == JobState.Done)
}`, 'true\ntrue',
      'Tách trạng thái hợp lệ và quy tắc transition. Trong nhiều thread, update state thực cần atomic hoặc owner đơn.'],
    ['Factory và Adapter cho nguồn cũ', 'Legacy trả mã số, consumer cần label nullable.',
      `interface Reader { fun label(): String? }
class Legacy(private val value: Int) { fun code() = value }
class LegacyReader(private val source: Legacy) : Reader {
    override fun label(): String? = source.code().takeIf { it >= 0 }?.toString()
}
fun makeReader(raw: Int): Reader = LegacyReader(Legacy(raw))

fun main() {
    println(makeReader(9).label())
    println(makeReader(-1).label())
}`, '9\nnull', 'Factory lắp wiring, adapter biến sentinel legacy thành nullable contract mới.'],
  ],
  applications: [
    ['Thêm logging quanh repository', 'Decorator giữ interface và tách concern khỏi implementation.', 'Lồng quá sâu làm khó lần theo retries, cancellation và metric; vẽ thứ tự wrappers.'],
    ['Config màn hình nhiều rule', 'Builder kiểm invariant tại build; dùng constructor nếu chỉ vài tham số độc lập.', 'Builder giữ dữ liệu tạm trong lúc tạo đối tượng. Hãy xác định lúc kiểm tra và lúc tạo bản chụp cho đối tượng hoàn chỉnh.'],
  ],
  mistakes: [
    ['Lẫn Adapter với Decorator và thay đổi contract ngầm.', 'Consumer tưởng cùng interface giữ semantics nhưng wrapper đổi lỗi hoặc null.', 'Đặt adapter ở biên và ghi hành vi mới rõ.'],
    ['Observer đăng ký mà không tháo.', 'Source sống lâu hơn receiver và giữ Activity.', 'Đưa unsubscribe hoặc lifecycle owner vào contract.'],
  ],
  practices: ['Nêu bài toán trước tên pattern.', 'Kiểm order wrappers và thời điểm side effects.', 'Test transition sai, build thiếu field và observer cleanup.'],
  summary: ['Factory/Builder quản tạo object. Strategy/State quản hành vi. Observer quản phát. Adapter/Decorator quản biên và bổ sung.'],
  glossary: [['Delegate', 'Implementation nhận lời gọi từ wrapper.'], ['Transition', 'Chuyển từ trạng thái cũ sang mới theo event hợp lệ.']],
  references: [['Android Guide to app architecture', 'https://developer.android.com/topic/architecture'], ['Kotlin Delegation', 'https://kotlinlang.org/docs/delegation.html'], ['Kotlin Type-safe builders', 'https://kotlinlang.org/docs/type-safe-builders.html']],
  exercises: [
    ['Builder tạo báo cáo', 'Viết ReportBuilder title, count, build. Title phải có nội dung và count không âm.',
      'data class Report(val title: String, val count: Int)\n\nfun main() {\n    val report = ReportBuilder().apply { title = "Daily"; count = 3 }.build()\n    println(report)\n}', 'Report(title=Daily, count=3)',
      'class ReportBuilder {\n    var title = ""\n    var count = 0\n    fun build(): Report {\n        require(title.isNotBlank() && count >= 0)\n        return Report(title, count)\n    }\n}',
      'Object output ổn định, builder được dùng khi nhiều tùy chọn cần validate cùng nhau.', ['Không build khi title blank.', 'Output có dữ liệu độc lập.']],
    ['Observer có khả năng hủy', 'Viết Signals.register trả callback unsubscribe. emit gọi các subscriber hiện có; ví dụ chỉ dùng một thread.',
      'fun main() {\n    val signals = Signals()\n    val stop = signals.register { println(it) }\n    signals.emit(4)\n    stop()\n    signals.emit(5)\n}', '4',
      'class Signals {\n    private val listeners = linkedSetOf<(Int) -> Unit>()\n    fun register(listener: (Int) -> Unit): () -> Unit {\n        listeners.add(listener)\n        return { listeners.remove(listener); Unit }\n    }\n    fun emit(value: Int) { listeners.toList().forEach { it(value) } }\n}',
      'Copy danh sách đăng ký trước emit để callback có thể tự hủy mà không phá iterator. Không bảo đảm thread-safety trong phạm vi bài.', ['Hủy đúng listener.', 'Không nhận sau stop.', 'Không giữ View owner trong nguồn dài hạn.']],
  ],
  interviews: [
    ['Factory và Builder điều khiển gì?', 'Factory quyết định tạo implementation/instance. Builder thu thập cấu hình để tạo object qua validation.'],
    ['Adapter khác Decorator ở API?', 'Adapter chuyển contract; Decorator giữ interface còn bổ sung hành vi.'],
    ['Strategy khác State?', 'Strategy chọn policy; State bao transition và hành vi theo trạng thái hiện tại.'],
  ],
  quiz: [
    choice('adapter', 'Nguồn dữ liệu cũ dùng `-1` để báo không có kết quả, còn interface mới dùng `null`. Mẫu thiết kế nào chuyển đổi giữa hai quy ước?', 'Cần chuyển contract.', [['Adapter', 'Map định dạng và ý nghĩa.'], ['Observer', 'Không giải quyết mapping.']], [0], 'single', undefined, true),
    truth('decorate', 'Decorator thường triển khai cùng interface với đối tượng nó bọc.', true, 'Thêm hành vi mà consumer vẫn dùng cùng contract.', 'Đổi contract là dấu hiệu Adapter.'),
    fill('build', 'Mẫu thiết kế nào cho phép thiết lập tùy chọn qua nhiều bước rồi mới tạo đối tượng đã được kiểm tra? Nhập tên tiếng Anh.', 'Builder', 'Builder tách phần thiết lập tham số khỏi bước tạo đối tượng.', true),
    choice('strategy', 'Bạn cần thay các cách tính phí mà vẫn giữ nguyên quy trình thanh toán. Mẫu thiết kế nào phù hợp?', 'Strategy thay policy.', [['Strategy', 'Checkout phụ thuộc abstraction.'], ['Observer', 'Không tập trung thay phép tính.']], [0]),
    choice('observer', 'Khi thiết kế API Observer, cần ghi rõ những quy tắc nào nếu chúng ảnh hưởng cách bên nghe nhận sự kiện?', 'Hợp đồng nhận dữ liệu và vòng đời.', [['Cách hủy đăng ký', 'Tránh leak.'], ['Replay/ordering nếu quan trọng', 'Consumer hiểu dữ liệu thấy được.'], ['Số ký tự trong tên observer', 'Không phải hành vi.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-wrapper', 'Bạn muốn ghi log trước và sau thao tác đọc, đồng thời giữ nguyên interface mà bên sử dụng gọi. Dùng mẫu thiết kế nào?', 'Wrapper giữ API.', [['Decorator', 'Bọc method.'], ['Adapter đổi interface', 'Không cần đổi contract.']], [0], 'single', undefined, true),
    truth('retry-factory', 'Factory có thể chọn lớp triển khai để tạo dựa trên cấu hình.', true, 'Nó gom policy construction.', 'Không cần mọi factory là singleton.'),
    fill('retry-state', 'Mẫu thiết kế nào tổ chức hành vi khác nhau theo trạng thái hiện tại của đối tượng? Nhập tên tiếng Anh.', 'State', 'Model thay hành vi theo state.', true),
    choice('retry-build', 'Builder trả về thẳng danh sách có thể sửa mà nó đang giữ. Điều gì có thể xảy ra nếu tiếp tục sửa builder?', 'Output còn alias với builder.', [['Sửa builder làm đổi output', 'Cần snapshot.'], ['Không có vì đã gọi build', 'Tên phương thức không tạo copy.']], [0]),
    choice('retry-order', 'Một bộ đếm bao quanh cả vòng gửi lại và một bộ đếm nằm bên trong mỗi lần gửi có đếm cùng một thứ không?', 'Thứ tự decorator ảnh hưởng số lần gọi.', [['Có, một operation so với từng attempt', 'Scope đo khác.'], ['Không vì cùng interface', 'Interface không fix thứ tự wrapper.']], [0]),
  ],
  cards: [['pattern-choices', 'Adapter, Decorator, Strategy khác gì?', 'Adapter đổi contract, Decorator bọc contract, Strategy thay policy.'], ['observer', 'Ranh giới nào cần khi đăng ký observer?', 'Ai đăng ký/tháo, replay và lifetime nhận callback.']],
})
