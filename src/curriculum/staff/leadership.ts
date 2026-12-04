import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const leadership = kotlinLesson({
  id: 'android-staff-technical-leadership', topic: 'technical-leadership', title: 'ADR, code review, nợ kỹ thuật, mentoring và rollout liên nhóm',
  level: 5, module: 'Thiết kế hệ thống', prerequisites: ['android-legacy-migration-build', 'android-ci-signing-rollout'], minutes: 70,
  overview: 'Ghi quyết định cùng lý do, phương án thay thế, người phụ trách và tiêu chí theo dõi. Dùng chúng để phối hợp qua nhiều nhóm.',
  objectives: ['Viết ADR theo context, decision và consequences.', 'Review theo rủi ro, ưu tiên nợ kỹ thuật và ước lượng có bất định.', 'Lập contract, mentoring và rollout qua nhiều nhóm.'],
  definitions: [
    ['ADR', 'Bản ghi quyết định kiến trúc: bối cảnh, lựa chọn, hậu quả, trạng thái và khi nào cần xem lại.'],
    ['Nợ kỹ thuật', 'Chi phí tích lũy để tiếp tục thay đổi/vận hành do quyết định trước; cần nêu bằng chứng impact và cách giảm.'],
    ['Cross-team contract', 'Trách nhiệm, API/compatibility, version, SLA/SLI, owner và quy trình thay đổi mà hai nhóm chấp nhận.'],
  ],
  mechanism: [
    'ADR ngắn với một quyết định: vấn đề, constraints, hai hoặc nhiều lựa chọn thật, đánh đổi, quyết định, hậu quả và trigger xem lại. Không sửa lịch sử để giả vờ lựa chọn mới đã luôn đúng; đánh dấu superseded và link ADR mới.',
    'Review từ correctness, data loss, privacy, rollback và test boundaries trước format. Phân biệt blocking với đề xuất, đưa ví dụ input/case test cho điểm sửa. Pair hoặc để người học giải thích why, cho bài tăng dần ownership thay vì chỉ sửa hộ mọi dòng.',
    'Ước lượng theo lát cắt deliverable, dependency ngoài nhóm, nghiệm thu và độ bất định. Dùng range và ghi giả định; spike để thu hẹp điều chưa biết. Nợ dựa impact/tần suất/chi phí kéo dài, không ưu tiên chỉ vì khó chịu. Đặt owner, meter và kế hoạch trả dần.',
    'Khi nhiều nhóm rollout, thống nhất API schema/version, khả năng chạy song song, owner on-call, các gates (build/test/data), lịch quan sát/tăng cohort và tiêu chí halt. Change announcement nêu người bị ảnh hưởng, action cần và thời điểm chuyển.',
  ],
  examples: [
    ['ADR dạng kiểm checklist', 'Fixture kiểm một quyết định lưu note offline có phần hậu quả và review trigger.',
      `data class Adr(val context: String, val decision: String, val consequences: String, val revisit: String)

fun ready(adr: Adr) = listOf(adr.context, adr.decision, adr.consequences, adr.revisit).all { it.isNotBlank() }

fun main() {
    println(ready(Adr("Edit offline", "Local outbox", "Need conflict UX", "Queue age breach")))
    println(ready(Adr("Edit offline", "Local outbox", "", "Queue age breach")))
}`, 'true\nfalse', 'Đây chỉ là presence check. Người review vẫn đánh giá lý do, alternatives và ảnh hưởng thực.'],
    ['Gate liên nhóm và guardrail', 'Một pilot chỉ đi tiếp nếu mobile test, backend compatibility và on-call đều được xác nhận.',
      `data class Gate(val mobile: Boolean, val backend: Boolean, val onCall: Boolean)
fun next(gate: Gate): String =
    if (gate.mobile && gate.backend && gate.onCall) "pilot" else "hold"

fun main() {
    println(next(Gate(true, false, true)))
    println(next(Gate(true, true, true)))
}`, 'hold\npilot', 'Pilot là một giai đoạn, không phải full rollout. Gate sản phẩm cần metrics và stop criteria rõ.'],
  ],
  applications: [
    ['Contract API nhiều phiên bản', 'Viết ADR chọn versioning, ghi owner và ngày dừng support dựa theo adoption.', 'Thêm thời gian duy trì song song nhưng giảm breaking changes.'],
    ['Module legacy khiến PR chậm và lỗi lặp', 'Mô tả evidence, tách nợ thành milestones kèm bug-rate/build metrics.', 'Không thay toàn bộ sản phẩm chỉ vì code style; ưu tiên giảm rủi ro cụ thể.'],
  ],
  mistakes: [
    ['Ước lượng một số chắc chắn bỏ dependency bên ngoài.', 'Không phản ánh timeline và bất định.', 'Ghi range, assumptions, SPIKE và trigger cập nhật.'],
    ['Review chỉ nitpick nhưng bỏ migration mất dữ liệu.', 'Review không theo impact.', 'Nêu rõ lỗi nào chặn việc duyệt và dùng dữ liệu thử để tái hiện lỗi.'],
  ],
  practices: ['Giữ ADR nhỏ và theo history.', 'Review hướng tới có người hiểu và sở hữu, gắn tiêu chí test.', 'Chốt handoff, date, metering và rollback trước rollout.'],
  summary: ['Staff/lead chịu trách nhiệm rõ về quyết định, người sở hữu, bằng chứng và trade-off.', 'Quản nợ và rollout dựa impact, dependency và dữ liệu theo thời gian.'],
  glossary: [['Superseded', 'ADR được thay bởi quyết định mới, vẫn giữ lịch sử.'], ['Guardrail', 'Chỉ số/điều kiện không được vượt khi triển khai hoặc thử nghiệm.']],
  references: [['Michael Nygard · Documenting Architecture Decisions', 'https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions'], ['Google SRE · Managing incidents', 'https://sre.google/sre-book/managing-incidents/']],
  exercises: [
    ['Rà ADR theo trường bắt buộc', 'Viết fieldsMissing cho map chứa context, decision, consequences; trả key thiếu hoặc blank theo thứ tự khai báo.',
      'fun main() {\n    println(fieldsMissing(mapOf("context" to "Build slow", "decision" to "Split", "consequences" to "")))\n}', '[consequences]',
      'fun fieldsMissing(values: Map<String, String>): List<String> =\n    listOf("context", "decision", "consequences").filter { values[it].isNullOrBlank() }',
      'Sau khi kiểm schema, review nguyên nhân và alternatives bằng văn bản. Đề nghị ghi hậu quả như thêm cost cấu hình.', ['Kiểm blank.', 'Kiểm key vắng.', 'Nêu trade-off cần ghi.']],
    ['Ưu tiên technical debt theo scope', 'Viết needsSpike khi chưa rõ integration hoặc ước lượng cao nhất lớn hơn gấp đôi thấp nhất.',
      'fun main() {\n    println(needsSpike(false, 2, 5))\n    println(needsSpike(true, 3, 5))\n    println(needsSpike(false, 3, 5))\n}', 'true\ntrue\nfalse',
      'fun needsSpike(unknownIntegration: Boolean, low: Int, high: Int): Boolean {\n    require(low > 0 && high >= low)\n    return unknownIntegration || high.toLong() > low.toLong() * 2\n}',
      'Fixture minh họa cách đưa bất định thành bước khám phá. Ghi expected artifact của spike, ví dụ một build benchmark.', ['Tách unknown dependency.', 'Đúng range.', 'Nêu đầu ra spike.']],
  ],
  interviews: [
    ['ADR bao nhiêu quyết định?', 'Thường một quyết định lớn để giữ bối cảnh và hậu quả dễ theo dõi.'],
    ['Mentoring khác sửa hộ ra sao?', 'Trao lý do, bài nhỏ có feedback và tăng dần ownership để learner tự lập.'],
    ['Dữ liệu nào cần khi ưu tiên nợ kỹ thuật?', 'Impact, tần suất, sự cố, build/lead time, chi phí và phương án chia nhỏ.'],
  ],
  quiz: [
    choice('adr', 'Nếu biên bản quyết định kiến trúc thiếu phần nêu hệ quả và chi phí phải chấp nhận, vấn đề gì có thể phát sinh về sau?', 'Không thấy tác động và khi nào đánh đổi cần đánh giá lại.', [['Khó bảo trì quyết định về sau', 'Thiếu trade-off.'], ['Không thể compile Java', 'ADR không phải build source.']], [0], 'single', undefined, true),
    truth('estimate', 'Khi ước lượng bằng một khoảng thời gian, có thể ghi kèm các phụ thuộc và giả định ảnh hưởng đến khoảng đó.', true, 'Làm rõ bất định.', 'Có lead time cập nhật sau spike.'),
    fill('record', 'Architecture Decision Record được viết tắt thế nào?', 'ADR', 'Ghi quyết định và bối cảnh.', true),
    choice('review', 'Pull request thay cấu trúc cơ sở dữ liệu nhưng chưa kiểm tra dữ liệu đã tồn tại. Ưu tiên yêu cầu gì khi review?', 'Rủi ro mất dữ liệu cao hơn format.', [['Yêu cầu test mở DB cũ và xác minh dữ liệu', 'Kiểm correctness.'], ['Chỉ đổi tên biến', 'Bỏ qua rủi ro chính.']], [0]),
    choice('rollout', 'Khi nhiều nhóm cùng phát hành một thay đổi có phụ thuộc lẫn nhau, những điều nào cần thống nhất trước?', 'Contract và guardrails có owner.', [['API compatibility trong thời gian cùng tồn tại', 'Giảm regression.'], ['Tiêu chí halt và người trực', 'Có người hành động.'], ['Chỉ chọn tên repo', 'Không đủ.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-owner', 'Nhóm đã biết hậu quả của một khoản nợ kỹ thuật nhưng chưa có người phụ trách hay thời hạn. Cần bổ sung gì?', 'Kế hoạch hành động và accountability.', [['Chọn owner, milestone và số đo', 'Biến nợ thành work có thể theo dõi.'], ['Chỉ thêm label high', 'Không giải thực thi.']], [0], 'single', undefined, true),
    truth('retry-history', 'Khi có một quyết định kiến trúc mới thay thế quyết định cũ, có thể giữ ADR cũ và ghi rõ nó đã được thay thế.', true, 'Giữ lịch sử lý do.', 'Không giả vờ quyết định trước chưa tồn tại.'),
    fill('retry-spike', 'Trong phát triển phần mềm, một lượt thử nghiệm giới hạn thời gian để làm rõ điều chưa biết về kỹ thuật gọi là gì? Nhập tên tiếng Anh.', ['spike', 'technical spike'], 'Một spike nên cho ra bằng chứng hoặc kết quả thử để giúp nhóm ra quyết định.', true),
    choice('retry-mentor', 'Một lập trình viên mới lặp lại cùng lỗi qua nhiều lần review. Cách hướng dẫn nào giúp họ nhận ra và tự xử lý lỗi?', 'Giải thích cách phát hiện và tăng ownership.', [['Cùng viết ca tái hiện và giao biến thể để thực hành', 'Học được cơ chế.'], ['Chỉ thay hộ code không giải thích', 'Không tăng khả năng tự lập.']], [0]),
    choice('retry-scope', 'Nhiều nhóm chuẩn bị chuyển sang API mới nhưng chưa có quy tắc gửi lại khi API gặp lỗi. Nên làm gì trước khi mở rộng phát hành?', 'Giảm rủi ro và chốt responsibility.', [['Giữ rollout nhỏ/hold, thống nhất contract và test lỗi', 'Xử lý dependency chưa sẵn sàng.'], ['Mở toàn bộ để lấy dữ liệu nhanh', 'Tăng blast radius.']], [0]),
  ],
  cards: [['adr', 'ADR cần các phần tối thiểu gì?', 'Bối cảnh, quyết định, lựa chọn/hậu quả, trạng thái và trigger xem lại.'], ['review', 'Review nên ưu tiên gì?', 'Correctness, data loss, security, compatibility và trường hợp kiểm thử trước tiểu tiết.']],
})
