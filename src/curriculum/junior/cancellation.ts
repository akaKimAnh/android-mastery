import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const cancellation = kotlinLesson({
  id: 'android-coroutines-cancel-mutex', topic: 'coroutines', title: 'Cancellation, supervision và Mutex',
  level: 2, module: 'Coroutines và Flow', prerequisites: ['android-coroutines-structured'], minutes: 65,
  overview: 'Hủy công việc nhất quán, cô lập lỗi độc lập và bảo vệ thao tác đọc–sửa–ghi qua nhiều coroutine.',
  assumptions: 'Kotlin/JVM với org.jetbrains.kotlinx:kotlinx-coroutines-core:1.10.2. Các ví dụ khóa quyền truy cập trong phạm vi một tiến trình.',
  objectives: ['Hợp tác với cancellation và cleanup.', 'Phân biệt coroutineScope, supervisorScope, try/catch và handler.', 'Bảo vệ critical section bằng Mutex hoặc primitive atomic phù hợp.'],
  definitions: [
    ['Cooperative cancellation', 'Job báo hủy nhưng công việc cần suspension point hỗ trợ cancellation hoặc kiểm ensureActive.'],
    ['Supervisor', 'Scope/Job cho phép lỗi của child trực tiếp không tự hủy siblings. Parent cancellation vẫn đi xuống; lỗi vẫn cần xử lý.'],
    ['Mutex', 'Khóa mutual exclusion cho coroutine, chờ lock theo cơ chế suspend. Mutex kotlinx.coroutines không reentrant.'],
  ],
  mechanism: [
    'CancellationException là tín hiệu control flow. Không biến nó thành failure nghiệp vụ bằng catch Exception chung. Xử lý lỗi cụ thể hoặc rethrow cancellation. Cleanup đồng bộ trong finally; chỉ dùng withContext(NonCancellable) ngắn khi cleanup thực sự cần suspend.',
    'Vòng CPU dài có thể không có suspension point. Kiểm ensureActive hoặc yield theo nhịp hợp lý. Khi fail từ một child trong scope thường, catch ở biên coroutineScope. Với supervisorScope, lỗi của async child được đọc qua await; mỗi launch child cần đường handle suitable. Handler dùng cho uncaught exception, không hồi sinh coroutine đã lỗi.',
    'Đọc size rồi ghi size + 1 là hai bước logic; có thể interleave giữa coroutine. Mutex.withLock bảo vệ toàn bộ đoạn cần atomic nếu mọi writer dùng cùng khóa. Việc chờ khóa suspend không chặn thread, nhưng giữ khóa khi thực hiện network vẫn làm các writer khác phải chờ.',
    'Dùng atomic primitive cho phép cập nhật đơn giản một giá trị, Mutex cho invariant qua nhiều giá trị. Cả hai xử lý phạm vi in-process. Dữ liệu bền vững hoặc cross-process cần transaction hay cơ chế backend phù hợp.',
  ],
  examples: [
    ['Hủy có cleanup', 'Gate bảo đảm child đã bắt đầu trước khi owner hủy.',
      `import kotlinx.coroutines.*

fun main() = runBlocking {
    val started = CompletableDeferred<Unit>()
    val job = launch {
        try {
            println("started")
            started.complete(Unit)
            awaitCancellation()
        } finally {
            println("closed")
        }
    }
    started.await()
    job.cancelAndJoin()
    println("owner")
}`, 'started\nclosed\nowner', 'cancelAndJoin chờ cleanup. Không cần dùng delay để đoán child đã chạy.'],
    ['Counter atomic qua Mutex', 'Hai coroutine cập nhật counter dưới cùng mutex.',
      `import kotlinx.coroutines.*
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

fun main() = runBlocking {
    val mutex = Mutex()
    var total = 0
    coroutineScope {
        repeat(2) {
            launch(Dispatchers.Default) {
                repeat(50) { mutex.withLock { total += 1 } }
            }
        }
    }
    println(total)
}`, '100', 'Mutex giữ đọc/sửa/ghi cùng critical section. Scope hoàn tất tạo biên quan sát trước khi in.'],
    ['Lỗi child không làm mất kết quả độc lập', 'Hai child trong supervisorScope, xử lý lỗi dự kiến từ một Deferred.',
      `import kotlinx.coroutines.*

fun main() = runBlocking {
    supervisorScope {
        val failed = async<Int> { error("missing") }
        val independent = async { 8 }
        val result = try { failed.await() } catch (_: IllegalStateException) { -1 }
        println(result)
        println(independent.await())
    }
}`, '-1\n8', 'Supervisor cho phép independent tiếp tục. await lỗi vẫn phải xử lý có chủ đích.'],
  ],
  applications: [
    ['Người dùng rời màn hình đang tải', 'Cancel theo owner và bảo toàn CancellationException.', 'Nếu API blocking không interruptible, tác vụ có thể chưa dừng ngay. Kiểm cách thư viện đóng request.'],
    ['Các thẻ dashboard có dữ liệu độc lập', 'Supervise khi UI chấp nhận một phần, mỗi child trả trạng thái lỗi riêng.', 'Kết quả từng phần đòi state rõ hơn. Dùng scope thường nếu tất cả required để nhất quán.'],
  ],
  mistakes: [
    ['runCatching bọc tác vụ suspend và biến mọi lỗi thành UI error.', 'CancellationException bị coi như lỗi nghiệp vụ.', 'Catch lỗi cụ thể hoặc rethrow cancellation trước khi mapping.'],
    ['Khóa một nửa cập nhật shared state.', 'Có đường ghi khác bỏ qua mutex.', 'Đưa state và mọi thao tác vào cùng owner hoặc dùng primitive atomic.'],
  ],
  practices: ['Test cancellation trước và trong tác vụ.', 'Giữ critical section ngắn, ghi rõ thứ tự lấy nhiều khóa.', 'Đừng dùng supervisor để né việc xử lý exception.'],
  summary: ['Hủy là hợp tác và cleanup phải kiểm được.', 'Supervisor cô lập child failure; cancellation từ cha vẫn lan.', 'Mutex giữ invariant trong critical section.'],
  glossary: [['NonCancellable', 'Job context đặc biệt để cleanup suspend ngắn khi đang bị hủy.'], ['Critical section', 'Đoạn thao tác cần được cô lập khỏi các cập nhật đồng thời khác.']],
  references: [['Kotlin Coroutine exceptions handling', 'https://kotlinlang.org/docs/exception-handling.html'], ['Kotlin Shared mutable state and concurrency', 'https://kotlinlang.org/docs/shared-mutable-state-and-concurrency.html']],
  exercises: [
    ['Xác nhận lỗi không che hủy', 'Viết readOrFallback. IllegalStateException trả -1; CancellationException được ném tiếp.',
      'import kotlinx.coroutines.*\n\nfun main() = runBlocking {\n    println(readOrFallback { error("bad") })\n    try { readOrFallback { throw CancellationException("owner") } }\n    catch (_: CancellationException) { println("cancelled") }\n}', '-1\ncancelled',
      'suspend fun readOrFallback(read: suspend () -> Int): Int = try {\n    read()\n} catch (error: CancellationException) {\n    throw error\n} catch (_: IllegalStateException) {\n    -1\n}',
      'Catch cancellation trước vì hierarchy JVM có thể khớp nhóm IllegalStateException. Bảo toàn tín hiệu owner.', ['Fallback chỉ cho lỗi đã mô tả.', 'Cancellation đi ra ngoài.', 'Success giữ nguyên.']],
    ['Chốt số lượt duyệt', 'Viết Tally với suspend add và read dùng cùng mutex, tăng đúng 2 lần qua hai job con.',
      'import kotlinx.coroutines.*\nimport kotlinx.coroutines.sync.Mutex\nimport kotlinx.coroutines.sync.withLock\n\nfun main() = runBlocking {\n    val tally = Tally()\n    coroutineScope { repeat(2) { launch(Dispatchers.Default) { tally.add() } } }\n    println(tally.read())\n}', '2',
      'class Tally {\n    private val mutex = Mutex()\n    private var count = 0\n    suspend fun add() { mutex.withLock { count++ } }\n    suspend fun read(): Int = mutex.withLock { count }\n}',
      'Đọc và ghi đều tuân cùng lock. Không cho caller chỉnh count.', ['Cùng một khóa.', 'Không mở state mutable.', 'Kết quả đúng sau join scope.']],
  ],
  interviews: [
    ['CancellationException có được chuyển UI error không?', 'Thông thường đây là tín hiệu owner hủy. Rethrow trước khi map lỗi công việc.'],
    ['Supervisor có tự xử lý lỗi không?', 'Không. Nó đổi cách child failure ảnh hưởng siblings; await/catch/handler phù hợp vẫn cần.'],
    ['Mutex khác synchronized trong coroutine ở đâu?', 'Khi chờ Mutex, coroutine suspend. synchronized giữ/chặn thread theo monitor JVM; không dùng suspend trong critical section monitor theo cách tùy ý.'],
  ],
  quiz: [
    choice('cancellation', 'Catch rộng nhận CancellationException. Chọn xử lý cơ bản.', 'Cancellation là tín hiệu control flow.', [['Ném lại', 'Để owner thấy cancellation.'], ['Chuyển thành 0 thành công', 'Che trạng thái công việc bị hủy.']], [0], 'single', undefined, true),
    truth('cooperation', 'CPU loop không suspend luôn dừng lập tức khi Job.cancel.', false, 'Vòng tính cần kiểm hợp tác.', 'API cancellation không cưỡng bức dừng thread.'),
    fill('lock', 'Điền tên loại khóa coroutine trong kotlinx.coroutines.sync dùng cho mutual exclusion.', 'Mutex', 'Mutex làm nhường thread khi phải chờ.'),
    choice('supervisor', 'Child nào phù hợp tách lỗi trong supervisorScope?', 'Cô lập khi kết quả independent.', [['Các thẻ kết quả có thể hiển thị từng phần', 'Lỗi một thẻ không làm mất thẻ khác.'], ['Tất cả cần thành công trong cùng transaction', 'Không nên bỏ qua failure của một bước.']], [0]),
    choice('critical', 'Áp Mutex thế nào cho count++?', 'Giữ cả đọc, cộng, ghi.', [['Bọc toàn bộ phép tăng', 'Tránh cập nhật ghi đè.'], ['Chỉ bọc đọc rồi ghi ngoài lock', 'Vẫn có interleave.']], [0]),
  ],
  retry: [
    choice('retry-parent', 'Parent hủy supervisorScope thì sao?', 'Supervision không cắt cancellation từ cha.', [['Con phải hủy theo scope', 'Owner cancellation vẫn áp dụng.'], ['Mọi con luôn bỏ việc hủy', 'Supervisor chỉ đổi hướng lan lỗi child.']], [0], 'single', undefined, true),
    truth('retry-lock', 'Mutex kotlinx.coroutines tự hỗ trợ reentrancy khi cùng coroutine lock lại.', false, 'Mutex không reentrant.', 'Cần tránh lấy lại khóa khi đã giữ.'),
    fill('retry-join', 'Điền hàm Job gửi cancel và đợi hoàn tất.', 'cancelAndJoin', 'Hữu ích để test cleanup hoàn tất.'),
    choice('retry-handler', 'CoroutineExceptionHandler là cách tiếp tục một coroutine đã fail không?', 'Handler xử lý uncaught exception sau thất bại.', [['Không', 'Coroutine đã kết thúc với lỗi.'], ['Có, sẽ resume tại dòng throw', 'Không có cơ chế phục hồi đó.']], [0]),
    choice('retry-loop', 'Vòng thuật toán CPU dài đáp ứng hủy bằng cách nào?', 'Chèn cancellation checks có nhịp.', [['ensureActive() định kỳ', 'Ném CancellationException khi owner đã hủy.'], ['catch Throwable và tiếp tục', 'Có thể nuốt tín hiệu hủy.']], [0]),
  ],
  cards: [['cancel', 'Làm gì nếu catch nhận CancellationException?', 'Rethrow hoặc xử lý cleanup rồi bảo toàn cancellation.'], ['supervise', 'Supervisor bảo đảm gì?', 'Lỗi child trực tiếp không tự hủy siblings. Owner cancellation vẫn đi xuống.']],
})
