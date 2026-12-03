import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const ipcAndRendering = kotlinLesson({
  id: 'android-looper-binder-rendering', topic: 'internals', title: 'Looper, Binder IPC, components và rendering pipeline',
  level: 6, module: 'Android internals', prerequisites: ['android-zygote-art-dex', 'android-background-work-selection'], minutes: 85,
  overview: 'Theo dõi sự kiện từ lúc vào luồng của ứng dụng, qua lời gọi giữa các tiến trình, đến lúc khung hình xuất hiện. Dùng trace để tìm điểm chậm.',
  assumptions: 'Android SDK code dùng Handler/Looper/Choreographer; hình thức Binder/graphics dựa AOSP và có thể thay đổi theo phiên bản, renderer và thiết bị.',
  objectives: ['Mô tả Looper/Handler, các boundary Binder và component.', 'Theo dõi UI thread, rendering, buffer và display deadline.', 'Chẩn đoán chậm do queue, IPC hoặc render với trace.'],
  definitions: [
    ['Looper và Handler', 'Looper chạy vòng lặp message queue trên thread. Handler gửi và thực thi các messages/Runnables gắn với một Looper cụ thể.'],
    ['Binder', 'Cơ chế IPC mang request/reply qua process boundary. AIDL có thể sinh interface, proxy và stub để marshal dữ liệu.'],
    ['Surface và SurfaceFlinger', 'Ứng dụng sản xuất buffer qua surface. SurfaceFlinger kết hợp layers cho hiển thị cùng pipeline đồ họa và hardware composer.'],
  ],
  mechanism: [
    'Handler.post(x) enqueue tới Looper của Handler, không tạo thread mới. Việc gửi nhiều Runnables blocking lên main giữ queue và làm trễ hạn hiển thị. Delayed messages có thể chờ lâu hơn mốc dự định khi queue/thread bận hoặc runtime suspend. Dừng callback theo owner nếu không còn cần.',
    'Service là component, không mặc định background thread. Bound service trong cùng process có thể trả Binder local; remote service marshal qua Binder. Lời gọi synchronous chờ reply, remote implementation có thể chạy trên Binder thread pool. Validate caller/data, xử lý death/rebind/error, limit payload và tránh gọi dài trên main. oneway thay semantics chờ, không bảo đảm hoàn thành hoặc exactly-once.',
    'ContentProvider cung cấp dữ liệu kiểu URI/contract có permission; BroadcastReceiver nhận sự kiện, callback có giới hạn thời gian và API eligibility theo Android version. Không coi broadcast là queue bền vững. Chọn WorkManager/IPC theo cam kết của API, và registry public SDK khác với chi tiết Binder bên dưới.',
    'Một frame có input/animation, traversal/measure-layout-draw hoặc phase Compose, tiếp theo kết xuất qua renderer/GPU và buffer composition. Choreographer đồng bộ công việc frame với timing. Jank có thể main chậm, RenderThread/GPU chậm hoặc queue/deadline. FrameTimeline/System Trace dùng để kiểm actual timeline; không gán cứng tần số refresh hay thứ tự internal không công bố.',
  ],
  diagram: {
    caption: 'Các điểm cần đối chiếu khi một frame hiển thị muộn',
    headers: ['Chặng', 'Công việc', 'Dấu hiệu trong trace'],
    rows: [
      { state: 'Main thread', first: 'Chạy callback, cập nhật UI và chuẩn bị nội dung frame', second: 'Queue bị chặn bởi callback dài hoặc Binder call đồng bộ' },
      { state: 'Renderer/GPU', first: 'Kết xuất nội dung vào buffer', second: 'Main xong sớm nhưng buffer sẵn sàng muộn' },
      { state: 'Composition và display', first: 'Ghép layer và đưa frame ra hiển thị', second: 'So thời điểm hiển thị thực tế với thời hạn trong FrameTimeline' },
    ],
  },
  examples: [
    ['Lifecycle của một main callback', 'Dùng trong module Android, gọi enqueue/cancel từ owner lifecycle.',
      `import android.os.Handler
import android.os.Looper

class MainUpdate(private val work: () -> Unit) {
    private val handler = Handler(Looper.getMainLooper())
    private val runnable = Runnable { work() }
    fun enqueue() { handler.post(runnable) }
    fun cancelPending() { handler.removeCallbacks(runnable) }
}`, 'Callback chạy trên main Looper khi có lượt. Gọi cancelPending trước khi dispatch có thể xóa callback chờ; không dừng callback đã chạy.',
      'Giữ cùng Runnable identity để xóa. Work phải ngắn; Handler không biến I/O thành nonblocking.', 'android'],
    ['Frame callback một lần', 'Tạo và sử dụng trên main thread có Looper. Callback được tháo khi owner không còn cần.',
      `import android.view.Choreographer

class NextFrame(private val render: (Long) -> Unit) {
    private val choreographer = Choreographer.getInstance()
    private val callback = Choreographer.FrameCallback { timeNanos -> render(timeNanos) }
    fun request() { choreographer.postFrameCallback(callback) }
    fun cancel() { choreographer.removeFrameCallback(callback) }
}`, 'Request đặt callback cho frame. Callback nhận frameTimeNanos theo cơ chế scheduling, không cam kết frame đã được trình bày lúc callback.',
      'Callback dùng để quan sát/đồng bộ nhịp UI. Dùng Perfetto/FrameTimeline để kiểm frame presentation và nguyên nhân trễ.', 'android'],
  ],
  applications: [
    ['UI bị treo khi lấy dữ liệu qua IPC', 'Kiểm caller main, thời gian binder transaction, thread phục vụ và lock graph. Chuyển tác vụ tốn thời gian phù hợp contract.', 'Async tránh chặn UI nhưng cần ordering, cancellation và lỗi process death.'],
    ['Jank dù compose code ít chạy lại', 'Xem render CPU/GPU và composition timeline, kiểm buffer/độ nặng draw hoặc overdraw theo thiết bị.', 'Chuyển bớt work khỏi layout không sửa được giới hạn GPU hoặc texture uploads.'],
  ],
  mistakes: [
    ['Service dùng để chạy trên thread mới mặc định.', 'Component callback thường thuộc main process thread trừ API quy định khác.', 'Tách worker/dispatcher explicit và kiểm lifecycle.'],
    ['Giúp Binder nhanh bằng cách gửi payload lớn một lần.', 'Marshal/copy/buffer có giới hạn và latency.', 'Truyền ID/handle nhỏ, stream/file phù hợp và kiểm hợp đồng.'],
  ],
  practices: ['Đo sync IPC và frame deadlines theo trace trên thiết bị mục tiêu.', 'Nêu scope/caller validation của remote components.', 'Không cam kết internals ổn định như SDK API.'],
  summary: ['Looper xử lý work trên thread, Binder đi qua process boundary, pipeline render có nhiều phase và deadline.'],
  glossary: [['Parcel', 'Định dạng marshal dữ liệu cho Android IPC; không là định dạng persistence ổn định chung.'], ['FrameTimeline', 'Dòng thời gian kỳ vọng/thực tế cho frames trong tracing Android.']],
  references: [['AOSP Binder overview', 'https://source.android.com/docs/core/architecture/ipc/binder-overview'], ['AOSP Graphics architecture', 'https://source.android.com/docs/core/graphics/architecture'], ['Android Handler', 'https://developer.android.com/reference/android/os/Handler'], ['Android Application fundamentals', 'https://developer.android.com/guide/components/fundamentals']],
  exercises: [
    ['Chặn payload lớn trước khi gọi IPC', 'Fixture định nghĩa budget ứng dụng là 64 KiB; viết fits trả true cho size 0..64 KiB. Giới hạn fixture không phải giới hạn chung của Binder.',
      'fun main() {\n    println(fits(1024))\n    println(fits(80 * 1024))\n    println(fits(-1))\n}', 'true\nfalse\nfalse',
      'fun fits(bytes: Int): Boolean = bytes in 0..(64 * 1024)',
      'Boundary budget dưới control app. Payload thực gồm overhead và tổng transactions cạnh tranh. Với dữ liệu lớn chọn file/stream.', ['Không hardcode “Binder maximum” theo fixture.', 'Reject âm.']],
    ['Đọc trace frame giả lập', 'Viết late trả deadline miss nếu actualMs lớn hơn targetMs cho fixture. Test hai deadline để tránh ngưỡng cố định.',
      'fun main() {\n    println(late(15, 16))\n    println(late(15, 8))\n}', 'false\ntrue',
      'fun late(actualMs: Int, targetMs: Int): Boolean = actualMs > targetMs',
      'Fixture chỉ so thời gian. Trace thật cần xem expected/actual, refresh rate và pipeline phases.', ['Ngưỡng truyền vào.', 'Giải thích FrameTimeline cần cho nguyên nhân.']],
  ],
  interviews: [
    ['Handler.post có tạo background thread?', 'Không. Handler gắn Looper cụ thể; post đưa task vào queue thread đó.'],
    ['Binder remote call synchronous có nguy cơ gì trên Main?', 'Bên gọi có thể block cho đến reply và phụ thuộc scheduling/lock ở process khác.'],
    ['Choreographer frame callback đảm bảo đã xuất hình?', 'Không. Nó đồng bộ callback theo nhịp frame; presentation là giai đoạn khác trong renderer/pipeline.'],
  ],
  quiz: [
    choice('handler', 'Khối mã gửi bằng `Handler(Looper.getMainLooper()).post { ... }` chạy trên luồng nào?', 'Handler dùng Looper được chọn.', [['Main thread', 'Queue main.'], ['Thread mới riêng mỗi lần', 'Không phải contract.']], [0], 'single', undefined, true),
    truth('ipc', 'Lời gọi Binder đồng bộ có thể chặn luồng gọi trong lúc chờ phản hồi.', true, 'Caller chờ reply.', 'Query từ main cần cân nhắc latency.'),
    fill('frame', 'API Android nào cung cấp `FrameCallback` để phối hợp công việc theo nhịp dựng hình?', 'Choreographer', 'Dùng context Looper và frame timing phù hợp.'),
    choice('remote', 'Bạn cần chuyển dữ liệu lớn qua ranh giới tiến trình. Cách nào phù hợp để tránh dồn toàn bộ dữ liệu vào một giao dịch Binder?', 'Serialization/buffer/latency có chi phí.', [['Nên truyền key/handle hoặc stream theo cam kết của API', 'Giảm giao dịch lớn.'], ['Gửi mọi bitmap trong một Bundle', 'Dễ vượt budget.']], [0]),
    choice('pipeline', 'Công việc chậm ở những khâu nào có thể làm frame hiển thị muộn (jank)?', 'Jank có thể ở nhiều phase.', [['Main layout/draw scheduling', 'Có thể trễ hạn hiển thị.'], ['GPU/render workload', 'Có thể mất frame.'], ['Chỉ tên file Kotlin', 'Không đủ căn cứ.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-service', 'Android có tự tạo luồng làm việc riêng cho mọi callback của một `Service` mới không?', 'Service là component, không mặc định worker.', [['Không, phải khai dispatch phù hợp', 'Giữ main nhẹ.'], ['Có, mọi callback tự ra background', 'Sai contract.']], [0], 'single', undefined, true),
    truth('retry-pending', '`removeCallbacks()` có thể gỡ callback còn chờ trong hàng đợi. Nó không dừng được callback đang chạy.', true, 'Gỡ khỏi queue, không cưỡng bức stop code đang chạy.', 'Cancel coop thiết kế khác.'),
    fill('retry-binder', 'Cơ chế IPC nào Android dùng cho lời gọi giữa hai tiến trình, chẳng hạn giữa client và remote service?', 'Binder', 'Proxy/stub và driver chuyển request/reply.', true),
    choice('retry-render', 'Frame callback chạy xong đã đủ để kết luận khung hình được đưa lên màn hình chưa?', 'Callback chỉ là một phase/timing hook.', [['Không, cần trace presentation', 'Render/GPU/composition còn tiếp.'], ['Có, đã ghi hình tại callback', 'Không có bảo đảm đó.']], [0]),
    choice('retry-broadcast', 'Công việc cần chạy lâu và giữ được qua việc tiến trình bị kết thúc. Có nên thực hiện toàn bộ công việc ngay trong callback của `BroadcastReceiver` không?', 'Callback có giới hạn và không bảo đảm durable.', [['Không, schedule work phù hợp', 'Giữ callback ngắn.'], ['Có, broadcast là durable queue', 'Không đúng cam kết.']], [0]),
  ],
  cards: [['handler', 'Handler.post chạy thread nào?', 'Thread của Looper mà Handler gắn.'], ['trace', 'Jank cần kiểm những phần nào?', 'Main scheduling/layout, renderer/GPU, buffer composition và frame deadline.']],
})
