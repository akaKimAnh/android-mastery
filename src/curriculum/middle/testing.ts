import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const androidTests = kotlinLesson({
  id: 'android-testing-behavior', topic: 'testing', title: 'Kiểm thử Android với Unit Test, Integration Test và UI Test',
  level: 3, module: 'Kiến trúc và kiểm thử', prerequisites: ['android-udf-di', 'android-room-and-storage', 'android-coroutines-cancel-mutex'], minutes: 65,
  overview: 'Chọn loại kiểm thử theo lỗi bạn muốn phát hiện. Dùng fake phù hợp và kiểm soát thời gian coroutine để bài kiểm thử lặp lại được.',
  assumptions: 'Ví dụ virtual-time dùng kotlinx-coroutines-test:1.10.2 và Kotlin/JVM. Test UI/Room cần AndroidX Test hoặc môi trường Android phù hợp cùng schema đã export.',
  objectives: ['Phân biệt unit, integration và UI behavior.', 'Chọn fake hoặc mock, kiểm kết quả thay vì nội bộ khi phù hợp.', 'Dùng scheduler ảo và kiểm Room migration từ dữ liệu cũ.'],
  definitions: [
    ['Fake', 'Implementation đơn giản nhưng có hành vi theo cam kết của API, ví dụ repository in-memory giữ dữ liệu.'],
    ['Mock', 'Test double dùng điều khiển hoặc kiểm tương tác theo expectation; hữu ích khi chính tương tác là contract.'],
    ['Virtual time', 'Test scheduler kiểm lịch coroutine và delay mà không phải chờ đồng hồ thật cho dispatchers cùng scheduler.'],
  ],
  mechanism: [
    'Unit test xác minh logic một owner với dependencies nhỏ. Integration test xác minh các phần thật hoạt động cùng nhau như DAO + DB + repository. UI test xác minh hành trình qua semantics, điều hướng và nhập liệu; chọn ít luồng có rủi ro cao thay vì lặp mọi unit case.',
    'Fake giúp chạy behavior đa bước và retry qua state in-memory. Mock hợp nếu phải chắc chỉ gửi một side effect hoặc xác minh tham số của external boundary. Test chỉ verify chuỗi implementation nội bộ sẽ giòn khi refactor mà behavior không đổi.',
    'runTest tạo scope test. Với StandardTestDispatcher, coroutine mới được xếp lịch; dùng runCurrent cho việc ở thời điểm hiện tại và advanceUntilIdle khi muốn xử lý mọi việc được schedule. Inject dispatchers cùng testScheduler; chuyển sang IO thực sẽ không được skip delay bởi scheduler test.',
    'Migration test không bắt đầu từ fresh install bản mới. Tạo DB version cũ có schema đã export, chèn fixture, chạy migration với MigrationTestHelper và đọc dữ liệu sau đó. Kiểm constraints/indices và test mọi đường từ các version còn hỗ trợ lên đích.',
  ],
  examples: [
    ['Fake kiểm lỗi thiếu dữ liệu', 'Test state theo cam kết của API, không mock chuỗi lời gọi.',
      `interface Store { fun find(id: Int): String? }
class InMemory(private val values: Map<Int, String>) : Store {
    override fun find(id: Int) = values[id]
}
fun label(store: Store, id: Int) = store.find(id) ?: "Missing"

fun main() {
    val store = InMemory(mapOf(1 to "Lab"))
    check(label(store, 1) == "Lab")
    check(label(store, 2) == "Missing")
    println("passed")
}`, 'passed', 'Fixture tái lập cả found/missing. check ném ngoại lệ nếu behavior sai, không in passed vô điều kiện.'],
    ['Delay kiểm bằng thời gian ảo', 'Thêm kotlinx-coroutines-test:1.10.2 vào classpath luyện tập.',
      `import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.delay
import kotlinx.coroutines.test.runTest

suspend fun load(): String { delay(5_000); return "Ready" }

@OptIn(ExperimentalCoroutinesApi::class)
fun main() = runTest {
    val value = load()
    check(value == "Ready")
    check(testScheduler.currentTime == 5_000L)
    println("virtual ms=" + testScheduler.currentTime)
}`, 'virtual ms=5000', 'Coroutine dùng test scheduler. Giá trị virtual đạt 5000 mà không dựa vào ngủ thread 5 giây.'],
  ],
  applications: [
    ['Nhiều ca reducers và policy retry', 'Unit test thuần với fake và deterministic inputs.', 'Không bao phủ integration với framework. Dùng vài test integration cho chỗ giao quan trọng.'],
    ['Rủi ro mất dữ liệu lúc nâng cấp', 'Integration migration test trên database fixture thật.', 'Tốn thiết bị và thời gian hơn unit. Giá trị cao vì lỗi ở schema và data được quan sát.'],
  ],
  mistakes: [
    ['Thread.sleep để đợi coroutine trong test.', 'Phụ thuộc scheduling và làm suite chậm/flaky.', 'Dùng scheduler ảo hoặc tín hiệu gate xác định.'],
    ['Mock DAO và tuyên bố đã kiểm SQL migration.', 'Mock không thực hiện SQLite schema transition.', 'Dùng Room DB và fixture phiên bản cũ.'],
  ],
  practices: ['Test trường hợp lỗi/cancellation và ordering có ý nghĩa.', 'Ưu tiên query semantics trong UI test.', 'Đánh dấu rõ test fake chỉ kiểm phạm vi nào.'],
  summary: ['Chọn tầng test theo rủi ro.', 'Fakes phù hợp behavior; mock dành cho contract tương tác.', 'Migration cần DB cũ; virtual time cần scheduler chung.'],
  glossary: [['Instrumentation', 'Test chạy với Android framework qua runner trên thiết bị/emulator.'], ['Flaky test', 'Test pass/fail không ổn định dù code và input mục tiêu không đổi.']],
  references: [['Android Fundamentals of testing', 'https://developer.android.com/training/testing/fundamentals'], ['Android Testing coroutines', 'https://developer.android.com/kotlin/coroutines/test'], ['Android Room migrations', 'https://developer.android.com/training/data-storage/room/migrating-db-versions']],
  exercises: [
    ['Fake kiểm retry đúng giới hạn', 'Viết retryOnce gọi fetch, bắt IllegalStateException đúng một lần rồi thử lại. Kiểm fake lần đầu lỗi, lần hai success.',
      'fun main() {\n    var calls = 0\n    val result = retryOnce {\n        calls++\n        if (calls == 1) error("temporary") else "ok"\n    }\n    check(result == "ok")\n    check(calls == 2)\n    println("passed")\n}', 'passed',
      'fun retryOnce(fetch: () -> String): String = try { fetch() } catch (_: IllegalStateException) { fetch() }',
      'Đây là scope minh họa. Cần thêm ca hai lần đều lỗi và không retry lỗi khác.', ['Assert kết quả.', 'Assert đúng giới hạn calls.', 'Không catch Throwable.']],
    ['Kiểm boundary ảo', 'Viết loadAfter đợi 350 ms rồi trả Ready. Bản test dùng virtual clock kiểm đúng tick.',
      'import kotlinx.coroutines.ExperimentalCoroutinesApi\nimport kotlinx.coroutines.delay\nimport kotlinx.coroutines.test.runTest\n\n@OptIn(ExperimentalCoroutinesApi::class)\nfun main() = runTest {\n    check(loadAfter() == "Ready")\n    check(testScheduler.currentTime == 350L)\n    println("passed")\n}', 'passed',
      'suspend fun loadAfter(): String { delay(350); return "Ready" }',
      'Không đặt delay trong Dispatchers.IO thực. Test xác minh contract chiều thời gian.', ['Virtual time bằng 350.', 'Result đúng.', 'Không sleep real time.']],
  ],
  interviews: [
    ['Fake nào tốt hơn mock khi kiểm trạng thái qua nhiều bước?', 'Fake repository với semantics tối thiểu để observe state và cho input/retry tái lập.'],
    ['Vì sao virtual delay không skip ở Dispatchers.IO thực?', 'Nó không chạy trên TestDispatcher dùng testScheduler. Cần inject dispatcher.'],
    ['Migration test cần dữ liệu gì?', 'Schema và row fixture từ từng version hỗ trợ, rồi assert schema đích và giữ dữ liệu.'],
  ],
  quiz: [
    choice('migration', 'Dùng mock DAO để kiểm tra lời gọi có chứng minh được migration thật của SQLite giữ nguyên dữ liệu không?', 'Cần DB thật với schema phiên bản cũ.', [['Không', 'Mock không chạy SQL migration.'], ['Có, vì method được verify', 'Không xác minh schema/dữ liệu.']], [0], 'single', undefined, true),
    truth('real-io', '`runTest` tự bỏ qua mọi `delay` dù coroutine chạy trên `Dispatchers.IO` thật.', false, 'Chỉ scheduler test quản thời gian ảo.', 'Inject TestDispatcher cùng scheduler.'),
    fill('virtual', 'Hàm tạo bài kiểm thử coroutine nào cho phép chạy mã `suspend` và kiểm soát thời gian ảo? Nhập tên hàm.', ['runTest', 'runTest()'], 'Chạy và kiểm theo testScheduler.'),
    choice('fake', 'Bạn cần một repository thay thế có thể ghi vào map trong bộ nhớ và đọc lại dữ liệu đó trong test. Đây là loại đối tượng kiểm thử nào?', 'Implementation đơn giản thực thi contract.', [['Fake', 'Có behavior theo dữ liệu.'], ['Chỉ verify method names', 'Không mô hình hóa trạng thái.']], [0]),
    choice('ui', 'Những hành vi nào phù hợp để kiểm tra bằng UI test?', 'UI test kiểm tương tác từ người dùng qua semantics.', [['Điều hướng sau click', 'Hành trình UI.'], ['Nhãn accessibility', 'Semantics.'], ['Mọi phép toán cộng trong domain', 'Phù hợp unit test hơn.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-migration', 'Tạo một cơ sở dữ liệu mới ở phiên bản 3 thành công. Kết quả đó đã đủ để xác nhận migration từ phiên bản 2 lên 3 chưa?', 'Fresh install không chạy migration cũ.', [['Không, phải mở DB v2 có dữ liệu', 'Test chuyển schema thật.'], ['Đủ, cả hai có version cuối 3', 'Không biết path nâng cấp.']], [0], 'single', undefined, true),
    truth('retry-fake', 'Một fake repository có thể thay repository thật trong test mà không cần gọi mạng.', true, 'Fake giữ nguyên cam kết của API test cần.', 'Không chứng minh network integration.'),
    fill('retry-scheduler', 'API nào đẩy thời gian ảo để chạy các tác vụ đang chờ đến khi bộ lập lịch kiểm thử không còn việc? Nhập tên hàm.', ['advanceUntilIdle', 'advanceUntilIdle()'], 'Dùng khi muốn drain các task ảo đã schedule.'),
    choice('retry-wait', 'Bài kiểm thử lúc qua lúc lỗi vì phải đợi một coroutine thực sự bắt đầu. Cách nào chờ đúng tín hiệu bắt đầu thay vì đoán thời gian?', 'Dùng tín hiệu rõ hoặc runCurrent.', [['CompletableDeferred báo bắt đầu', 'Đợi sự kiện thay đồng hồ.'], ['Tăng Thread.sleep không đổi cơ chế', 'Có thể tiếp tục flaky.']], [0]),
    choice('retry-mock', 'Trong tình huống nào việc kiểm tra đối số của một lời gọi qua mock giúp xác minh cam kết quan trọng?', 'Tương tác là contract user/dependency.', [['Đảm bảo request có cùng idempotency key qua retry', 'Chi tiết ảnh hưởng tính đúng.'], ['Buộc gọi private helper theo thứ tự bất kể output', 'Test giòn theo implementation.']], [0]),
  ],
  cards: [['strategy', 'Unit, integration và UI test khác phạm vi nào?', 'Logic một owner, phối hợp các phần thật, và hành trình người dùng.'], ['clock', 'runTest skip delay của dispatcher nào?', 'Các coroutine chạy trên dispatcher dùng testScheduler tương ứng.']],
})
