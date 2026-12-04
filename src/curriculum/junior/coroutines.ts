import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const coroutines = kotlinLesson({
  id: 'android-coroutines-structured', topic: 'coroutines', title: 'Suspend, dispatcher, Job và structured concurrency',
  level: 2, module: 'Coroutines và Flow', prerequisites: ['kotlin-inline-reified', 'android-components-lifecycle'], minutes: 60,
  overview: 'Phân biệt tạm ngưng coroutine với chặn luồng. Chọn phạm vi chạy để công việc bất đồng bộ được chờ, hủy và xử lý lỗi đúng lúc.',
  assumptions: 'Kotlin/JVM dùng org.jetbrains.kotlinx:kotlinx-coroutines-core:1.10.2. runBlocking dùng cho CLI, còn Android UI dùng scope phù hợp với lifecycle.',
  objectives: ['Giải thích suspend/resume và thread.', 'Chọn launch hoặc async theo kết quả.', 'Thiết kế scope để chờ, hủy và nhận lỗi của coroutine con.'],
  definitions: [
    ['Suspension', 'Tạm dừng coroutine tại điểm có thể suspend để thread làm việc khác; suspend không bảo đảm mọi đường bên trong đều suspend.'],
    ['Dispatcher', 'Thành phần context điều phối công việc. Main cho giao diện, Default cho CPU, IO cho thao tác blocking khi cần.'],
    ['Job và Deferred', 'Job biểu diễn vòng đời, join và cancellation. Deferred là Job có kết quả qua await.'],
  ],
  mechanism: [
    'Thread.sleep giữ thread dù gọi bên trong suspend fun; delay cho phép coroutine suspend. Với thư viện blocking, dùng withContext(dispatcherIO) ở adapter biết nguồn blocking. Dời công việc sang IO không tự làm API bên dưới có thể interrupt.',
    'launch trả Job cho thao tác không cần giá trị. join chỉ chờ kết thúc. async trả Deferred; await lấy giá trị hoặc ném ngoại lệ. Nếu hai tác vụ độc lập, tạo cả hai trước khi await. Nếu tác vụ thứ hai phụ thuộc kết quả đầu thì viết tuần tự.',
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
    ['Đọc tệp qua API đồng bộ', 'Đặt wrapper blocking trong withContext với IO dispatcher có thể inject.', 'Thread caller UI được rảnh nhưng cần kiểm API blocking thực sự dừng thế nào khi cancel.'],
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
      'Chạy trong cùng owner. Nếu một nguồn lỗi, scope hủy phần công việc còn lại.', ['Không dùng GlobalScope.', 'Tạo cả hai Deferred trước await.', 'Kiểm trường hợp lỗi.']],
    ['Đợi biên hành động', 'Viết execute launch action trong scope và join trước khi trả.',
      'import kotlinx.coroutines.*\n\nfun main() = runBlocking {\n    execute { delay(5); println("commit") }\n    println("visible")\n}', 'commit\nvisible',
      'suspend fun execute(action: suspend () -> Unit): Unit = coroutineScope {\n    val job = launch { action() }\n    job.join()\n}',
      'join không trả kết quả action. Scope cũng đảm bảo child kết thúc; ở đây join giúp thực hành API Job.', ['Launch thuộc scope.', 'Không dùng sleep.', 'Đúng thứ tự.']],
  ],
  interviews: [
    ['suspend có tự chuyển thread?', 'Không. Bên ghi adapter quyết định chuyển context hay sử dụng API thực sự suspend.'],
    ['Job.join khác Deferred.await?', 'join chờ vòng đời. await chờ kết quả hoặc ném ngoại lệ kết quả.'],
    ['Vì sao không async mọi thứ?', 'Nhiều thao tác có dependency, và concurrency làm tăng tải cũng như công việc hủy khi thất bại.'],
  ],
  quiz: [
    choice('blocking', 'Một hàm `suspend` gọi `Thread.sleep()` khi chạy trên luồng chính. Điều gì xảy ra với luồng chính?', 'Thread.sleep giữ thread caller.', [['Main bị block', 'Không đổi dispatcher.'], ['Main tự rảnh', 'Không có suspension hợp tác.']], [0], 'single', undefined, true),
    truth('wait-owner', 'Trong trường hợp hoàn tất bình thường, `coroutineScope` chỉ trả về sau khi các coroutine con chạy xong.', true, 'Structured scope quản lý child.', 'Child không tự tách scope.'),
    fill('await', 'Phương thức nào đợi và lấy kết quả từ một `Deferred`? Nhập tên phương thức.', ['await', 'await()'], '`await()` trả về giá trị khi có kết quả hoặc ném ngoại lệ nếu công việc thất bại.'),
    choice('scope', 'Cần gọi hai API độc lập song song. Nếu một lời gọi lỗi, muốn hủy lời gọi còn lại. Cách tổ chức coroutine nào phù hợp?', 'Đặt dưới chung parent.', [['coroutineScope với hai async', 'Lỗi thường hủy việc còn lại.'], ['Hai scope không có owner', 'Khó quản cancellation.']], [0]),
    choice('work', 'Dispatcher nào phù hợp với từng loại công việc sau? Chọn tất cả cách ghép đúng.', 'CPU và blocking I/O cần chọn riêng.', [['`Dispatchers.Default` cho tính toán nặng trên CPU', 'Giữ Main nhẹ.'], ['`Dispatchers.IO` cho thao tác tệp chặn luồng', 'Dùng ở adapter.'], ['`Dispatchers.Main` cho thao tác chặn luồng kéo dài', 'Có thể ngừng phản hồi.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-propagation', 'Nếu coroutine cha bị hủy, điều gì xảy ra với coroutine con thuộc cùng cây `Job`?', 'Cancellation đi xuống quan hệ cha-con.', [['Child được yêu cầu hủy', 'Child cần hợp tác.'], ['Child tự tách', 'Không đúng cấu trúc owner.']], [0], 'single', undefined, true),
    truth('retry-value', 'Giống `await()`, hàm `join()` trả về giá trị `T` mà `async` tính được.', false, 'join chỉ chờ hoàn tất.', 'Giá trị cần await.'),
    fill('retry-context', 'Hàm `suspend` nào chạy một khối mã với coroutine context được chỉ định rồi trả kết quả của khối đó? Nhập tên hàm.', ['withContext', 'withContext()'], 'Đưa dispatcher đến nơi biết công việc cần xử lý.'),
    choice('retry-failure', 'Trong `coroutineScope` thông thường, lỗi ở coroutine con tạo bằng `async` có thể khiến các coroutine anh em bị hủy trước khi gọi `await()` không?', 'Lỗi cũng lan qua quan hệ Job.', [['Có', 'Parent có thể hủy các coroutine anh em.'], ['Không', 'await không phải mọi đường propagation.']], [0]),
    choice('retry-ui', 'Trong callback xử lý nút bấm trên Android, có nên dùng `runBlocking` để chờ công việc dài hoàn tất không?', 'Nó chặn luồng caller.', [['Không, dùng scope của owner', 'Giữ event loop không bị chặn.'], ['Có, runBlocking là nonblocking', 'Ngược với contract.']], [0]),
  ],
  cards: [['dispatcher', 'Suspend có dời Thread.sleep khỏi Main?', 'Không. Chuyển adapter blocking hoặc dùng API suspend thật.'], ['scope', 'coroutineScope chờ gì trước khi trả?', 'Chờ công việc con hoàn tất theo structured concurrency.']],
})
