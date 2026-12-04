import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const reliability = kotlinLesson({
  id: 'android-observability-incidents', topic: 'reliability', title: 'Crash reporting, observability, incident response và reliability',
  level: 4, module: 'Hiệu năng và độ tin cậy', prerequisites: ['android-performance-evidence', 'android-ci-signing-rollout'], minutes: 65,
  overview: 'Liên hệ báo lỗi với thao tác người dùng. Xác định nhóm bị ảnh hưởng, giảm thiệt hại và đo lại để biết dịch vụ đã phục hồi chưa.',
  objectives: ['Đọc tỷ lệ và mẫu số đúng cohort/build.', 'Thu crash/ANR/latency logs có bảo vệ dữ liệu.', 'Dùng runbook xử lý incident và đánh giá recovery.'],
  definitions: [
    ['SLI/SLO', 'SLI là số đo dịch vụ, ví dụ tỷ lệ đồng bộ thành công trong deadline. SLO là mục tiêu theo cửa sổ thời gian và nhóm người dùng.'],
    ['Observability', 'Khả năng suy ra tình trạng hệ thống qua tín hiệu như metrics, log có cấu trúc và traces an toàn.'],
    ['Mitigation', 'Biện pháp giảm phạm vi/hậu quả lúc incident, ví dụ halt hoặc disable feature theo cam kết của API, tách khỏi sửa nguyên nhân gốc.'],
  ],
  mechanism: [
    'Chọn luồng có nghĩa: app start, tải màn hình, hoàn thành upload và đồng bộ. Định nghĩa numerator/denominator và cách tính offline/retry. Crash count tăng khi traffic tăng chưa chắc tỷ lệ xấu. Chia cohort theo app version, thiết bị, hệ điều hành và rollout để thấy mức tập trung.',
    'Ghi event code ổn định, build ID, correlation ID nội bộ không chứa secret và trạng thái rõ. Crash Android minified cần mapping đúng phiên bản. ANR cần trace và đọc lock/IPC/main thread. Sampling và privacy có thể làm thiếu dữ liệu; so sánh nhóm với baseline tương đương.',
    'Incident: xác nhận ảnh hưởng, chủ trì/communicate, giảm scope, giữ timeline và evidence, rồi điều tra nguyên nhân. Kiểm signal sau mitigation trên cohort bị ảnh hưởng thay vì chỉ nhìn tổng. Nếu người dùng đã cài bản lỗi, halt chưa phục hồi họ; cần giải pháp tương thích.',
    'Reliability thường cần timeout rõ, backoff có jitter, cache stale hợp đồng và idempotent retry. Kill switch/remote config phải có default và thời hạn, vì thiết bị offline có thể giữ cấu hình cũ. Sau giải quyết, thêm regression tests, cải tiến alert/runbook và đo lại mục tiêu.',
  ],
  examples: [
    ['Tỷ lệ lỗi theo cohort fixture', 'Dữ liệu giả, tổng có thể che lỗi bản mới.',
      `data class Cohort(val users: Int, val affected: Int)
fun rate(sample: Cohort): Double? =
    if (sample.users == 0) null else sample.affected.toDouble() / sample.users

fun main() {
    println(rate(Cohort(100, 10)))
    println(rate(Cohort(1000, 20)))
    println(rate(Cohort(0, 0)))
}`, '0.1\n0.02\nnull',
      'Cohort ít user có ít số lỗi hơn nhưng tỷ lệ tệ hơn. Mẫu số 0 là thiếu dữ liệu, không phải 0% lỗi.'],
    ['Event chẩn đoán có mã hữu hạn', 'Log chỉ dùng build, operation code và outcome xác định.',
      `enum class Outcome { OK, TIMED_OUT, CANCELLED }
data class Report(val build: String, val operation: String, val result: Outcome)
fun line(report: Report) = report.build + " " + report.operation + " " + report.result.name

fun main() {
    println(line(Report("a17", "SYNC", Outcome.TIMED_OUT)))
}`, 'a17 SYNC TIMED_OUT',
      'Fixture không ghi raw request, token hay personal data. Production dùng whitelist, rate limits và retention phù hợp.'],
  ],
  applications: [
    ['ANR tăng theo dòng máy', 'So cohort version/device và đọc trace main thread, thử tái lập trên môi trường đại diện.', 'Dữ liệu đuôi nhỏ cần cửa sổ đủ dài. Không bỏ qua cohort ít nhưng tác động nặng.'],
    ['Backend chậm gây retry storm', 'Giới hạn retry, backoff và jitter; theo queue age, success và saturation.', 'Tăng chờ có thể làm giảm thông lượng nhanh nhưng bảo vệ hệ thống; UI cần biết trạng thái đang chờ.'],
  ],
  mistakes: [
    ['Đếm lỗi thô để kết luận rollout xấu hơn.', 'Traffic và cohort không đồng nhất.', 'So tỷ lệ cùng định nghĩa và baseline cùng điều kiện.'],
    ['Ghi payload/token để debug production.', 'Lộ dữ liệu và scope thu thập quá lớn.', 'Dùng mã lỗi, correlation safe và quyền truy cập phù hợp.'],
  ],
  practices: ['Ghi timeline UTC và các mốc deploy/halt.', 'Xác minh mapping đúng build, có owner xử lý alert.', 'Theo dõi recovery theo cohort, không chỉ lúc đầu giảm tổng metric.'],
  summary: ['Metrics có mẫu số và cohort mới diễn giải được.', 'Mitigate trước khi xác định đủ nguyên nhân, rồi kiểm hiệu quả và thêm regression defense.'],
  glossary: [['Cohort', 'Nhóm mẫu có điều kiện chung như build/device/rollout.'], ['MTTR', 'Đo thời gian phục hồi theo định nghĩa đã thống nhất.']],
  references: [['Android Vitals', 'https://developer.android.com/google/play/vitals'], ['Android ANRs', 'https://developer.android.com/topic/performance/issues/anr'], ['Play Console Staged rollouts', 'https://support.google.com/googleplay/android-developer/answer/6346149']],
  exercises: [
    ['Khi thiếu mẫu, không báo xanh', 'Viết graded nhận số lượt và lỗi. Thiếu dưới 20 lượt trả insufficient, nếu lỗi trên 5% trả breach, còn lại ok.',
      'fun main() {\n    println(graded(0, 0))\n    println(graded(100, 8))\n    println(graded(100, 4))\n}', 'insufficient\nbreach\nok',
      'fun graded(total: Int, failures: Int): String {\n    require(total >= 0 && failures in 0..total)\n    return when {\n        total < 20 -> "insufficient"\n        failures.toDouble() / total > 0.05 -> "breach"\n        else -> "ok"\n    }\n}',
      'Đây là threshold fixture. Alert production cần định nghĩa cửa sổ, baseline và volume.', ['Không chia 0.', 'Tách thiếu mẫu.', 'Đúng cận 5%.']],
    ['Tổng hợp mã lỗi mục tiêu', 'Viết countCode chỉ đếm event cùng build và code.',
      'data class Event(val build: String, val code: String)\n\nfun main() {\n    val events = listOf(Event("a", "ANR"), Event("b", "ANR"), Event("a", "OK"))\n    println(countCode(events, "a", "ANR"))\n}', '1',
      'fun countCode(events: List<Event>, build: String, code: String): Int =\n    events.count { it.build == build && it.code == code }',
      'Đây là numerator fixture; tính rate còn cần số hoạt động/user đủ metric definition.', ['Scope theo build.', 'Không đếm OK.', 'Giải thích cần mẫu số.']],
  ],
  interviews: [
    ['Vì sao crash count tăng chưa đủ kết luận?', 'Traffic/cohort thay đổi. Phải xem rate và cùng định nghĩa denominator.'],
    ['Halt khác recovery thế nào?', 'Halt giảm phân tán bản lỗi. Recovery cần số liệu chứng minh cohort đã bị ảnh hưởng quay về mức chấp nhận hoặc được phục hồi.'],
    ['Cần dữ liệu gì để retrace crash?', 'Stack obfuscated và mapping đúng artifact/build, cùng version/thiết bị phù hợp.'],
  ],
  quiz: [
    choice('denom', 'Log ghi 5 lỗi nhưng bạn không biết có bao nhiêu người dùng hay phiên sử dụng. Có thể kết luận gì từ số liệu này?', 'Không có mẫu số để suy rate.', [['Chỉ biết count quan sát được', 'Thiếu denominator.'], ['Rate là 5%', 'Không thể suy.']], [0], 'single', undefined, true),
    truth('recovery', 'Dừng rollout đủ để kết luận người dùng đã cài bản lỗi có thể sử dụng lại bình thường.', false, 'Halt giới hạn phát thêm.', 'Đo nhóm bị ảnh hưởng.'),
    fill('objective', 'Tên viết tắt của mục tiêu độ tin cậy dịch vụ trong một khoảng thời gian là gì?', 'SLO', 'SLO là Service Level Objective.', true),
    choice('metric', 'Cần tệp gì để đọc tên lớp và phương thức trong stack trace của bản phát hành đã thu gọn?', 'Mapping cùng artifact.', [['Mapping đúng build', 'Đảm bảo tên khớp.'], ['Log raw token để tìm user', 'Vi phạm privacy và không giải stack.']], [0]),
    choice('mitigate', 'Trong lúc xử lý sự cố, những bước nào giúp bạn đo được tình trạng và đánh giá biện pháp giảm tác động?', 'Khoanh vùng, giảm tác động và kiểm hồi phục.', [['Xem cohort build/device', 'Tìm phạm vi.'], ['Ghi thời điểm mitigation và đo sau đó', 'Có bằng chứng.'], ['Xóa toàn bộ logs khi deploy fix', 'Mất timeline.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-cohort', 'Tỉ lệ crash tổng thể ổn định nhưng tăng ở thiết bị dùng GPU X. Nên điều tra nhóm nào?', 'Phân đoạn metric quan trọng.', [['Điều tra riêng thiết bị dùng GPU X trên cùng phiên bản ứng dụng', 'Xem ảnh hưởng riêng.'], ['Bỏ qua vì số liệu tổng thể không tăng', 'Có thể che lỗi nghiêm trọng.']], [0], 'single', undefined, true),
    truth('retry-empty', 'Nếu không có phiên nào trong khoảng đo, nên thể hiện là thiếu dữ liệu thay vì mặc định tỉ lệ lỗi bằng 0.', true, 'Rate không xác định.', 'Không là bằng chứng healthy.'),
    fill('retry-sli', 'Tên viết tắt của chỉ số được đo để đối chiếu với mục tiêu độ tin cậy dịch vụ là gì?', 'SLI', 'SLI là Service Level Indicator.', true),
    choice('retry-backoff', 'Máy chủ phản hồi chậm và nhiều ứng dụng cùng thử gửi lại, làm tải tăng. Chiến lược nào phân tán các lượt gửi lại?', 'Backoff giới hạn tốc độ, jitter làm lệch nhịp.', [['Tăng dần thời gian chờ, thêm độ ngẫu nhiên (jitter) và giới hạn số lần thử lại', 'Giảm thundering herd.'], ['Gửi lại ngay và không giới hạn số lần', 'Làm nghẽn nặng thêm.']], [0]),
    choice('retry-logsafe', 'Trong tính năng đăng nhập, nên chọn dữ liệu nào để ghi log phục vụ điều tra mà không lộ thông tin xác thực?', 'Giữ thông tin cần chẩn đoán, bỏ secret.', [['Mã lỗi và build ID', 'Cho phép khoanh version.'], ['Authorization header thô', 'Có thể chứa token.']], [0]),
  ],
  cards: [['cohort', 'Vì sao phải ghi mẫu số và cohort của metric?', 'Rate và mức ảnh hưởng phụ thuộc nhóm mẫu, không suy từ count đơn lẻ.'], ['incident', 'Mitigation và điều tra nguyên nhân khác gì?', 'Mitigation giảm tác động sớm, điều tra xác định và sửa nguyên nhân.']],
})
