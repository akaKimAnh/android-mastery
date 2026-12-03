import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const coroutines = kotlinLesson({
  id: 'android-coroutines-structured', topic: 'coroutines', title: 'Suspend, dispatcher, Job và structured concurrency',
  level: 2, module: 'Coroutines và Flow', prerequisites: ['kotlin-inline-reified', 'android-components-lifecycle'], minutes: 60,
  overview: 'Phân biệt tạm dừng coroutine với chặn thread, rồi cấp đúng owner cho công việc bất đồng bộ.',
  assumptions: 'Kotlin/JVM dùng org.jetbrains.kotlinx:kotlinx-coroutines-core:1.10.2. runBlocking dùng cho CLI, còn Android UI dùng scope phù hợp với lifecycle.',
  objectives: ['Giải thích suspend/resume và thread.', 'Chọn launch hoặc async theo kết quả.', 'Thiết kế scope để chờ, hủy và nhận lỗi child.'],
  definitions: [
    ['Suspension', 'Tạm dừng coroutine tại điểm có thể suspend để thread làm việc khác; suspend không bảo đảm mọi đường bên trong đều suspend.'],
    ['Dispatcher', 'Thành phần context điều phối công việc. Main cho UI, Default cho CPU, IO cho thao tác blocking khi cần.'],
    ['Job và Deferred', 'Job biểu diễn vòng đời, join và cancellation. Deferred là Job có kết quả qua await.'],
  ],
  mechanism: [
    'Thread.sleep giữ thread dù gọi bên trong suspend fun; delay cho phép coroutine suspend. Với thư viện blocking, dùng withContext(dispatcherIO) ở adapter biết nguồn blocking. Dời công việc sang IO không tự làm API bên dưới có thể interrupt.',
    'launch trả Job cho thao tác không cần giá trị. join chỉ chờ kết thúc. async trả Deferred; await lấy giá trị hoặc ném lỗi. Nếu hai tác vụ độc lập, tạo cả hai trước khi await. Nếu tác vụ thứ hai phụ thuộc kết quả đầu thì viết tuần tự.',
    'coroutineScope không trả bình thường khi còn con đang chạy. Khi parent hủy, cancellation truyền xuống. Lỗi không phải cancellation của child trong scope thường làm scope hủy các con khác. await là một điểm đọc lỗi, không phải điều duy nhất khiến child failure lan truyền.',
    'Chọn owner theo vòng đời. viewModelScope thuộc dữ liệu màn hình ViewModel; lifecycle của View ngắn hơn. Nếu việc phải chạy tiếp sau màn hình, chọn owner khác hoặc cơ chế bền vững phù hợp và mô tả cách hủy.',
  ],
  examples: [
    ['Ghép hai kết quả độc lập', 'Tạo cả hai tác vụ trước khi chờ.',
      `import kotlinx.coroutines.*

suspend fun dashboard(): String = coroutineScope {
    val title = async { "Orders" }
    val count = async { delay(5); 4 }
    title.await() + ":" + count.await()
}

fun main() = runBlocking { println(dashboard()) }`, 'Orders:4',
      'Caller chỉ nhận kết quả khi cả hai tác vụ hoàn tất. Thứ tự ghép dựa trên await, không dựa vào thứ tự con chạy.'],
    ['Scope chờ child', 'Dùng một gate để kiểm thứ tự mà không suy đoán từ thời gian ngủ.',
      `import kotlinx.coroutines.*

fun main() = runBlocking {
    val ready = CompletableDeferred<Unit>()
    coroutineScope {
        launch {
            ready.await()
            println("child")
        }
        println("owner")
        ready.complete(Unit)
    }
    println("done")
}`, 'owner\nchild\ndone', 'Gate xác định thứ tự owner trước child. coroutineScope chờ child trước done.'],
  ],
  applications: [
    ['Đọc file qua API đồng bộ', 'Đặt wrapper blocking trong withContext với IO dispatcher có thể inject.', 'Thread caller UI được rảnh nhưng cần kiểm API blocking thực sự dừng thế nào khi cancel.'],
    ['Tải hai nguồn bắt buộc cho một UI state', 'Dùng async trong coroutineScope nếu hai nguồn độc lập và đều cần thành công.', 'Concurrency tăng tải và cần giới hạn. Dùng tuần tự khi có dependency hoặc chi phí thao tác nhỏ.'],
  ],
  mistakes: [
    ['Thêm suspend rồi gọi blocking code trên Main.', 'Keyword không chuyển dispatcher.', 'Dùng API suspend hợp tác hoặc adapter đảm bảo main-safety.'],
    ['Dùng scope không có owner và giữ view.', 'Tác vụ có thể sống sau UI.', 'Đặt trong lifecycle thích hợp và không capture View khi owner sống dài hơn.'],
  ],
  practices: ['Inject dispatcher khi cần thử nghiệm determinism.', 'Dùng Job của owner để hủy thay vì cờ tự phát.', 'Không runBlocking trên main thread Android.'],
  summary: ['Suspend không đồng nghĩa chạy nền.', 'Scope sở hữu vòng đời, Job đợi, Deferred cung cấp kết quả.'],
  glossary: [['Main-safe', 'Có thể gọi từ UI thread mà phần việc dài không giữ thread UI.'], ['Child failure', 'Lỗi của coroutine con ảnh hưởng scope cha theo quy tắc ownership và supervision.']],
  references: [['Android · Improve app performance with coroutines', 'https://developer.android.com/kotlin/coroutines/coroutines-adv'], ['Kotlin · Coroutine exceptions handling', 'https://kotlinlang.org/docs/exception-handling.html']],
  exercises: [
    ['Tổng từ hai kho', 'Viết total chạy hai nguồn suspend độc lập. Tổng chỉ được trả khi cả hai thành công.',
      'import kotlinx.coroutines.*\n\nfun main() = runBlocking { println(total({ delay(5); 3 }, { 8 })) }', '11',
      'suspend fun total(left: suspend () -> Int, right: suspend () -> Int): Int = coroutineScope {\n    val a = async { left() }\n    val b = async { right() }\n    a.await() + b.await()\n}',
      'Chạy trong cùng owner. Nếu một nguồn lỗi, scope hủy phần công việc còn lại.', ['Không dùng GlobalScope.', 'Tạo cả hai Deferred trước await.', 'Kiểm đường lỗi.']],
    ['Đợi biên hành động', 'Viết execute launch action trong scope và join trước khi trả.',
      'import kotlinx.coroutines.*\n\nfun main() = runBlocking {\n    execute { delay(5); println("commit") }\n    println("visible")\n}', 'commit\nvisible',
      'suspend fun execute(action: suspend () -> Unit): Unit = coroutineScope {\n    val job = launch { action() }\n    job.join()\n}',
      'join không trả kết quả action. Scope cũng đảm bảo child kết thúc; ở đây join giúp thực hành API Job.', ['Launch thuộc scope.', 'Không dùng sleep.', 'Đúng thứ tự.']],
  ],
  interviews: [
    ['suspend có tự chuyển thread?', 'Không. Bên ghi adapter quyết định chuyển context hay sử dụng API thực sự suspend.'],
    ['Job.join khác Deferred.await?', 'join chờ vòng đời. await chờ kết quả hoặc ném lỗi kết quả.'],
    ['Vì sao không async mọi thứ?', 'Nhiều thao tác có dependency, và concurrency làm tăng tải cũng như công việc hủy khi thất bại.'],
  ],
  quiz: [
    choice('blocking', 'suspend fun gọi Thread.sleep trên Main thì sao?', 'Thread.sleep giữ thread caller.', [['Main bị block', 'Không đổi dispatcher.'], ['Main tự rảnh', 'Không có suspension hợp tác.']], [0], 'single', undefined, true),
    truth('wait-owner', 'coroutineScope chờ child hoàn tất trước khi trả bình thường.', true, 'Structured scope quản lý child.', 'Child không tự tách scope.'),
    fill('await', 'Điền method của Deferred để lấy kết quả.', 'await', 'await đợi và trả giá trị hoặc ném lỗi.'),
    choice('scope', 'Hai endpoint độc lập và cần cả hai thành công. Chọn gì?', 'Đặt dưới chung parent.', [['coroutineScope với hai async', 'Lỗi thường hủy việc còn lại.'], ['Hai scope không có owner', 'Khó quản cancellation.']], [0]),
    choice('work', 'Chọn dispatcher đúng trong hai ca.', 'CPU và blocking I/O cần chọn riêng.', [['Default cho CPU nặng', 'Giữ Main nhẹ.'], ['IO cho file blocking', 'Dùng ở adapter.'], ['Main cho thao tác dài blocking', 'Có thể ngừng phản hồi.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-propagation', 'Parent bị hủy thì child thường thế nào?', 'Cancellation đi xuống quan hệ cha-con.', [['Child được yêu cầu hủy', 'Child cần hợp tác.'], ['Child tự tách', 'Không đúng cấu trúc owner.']], [0], 'single', undefined, true),
    truth('retry-value', 'join lấy kết quả T của async như await.', false, 'join chỉ chờ hoàn tất.', 'Giá trị cần await.'),
    fill('retry-context', 'Điền hàm suspend chạy block với coroutine context khác và trả kết quả.', 'withContext', 'Đưa dispatcher đến nơi biết công việc cần xử lý.'),
    choice('retry-failure', 'Child async lỗi có thể ảnh hưởng siblings trước await trong scope thường?', 'Lỗi cũng lan qua quan hệ Job.', [['Có', 'Parent có thể hủy siblings.'], ['Không', 'await không phải mọi đường propagation.']], [0]),
    choice('retry-ui', 'Nên gọi runBlocking trong handler Android UI không?', 'Nó block thread caller.', [['Không, dùng scope của owner', 'Giữ event loop không bị chặn.'], ['Có, runBlocking là nonblocking', 'Ngược với contract.']], [0]),
  ],
  cards: [['dispatcher', 'Suspend có dời Thread.sleep khỏi Main?', 'Không. Chuyển adapter blocking hoặc dùng API suspend thật.'], ['scope', 'coroutineScope chờ gì trước khi trả?', 'Chờ công việc con hoàn tất theo structured concurrency.']],
})
