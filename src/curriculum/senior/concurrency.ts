import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const concurrency = kotlinLesson({
  id: 'android-concurrency-invariants', topic: 'concurrency', title: 'Race, atomicity, deadlock, cancellation và backpressure',
  level: 4, module: 'Hiệu năng và độ tin cậy', prerequisites: ['android-coroutines-cancel-mutex', 'android-flow-hot-lifecycle'], minutes: 75,
  overview: 'Tìm điều kiện có thể bị phá khi nhiều tác vụ xen kẽ. Chọn giao dịch, khóa, toán tử nguyên tử hoặc một nơi cập nhật tuần tự.',
  assumptions: 'Ví dụ Kotlin/JVM với coroutines 1.10.2. Các mô hình khóa trong bộ nhớ chỉ áp dụng trong một tiến trình.',
  objectives: ['Giải thích visibility, atomicity và race khi các bước của nhiều tác vụ chạy xen kẽ.', 'Dùng cùng một thứ tự lấy khóa hoặc giao quyền ghi cho một nơi để tránh deadlock.', 'Chọn cách hủy tác vụ và xử lý quá tải tùy dữ liệu nào được phép bỏ, dữ liệu nào cần giữ.'],
  definitions: [
    ['Race condition', 'Kết quả phụ thuộc thứ tự thao tác cạnh tranh. Data race cụ thể liên quan truy cập memory không được đồng bộ với ít nhất một write.'],
    ['Atomicity', 'Một thao tác quan sát như xảy ra tại một điểm theo cam kết của API. Đọc rồi ghi không tự trở thành atomic chỉ vì từng bước riêng an toàn.'],
    ['Deadlock', 'Các tác vụ bị kẹt do chuỗi phụ thuộc vòng, ví dụ mỗi bên giữ lock và đợi lock của bên kia.'],
  ],
  mechanism: [
    'count++ gồm đọc, cộng và ghi. Hai worker có thể cùng thấy 0, cả hai ghi 1, làm mất một lần tăng. Volatile hỗ trợ visibility và ordering phù hợp JVM nhưng không ghép thao tác đó thành atomic. Với counter đơn dùng AtomicInteger; invariant nhiều field dùng lock hoặc transaction.',
    'Nếu phải giữ nhiều lock, dùng thứ tự toàn phần như account ID, tất cả đường lấy lock phải tuân. Giảm thời gian giữ lock, tránh gọi callback/I/O tùy ý trong critical section. Mutex không reentrant; cấu trúc nested lock cần review toàn đồ thị acquisition.',
    'Cancellation là khía cạnh consistency. Nếu hủy sau khi một nửa state đã ghi, cần atomic transaction, compensation có quy ước rõ ràng hoặc làm công việc thêm bước xác nhận. Không kéo dài NonCancellable để che thời gian mạng hoặc đợi lock không giới hạn.',
    'Backpressure bắt đầu bằng phân loại: mọi command durable, trạng thái latest-only, hay tín hiệu có thể drop. Đặt giới hạn queue, timeout, policy reject/suspend/drop, ghi metric queue depth và age. Buffer vô hạn giấu chậm và có thể dẫn OOM. Không chặn luồng chính chờ queue trống.',
  ],
  examples: [
    ['Atomic counter trên nhiều threads', 'Dùng AtomicInteger và chờ mọi Thread hoàn tất trước đọc.',
      `import java.util.concurrent.atomic.AtomicInteger

fun main() {
    val count = AtomicInteger()
    val threads = List(4) { Thread { repeat(100) { count.incrementAndGet() } } }
    threads.forEach { it.start() }
    threads.forEach { it.join() }
    println(count.get())
}`, '400', 'incrementAndGet cung cấp tăng atomic. join xác định điểm mọi hiệu ứng đã hoàn tất.'],
    ['Kênh giới hạn và reject minh bạch', 'Một producer thử submit khi chưa có consumer; capacity một item.',
      `import kotlinx.coroutines.channels.Channel

fun main() {
    val queue = Channel<Int>(capacity = 1)
    println(queue.trySend(1).isSuccess)
    println(queue.trySend(2).isSuccess)
    println(queue.tryReceive().getOrNull())
    queue.close()
}`, 'true\nfalse\n1',
      'trySend không chờ và bên gọi phải xử lý failed. Với command durable, persist ở ngoài queue memory thay vì silently drop.'],
  ],
  applications: [
    ['Transfer giữa hai account trong một tiến trình', 'Dùng transaction DB hoặc thống nhất thứ tự locks theo ID với invariant bảo toàn tổng.', 'Lock ngắn dễ đo; DB transaction phù hợp hơn khi dữ liệu durable hoặc nhiều process.'],
    ['Render telemetry UI liên tục', 'Chọn latest-only và theo dõi backlog.', 'Có thể bỏ intermediate. Pipeline ghi log audit có quy ước rõ ràng khác và không được áp conflation vô tình.'],
  ],
  mistakes: [
    ['Volatile counter++ bị coi atomic.', 'Đọc và ghi riêng lẻ không bảo vệ read–modify–write.', 'Dùng increment atomic hoặc khóa toàn đoạn.'],
    ['Giữ lock rồi await callback gọi lại owner.', 'Có thể vòng phụ thuộc hoặc reentrant lock.', 'Hoàn tất critical section trước I/O/callback, thiết kế thứ tự lock chung.'],
  ],
  practices: ['Viết invariant và một lịch interleaving vi phạm nó.', 'Kiểm busy-loop cancellation và timeout ở biên phù hợp.', 'Đo queue age/backlog cùng CPU và latency.'],
  summary: ['Một luồng nhìn thấy giá trị mới vẫn có thể ghi đè thay đổi từ luồng khác. Bảo vệ cả thao tác đọc, sửa rồi ghi khi cần.', 'Giữ thứ tự lấy khóa nhất quán và xác định công việc còn được phép chạy bao lâu.', 'Khi bên gửi nhanh hơn bên xử lý, hãy quyết định lúc nào chờ, lưu tạm hoặc bỏ dữ liệu.'],
  glossary: [['CAS', 'Compare-and-set chỉ cập nhật nếu giá trị hiện hành đúng giá trị mong đợi.'], ['Critical section', 'Đoạn cần giữ invariant và bị cô lập khỏi writer khác.']],
  references: [['Kotlin Shared mutable state and concurrency', 'https://kotlinlang.org/docs/shared-mutable-state-and-concurrency.html'], ['Kotlin Coroutine exceptions handling', 'https://kotlinlang.org/docs/exception-handling.html']],
  exercises: [
    ['Ràng buộc giảm tồn kho atomic', 'Viết Stock.reserve. Hai thread cùng yêu cầu 4 từ stock 5, chỉ một phép thành công. Dùng AtomicInteger CAS hoặc khóa đúng.',
      'import java.util.concurrent.atomic.AtomicInteger\n\nfun main() {\n    val stock = Stock(5)\n    val ok = AtomicInteger()\n    val threads = List(2) { Thread { if (stock.reserve(4)) ok.incrementAndGet() } }\n    threads.forEach { it.start() }\n    threads.forEach { it.join() }\n    println(ok.get())\n    println(stock.remaining())\n}', '1\n1',
      'class Stock(initial: Int) {\n    private val value = AtomicInteger(initial)\n    fun remaining(): Int = value.get()\n    fun reserve(n: Int): Boolean {\n        require(n > 0)\n        while (true) {\n            val before = value.get()\n            if (n > before) return false\n            if (value.compareAndSet(before, before - n)) return true\n        }\n    }\n}',
      'CAS bảo đảm giá trị check vẫn đúng khi ghi; xung đột làm đọc lại. Với invariant nhiều field, dùng transaction hoặc lock.', ['Không âm.', 'Một phép thành công.', 'Không check rồi set tách rời.']],
    ['Chuẩn hóa lock ordering', 'Viết order trả danh sách hai ID theo thứ tự tăng, với hai tham số khác nhau. Cả transfer thuận/ngược phải cùng thứ tự.',
      'fun main() {\n    println(order(9, 3))\n    println(order(3, 9))\n}', '[3, 9]\n[3, 9]',
      'fun order(a: Int, b: Int): List<Int> {\n    require(a != b)\n    return if (a < b) listOf(a, b) else listOf(b, a)\n}',
      'Đây là pure helper để audit lock ordering. Transfer thật phải dùng kết quả khi acquire locks ở mọi entry point.', ['Cùng thứ tự ở hai chiều.', 'Định nghĩa ca ID trùng.']],
  ],
  interviews: [
    ['Volatile khác AtomicInteger.incrementAndGet?', 'Volatile có visibility/ordering cho access, incrementAndGet ghép read–modify–write atomic.'],
    ['Làm sao ngăn deadlock hai locks?', 'Thống nhất thứ tự toàn phần trên mọi đường hoặc bỏ nested lock bằng owner/transaction.'],
    ['Tại sao queue vô hạn không phải backpressure?', 'Chỉ chuyển chậm sang chi phí memory và latency. Cần giới hạn và behavior explicit khi đầy.'],
  ],
  quiz: [
    choice('volatile', 'Khai báo biến đếm bằng `@Volatile` có khiến cả thao tác `count++` trở thành một thao tác nguyên tử không?', 'count++ là thao tác ghép.', [['Không', 'Còn read–modify–write cạnh tranh.'], ['Có', 'Visibility không ghép thao tác.']], [0], 'single', undefined, true),
    truth('mutex', '`Mutex` có thể bảo vệ một điều kiện liên quan nhiều thuộc tính nếu mọi nơi cập nhật đều dùng cùng khóa cho toàn bộ phần cập nhật.', true, 'Tách critical section khỏi writer khác.', 'Không bao phủ writer bỏ khóa.'),
    fill('cycle', 'Hiện tượng nhiều tác vụ giữ tài nguyên và chờ lẫn nhau thành vòng, khiến không tác vụ nào tiếp tục được, gọi là gì? Nhập thuật ngữ tiếng Anh.', 'deadlock', 'Đó là deadlock, hay bế tắc.', true),
    choice('bound', 'Mọi lệnh cần còn nguyên sau khi tiến trình bị kết thúc. Chỉ dùng hàng đợi trong bộ nhớ có đủ không?', 'Memory queue không durable.', [['Không, persist commands', 'Có thể phục hồi.'], ['Đủ nếu capacity lớn', 'Process death làm mất RAM.']], [0]),
    choice('safe', 'Những biện pháp nào giúp giữ quy tắc nhất quán khi nhiều tác vụ cùng chạy?', 'Boundary và order quyết định correctness.', [['Lock order thống nhất', 'Ngăn vòng acquire phổ biến.'], ['Atomic transaction cho invariant liên quan durable DB', 'Tránh cập nhật nửa phần.'], ['Chỉ thêm log delay', 'Không sửa race.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-invariant', 'Chương trình đọc `stock`, kiểm tra tồn kho rồi ghi `stock - n`. Nếu chỉ từng lần đọc và ghi là nguyên tử, cả quy tắc kiểm tra rồi trừ có được bảo đảm không?', 'Giá trị có thể đổi giữa hai calls.', [['Không, dùng CAS/lock/transaction', 'Bảo vệ điều kiện và write.'], ['Có, mỗi call atomic là đủ', 'Không đủ cho nhóm thao tác.']], [0], 'single', undefined, true),
    truth('retry-hang', 'Giữ khóa trong lúc chờ I/O có thể khiến nhiều tác vụ chờ lâu hơn. Nếu các tác vụ tạo thành vòng chờ tài nguyên, còn có thể xảy ra bế tắc.', true, 'Critical section kéo dài và tăng dependency.', 'Cân nhắc tách I/O.'),
    fill('retry-strategy', 'Compare-and-set được viết tắt thế nào?', 'CAS', 'Chỉ commit khi kỳ vọng khớp.', true),
    choice('retry-cancel', 'Coroutine có thể bị hủy sau khi cập nhật một trong hai hàng liên quan. Cơ chế nào ngăn cơ sở dữ liệu chỉ ghi một nửa thay đổi?', 'Bảo vệ atomicity của cả nhóm.', [['Dùng chung database transaction', 'Có rollback nếu chưa commit.'], ['Giấu trạng thái bằng cách bỏ UI error', 'Không sửa dữ liệu.']], [0]),
    choice('retry-latest', 'Giao diện chỉ cần trạng thái mới nhất và có thể bỏ qua các trạng thái trung gian. Cách xử lý luồng nào phù hợp?', 'Có thể dùng conflation nếu đúng cam kết.', [['Conflate theo semantics', 'Không tạo backlog mỗi mẫu.'], ['Queue vô hạn mọi state', 'Có thể tốn memory/latency.']], [0]),
  ],
  cards: [['atomic', 'Volatile visibility có chống mất count++?', 'Không. Cần atomic increment hoặc khóa.'], ['ordering', 'Cách tránh circular wait khi lấy nhiều khóa?', 'Toàn bộ paths dùng cùng thứ tự toàn phần hoặc thiết kế không giữ nhiều khóa cùng lúc.']],
})
