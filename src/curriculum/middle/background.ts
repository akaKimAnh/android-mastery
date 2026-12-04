import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const background = kotlinLesson({
  id: 'android-background-work-selection', topic: 'background', title: 'WorkManager, foreground service và AlarmManager',
  level: 3, module: 'Dữ liệu bền vững', prerequisites: ['android-offline-first-sync', 'android-coroutines-cancel-mutex'], minutes: 65,
  overview: 'Chọn cơ chế chạy nền theo thời điểm cần chạy, yêu cầu phục hồi sau khi tiến trình bị dừng và những gì người dùng cần thấy.',
  assumptions: 'Ví dụ Android dùng androidx.work:work-runtime:2.12.0 với JVM target 17. Kiểm targetSdk và tài liệu trước khi phát hành: Android 12 giới hạn khởi động FGS từ nền, Android 14 yêu cầu khai báo loại/quyền tương ứng cho nhiều FGS. Hành vi exact alarms phụ thuộc quyền và phiên bản.',
  objectives: ['Phân biệt công việc UI, deferrable persistent, foreground và alarm.', 'Thiết kế unique work, constraints và retry.', 'Nêu giới hạn background/FGS và lựa chọn fallback.'],
  definitions: [
    ['WorkManager', 'Lập lịch công việc bền vững, có constraints, backoff và lifecycle độc lập với UI. Không bảo đảm chạy đúng một thời điểm theo đồng hồ.'],
    ['Foreground service', 'Service hiển thị công việc người dùng nhận biết, với notification và ràng buộc loại/quyền.'],
    ['AlarmManager', 'Lập lịch event theo đồng hồ hệ thống; exact alarm dành cho nhu cầu chính xác thực sự và có điều kiện quyền áp dụng.'],
  ],
  mechanism: [
    'Nếu công việc chỉ sống cùng màn hình, coroutine scope của owner đủ. Nếu có thể trì hoãn nhưng cần tiếp tục sau khi UI mất hoặc app restart, WorkManager phù hợp với constraints. Đừng dùng nó làm timer đếm ngược chính xác từng giây.',
    'Unique work với ExistingWorkPolicy.KEEP giữ một yêu cầu pending/running cùng tên. Đây là dedup scheduler, không biến tác vụ network thành đúng một hiệu ứng. Worker có thể bị dừng rồi chạy lại; outbox, transaction và idempotency key vẫn cần.',
    'Result.retry dùng cho lỗi tạm thời có thể phục hồi; Result.failure cho input lỗi vĩnh viễn. Backoff tránh hot loop. Worker hủy theo hệ thống, cần cleanup và không nuốt cancellation. Lưu payload lớn trong DB/file; input Data chỉ nên có ID và tham số nhỏ.',
    'Foreground service dành cho hoạt động ongoing dễ nhận biết, như phát media hoặc tác vụ trực tiếp phù hợp contract. Khởi động từ nền có nhiều hạn chế tùy target/version. AlarmManager cho trigger đúng giờ khi đủ quyền; công việc follow-up dài có thể lập lịch lại qua WorkManager. Không dùng alarm lặp chính xác như cách thay thế policy hệ thống.',
  ],
  examples: [
    ['Đặt unique work có network constraint', 'Trong ứng dụng Android có WorkManager, inject worker factory phù hợp nếu cần dependency. Ví dụ chỉ đưa key để worker đọc outbox.',
      `import android.content.Context
import androidx.work.*

class AuditWorker(context: Context, args: WorkerParameters) : CoroutineWorker(context, args) {
    override suspend fun doWork(): Result {
        val batch = inputData.getString("batch") ?: return Result.failure()
        return if (batch.isBlank()) Result.failure() else Result.success()
    }
}

fun enqueueAudit(context: Context, batch: String) {
    val constraints = Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build()
    val request = OneTimeWorkRequestBuilder<AuditWorker>()
        .setConstraints(constraints)
        .setInputData(workDataOf("batch" to batch))
        .build()
    WorkManager.getInstance(context).enqueueUniqueWork("audit-" + batch, ExistingWorkPolicy.KEEP, request)
}`, 'Khi chưa có mạng, request chờ constraint. Cùng batch được giữ một work pending theo KEEP. Worker mẫu xác minh input, chưa gửi mạng.',
      'Tên work digital chỉ theo audit batch. Khi thêm upload, đọc outbox và gửi idempotent; không suy scheduler dedup hiệu ứng server.', 'android'],
    ['Phân loại lỗi của worker', 'Mô phỏng decision trước khi map sang Result.retry/failure/success.',
      `enum class SyncResult { OK, OFFLINE, BAD_DATA }

fun policy(result: SyncResult, attempt: Int): String = when (result) {
    SyncResult.OK -> "success"
    SyncResult.BAD_DATA -> "failure"
    SyncResult.OFFLINE -> if (attempt < 3) "retry" else "failure"
}

fun main() {
    println(policy(SyncResult.OFFLINE, 1))
    println(policy(SyncResult.BAD_DATA, 0))
    println(policy(SyncResult.OK, 0))
}`, 'retry\nfailure\nsuccess',
      'Lỗi input không retry vô ích. Giới hạn 3 là contract mẫu và nên kết hợp lưu trạng thái quan sát được.'],
  ],
  applications: [
    ['Đồng bộ note khi mạng trở lại', 'WorkManager + constraints + outbox, cho phép scheduler chọn lúc chạy.', 'Có thể trễ do pin và hạn chế hệ thống. UI cần hiển thị pending.'],
    ['Báo thức người dùng đặt theo giờ', 'Dùng AlarmManager nếu cần đúng giờ và app đủ điều kiện. Khi quyền thiếu, có fallback rõ.', 'Exact alarm tốn pin và chịu permission/restrictions; hầu hết sync không nên dùng.'],
  ],
  mistakes: [
    ['Dùng FGS như cách chạy vô hạn ở nền.', 'FGS có yêu cầu hành vi, loại, permission và notification.', 'Đánh giá workload, chọn owner hoặc WorkManager; kiểm target Android của ứng dụng.'],
    ['Cho rằng Result.retry không thể lặp effect.', 'WorkManager có thể gọi lại doWork sau lỗi hoặc dừng.', 'Dùng idempotency key và log/ack rõ.'],
  ],
  practices: ['Test constraint đổi, doWork bị hủy và restart.', 'Chọn tên unique liên quan đúng scope tài nguyên.', 'Diễn giải downtime hoặc pending cho người dùng khi cần.'],
  summary: ['Scope UI cho việc ngắn, WorkManager cho deferrable persistent.', 'FGS và exact alarm có nghĩa sản phẩm và giới hạn hệ thống riêng.'],
  glossary: [['Backoff', 'Tăng khoảng đợi giữa các lần gửi lại theo policy.'], ['Constraint', 'Điều kiện cần thỏa trước khi scheduler được phép chạy work.']],
  references: [['Android Task scheduling', 'https://developer.android.com/develop/background-work/background-tasks/persistent'], ['Android FGS background restrictions', 'https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start'], ['Android Schedule alarms', 'https://developer.android.com/develop/background-work/services/alarms/schedule']],
  exercises: [
    ['Phân loại upload', 'Viết action trả failure cho lỗi input 400; retry cho 429 và 5xx khi lần thử chưa qua 2; success cho 2xx; các ca khác failure.',
      'fun main() {\n    println(action(503, 1))\n    println(action(503, 3))\n    println(action(400, 0))\n    println(action(201, 0))\n}', 'retry\nfailure\nfailure\nsuccess',
      'fun action(code: Int, attempt: Int): String = when {\n    code in 200..299 -> "success"\n    (code == 429 || code in 500..599) && attempt in 0..2 -> "retry"\n    else -> "failure"\n}',
      'Đây là policy mẫu cho server hỗ trợ các điều kiện retry. Với 429 còn tôn trọng header Retry-After.', ['Không retry 400.', 'Giới hạn attempt.', 'Phân biệt success.']],
    ['Đặt key cho từng tài khoản', 'Viết name ghép prefix sync và mã tài khoản chỉ chấp nhận chữ/số ASCII. Mỗi tài khoản có một tên unique riêng.',
      'fun main() {\n    println(name("A1"))\n    println(name("B2"))\n}', 'sync-A1\nsync-B2',
      'fun name(account: String): String {\n    require(account.matches(Regex("[A-Za-z0-9]+")))\n    return "sync-" + account\n}',
      'Unique name theo scope tài khoản, tránh KEEP ngăn tài khoản khác đồng bộ. Không đưa token nhạy cảm vào tên.', ['ID hợp lệ khác nhau tạo key khác.', 'Reject blank và ký tự ngoài rule.', 'Không dùng token làm key.']],
  ],
  interviews: [
    ['WorkManager có bảo đảm chạy đúng 08:00 không?', 'Không cho precise wall clock. Dùng alarm phù hợp nếu yêu cầu đúng giờ và đủ điều kiện.'],
    ['Unique work đủ để bảo toàn effect một lần chưa?', 'Không. Nó loại request scheduler trùng theo policy, không bảo đảm server effect exactly-once.'],
    ['FGS có thay cho mọi background work?', 'Không. Có quyền, loại, UI notification và hạn chế khởi động; chọn theo workload và target SDK.'],
  ],
  quiz: [
    choice('schedule', 'Cần lên lịch đồng bộ bền vững khi có mạng, nhưng có thể chạy trễ. API Android nào phù hợp?', 'Deferrable persistent work với constraints.', [['WorkManager', 'Hợp contract.'], ['Exact alarm mỗi phút', 'Không cần thiết và chịu giới hạn.']], [0], 'single', undefined, true),
    truth('exact', 'Công việc định kỳ trong WorkManager chạy chính xác tại thời điểm chỉ định như báo thức.', false, 'Scheduler đợi hệ thống/constraints.', 'Precision có cơ chế khác.'),
    fill('android', 'API Android nào quản lý báo thức, gồm báo thức chính xác nếu ứng dụng đáp ứng điều kiện?', 'AlarmManager', 'AlarmManager có cơ chế exact nếu đủ điều kiện.'),
    choice('retry', 'Worker nhận yêu cầu thiếu ID bắt buộc. Gửi lại cùng đầu vào vẫn lỗi. Worker nên trả kết quả nào?', 'Retry không sửa input lỗi.', [['Result.failure', 'Dừng để điều tra/sửa.'], ['Result.retry mãi', 'Lặp vô ích.']], [0]),
    choice('states', 'Những tình huống nào nên kiểm thử để biết công việc nền có thể chạy lại hoặc phục hồi đúng?', 'Rủi ro về interruption và retry.', [['Mạng mất trong lúc chạy', 'Đường dừng/retry.'], ['Process restart', 'Phục hồi outbox.'], ['Màu nút settings', 'Không liên quan worker contract.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-effects', 'Lượt tải lên trước có thể đã được máy chủ ghi nhưng ứng dụng không nhận được phản hồi. Khi Worker chạy lại, làm gì để tránh ghi trùng?', 'Giữ operation ID và xử lý theo idempotency.', [['Retry cùng ID nếu contract server cho phép', 'Không tạo effect mới.'], ['Sinh ID mới luôn', 'Server xem là lệnh độc lập.']], [0], 'single', undefined, true),
    truth('retry-fgs', 'Android luôn cho phép khởi động foreground service từ nền, bất kể phiên bản và target SDK.', false, 'Có hạn chế platform và điều kiện quyền.', 'Đọc hướng dẫn theo version/target.'),
    fill('retry-policy', 'Trong Unique Work của WorkManager, tên chính sách nào giữ công việc hiện tại khi một công việc cùng tên vẫn chưa hoàn tất?', 'KEEP', 'Giữ work theo tên nếu còn phù hợp contract.'),
    choice('retry-input', 'Worker cần xử lý dữ liệu lớn. Thông tin nào phù hợp để đặt trong `Data` đầu vào thay vì đặt cả nội dung?', 'Đưa key nhỏ rồi đọc từ nguồn bền vững.', [['ID bản ghi/outbox', 'Payload nằm ngoài scheduler metadata.'], ['Bitmap dung lượng lớn', 'Input Data không phù hợp.']], [0]),
    choice('retry-owner', 'Việc tải dữ liệu tạm chỉ phục vụ một màn hình và có thể dừng khi màn hình đóng. Cách nào đủ dùng?', 'Lifecycle owner scope.', [['Coroutine của owner thích hợp', 'Hủy đúng biên.'], ['WorkManager lưu tất cả tải UI', 'Durability không cần thiết.']], [0]),
  ],
  cards: [['choose', 'Chọn WorkManager hay alarm?', 'WorkManager cho lịch durable có thể trì hoãn; alarm cho trigger theo thời điểm khi hợp điều kiện.'], ['dedup', 'Unique Work có thay idempotency key không?', 'Không. Dedup work trên client khác dedup effect server.']],
})
