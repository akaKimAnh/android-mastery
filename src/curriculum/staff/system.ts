import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const systemDesign = kotlinLesson({
  id: 'android-mobile-system-design', topic: 'system-design', title: 'Thiết kế ứng dụng Android để giữ dữ liệu và phục hồi khi lỗi',
  level: 5, module: 'Thiết kế hệ thống', prerequisites: ['android-offline-first-sync', 'android-observability-incidents', 'android-feature-modules-boundaries'], minutes: 85,
  overview: 'Thiết kế danh sách công việc dùng trên nhiều thiết bị. Làm rõ khi nào đọc hoặc ghi ngoại tuyến, cách phân trang, đồng bộ và khôi phục khi lỗi.',
  objectives: ['Chốt yêu cầu chức năng, mục tiêu độ trễ và ràng buộc dữ liệu trước sơ đồ.', 'So ba phương án consistency/sync và mô tả API/cursor.', 'Viết kế hoạch recovery, observability và hướng mở rộng.'],
  definitions: [
    ['Consistency contract', 'Mô tả ai thấy thay đổi ở thời điểm nào, xử lý trùng/đảo thứ tự ra sao và khi nào kết quả được xác nhận.'],
    ['Cursor', 'Token phân trang gắn với thứ tự và truy vấn; client thường coi opaque thay vì tự cộng offset.'],
    ['Degraded mode', 'Luồng còn dùng được khi dependency lỗi, ví dụ đọc cache và ghi pending thay vì báo thành công đồng bộ.'],
  ],
  mechanism: [
    'Chốt đề: danh sách công việc cần mở khi offline, sửa nhỏ ở hai máy, bộ lọc và phân trang. Chỉ tiêu ví dụ cần đo: p95 mở local snapshot, tỷ lệ sync thành công trong cửa sổ khi mạng có, tuổi hàng pending và conflict resolve. Viết rõ dữ liệu không cần lưu toàn bộ trên thiết bị và yêu cầu retention.',
    'So A network-first đơn giản nhưng mất trải nghiệm offline, B cache read-only có ít conflict và giữ đọc, C offline read/write với local source + outbox đạt yêu cầu đầy đủ nhưng thêm sync và policy. Chọn C khi sửa offline là bắt buộc. Nếu edit không được commit trước server, hiển thị draft/pending và nói rõ giới hạn.',
    'API ví dụ GET /tasks với filter/cursor, danh sách có thứ tự ổn định và nextCursor; mutation có operationId, baseVersion và payload, phản hồi accepted/version hoặc conflict theo cam kết của API. Offset dễ bỏ/đúp khi có chèn giữa; cursor cũng cần tie-breaker và policy refresh/snapshot. Room lưu dữ liệu, key và metadata theo filter.',
    'Quan sát và phục hồi: retry có budget/jitter, index pending theo tuổi, correlation an toàn, kiểm partial failure và hai thiết bị sửa cùng version. Khi schema/API đổi, hỗ trợ song song versions trong rollout. Khi scale tăng, giới hạn shard/page size/batch, giảm work khi không có mạng, và kiểm backward compatible before removing fields.',
  ],
  examples: [
    ['Key phân trang gắn query', 'Fixture giữ cursor riêng cho filter all và mine.',
      `data class PageKey(val query: String, val token: String)
fun next(keys: List<PageKey>, query: String): String? = keys.firstOrNull { it.query == query }?.token
fun main() {
    val keys = listOf(PageKey("all", "c42"), PageKey("mine", "c09"))
    println(next(keys, "mine"))
    println(next(keys, "shared"))
}`, 'c09\nnull',
      'Production key có thể gồm user/sort/filter/schema; không trộn namespace account.'],
    ['Tính tuổi pending theo đồng hồ thử', 'Tìm operation đã chờ quá ngưỡng, phục vụ alert/fallback.',
      `data class Pending(val id: String, val acceptedAt: Long)
fun overdue(queue: List<Pending>, now: Long, limit: Long): List<String> =
    queue.filter { now - it.acceptedAt > limit }.map { it.id }

fun main() {
    println(overdue(listOf(Pending("old", 1), Pending("recent", 12)), 15, 5))
}`, '[old]',
      'Metric queue age đo theo timestamp contract. Offline hợp lệ và clock skew cần được phân đoạn khi dùng vận hành.'],
  ],
  applications: [
    ['Nhiều thiết bị sửa cùng đối tượng', 'Chọn version compare và conflict UX rõ; tránh clock client làm quyết định duy nhất.', 'Merge phức tạp hơn, nhưng tránh mất sửa đồng thời theo field.'],
    ['Danh sách lớn có thao tác offline', 'Room PagingSource và cursor adapter, lazy fetch khi online, local query khi offline.', 'Dung lượng local và freshness phải cân bằng, không cache toàn bộ vô hạn.'],
  ],
  mistakes: [
    ['Chọn stack trước khi biết yêu cầu offline hoặc consistency.', 'Kiến trúc giải sai mục tiêu.', 'Ghi yêu cầu, ràng buộc và alternative trước quyết định.'],
    ['Giảm mọi lỗi thành retry ngay.', 'Conflict, auth và schema errors có cách xử lý khác.', 'Tách error contract, budget, observability và user feedback.'],
  ],
  practices: ['Ghi invariants, failure table và phương án degrade.', 'Bảo toàn version support khi rollout.', 'Đặt metric mà team có thể đo với đúng mẫu số.'],
  summary: ['Thiết kế theo requirement, API contract, failure recovery và bằng chứng.', 'Làm rõ offline pending, conflict và consistency trước tối ưu.'],
  glossary: [['Eventual consistency', 'Sau khi ngừng thay đổi và đồng bộ thành công, các bản sao hội tụ theo policy.'], ['SLO', 'Mục tiêu đo được trong cửa sổ thời gian có phạm vi xác định.']],
  references: [['Android Offline-first', 'https://developer.android.com/topic/architecture/data-layer/offline-first'], ['Android Paging network/database', 'https://developer.android.com/topic/libraries/architecture/paging/v3-network-db'], ['Google SRE Monitoring Distributed Systems', 'https://sre.google/sre-book/monitoring-distributed-systems/']],
  exercises: [
    ['Chọn degraded mode', 'Viết mode. Online và có dữ liệu trả Live; offline với cache trả Cached; thiếu mọi nguồn trả Unavailable.',
      'fun main() {\n    println(mode(true, true))\n    println(mode(false, true))\n    println(mode(false, false))\n}', 'Live\nCached\nUnavailable',
      'fun mode(online: Boolean, hasData: Boolean): String = when {\n    online && hasData -> "Live"\n    hasData -> "Cached"\n    else -> "Unavailable"\n}',
      'Fixture bỏ loading state để tập trung đọc degraded. Thiết kế thật cần phân biệt freshness và mạng.', ['Ba nhánh rõ.', 'Không đánh đồng trạng thái cached với live.']],
    ['Đổi query không dùng cursor cũ', 'Viết validCursor. Chỉ trả token khi filter và sort của scope yêu cầu trùng record.',
      'data class Page(val filter: String, val sort: String, val token: String)\n\nfun main() {\n    val current = Page("mine", "date", "x1")\n    println(validCursor(current, "mine", "date"))\n    println(validCursor(current, "all", "date"))\n}', 'x1\nnull',
      'fun validCursor(page: Page, filter: String, sort: String): String? =\n    if (page.filter == filter && page.sort == sort) page.token else null',
      'Token opaque, scope giảm nguy cơ gửi cursor không đúng query; backend tiếp tục validate.', ['Match đủ hai điều kiện.', 'Không tự tính token.']],
  ],
  interviews: [
    ['Nêu trade-off của local-first write?', 'Phản hồi offline nhanh và giữ intent, thêm outbox, conflict, recovery và UI pending.'],
    ['Cursor có tự bảo đảm không trùng?', 'Cần thứ tự ổn định, tie-breaker, xử lý snapshot/refresh và dedup theo ID.'],
    ['Chọn observability cho sync?', 'Tỷ lệ accepted/error theo connectivity, tuổi queue, conflict rate và thời gian hồi phục.'],
  ],
  quiz: [
    choice('requirements', 'Trước khi chọn kiến trúc offline, cần thống nhất yêu cầu nào về việc đọc, ghi và xác nhận thao tác?', 'Yêu cầu quyết định kiến trúc.', [['Chốt đọc/ghi offline và thời điểm xác nhận', 'Xác định contract.'], ['Chọn ngay một thư viện', 'Chưa biết bài toán.']], [0], 'single', undefined, true),
    truth('cursor', 'Có thể dùng cùng cursor phân trang cho hai bộ lọc khác nhau nếu danh sách chứa cùng một loại dữ liệu.', false, 'Cursor gắn query/sort.', 'Dùng token đúng namespace.'),
    fill('pending', 'Mẫu thiết kế nào lưu bền vững những thao tác đang chờ gửi lên máy chủ? Nhập tên tiếng Anh.', ['outbox', 'outbox pattern'], 'Outbox lưu thao tác cần gửi, thường trong cùng giao dịch với cập nhật dữ liệu cục bộ.', true),
    choice('conflict', 'Máy chủ trả về `409 Conflict` vì phiên bản bản ghi đã thay đổi. Ứng dụng nên xử lý dữ liệu chỉnh sửa thế nào?', 'Conflict cần rule riêng.', [['Merge hoặc thông báo conflict', 'Kiểm tra yêu cầu còn phù hợp trước khi gửi lại.'], ['Xóa local data và gửi lại không giới hạn', 'Có thể mất sửa.']], [0]),
    choice('measure', 'Những chỉ số nào giúp đánh giá hàng đợi đồng bộ có hoạt động tốt?', 'Đo điều kiện hệ thống và trải nghiệm.', [['Thời gian các thao tác còn chờ đồng bộ', 'Phát hiện backlog.'], ['Tỉ lệ đồng bộ thành công trong một khoảng thời gian', 'Đo reliability.'], ['Số tầng trong mã Android', 'Không đo việc sync.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-cache', 'Ứng dụng chỉ cần đọc ngoại tuyến. Khi ghi, người dùng phải có mạng. Kiến trúc nào đơn giản mà vẫn đáp ứng yêu cầu?', 'Tránh complexity vượt requirement.', [['Local read cache + network write có kiểm lỗi', 'Ít conflict hơn.'], ['Bắt buộc full outbox hai chiều', 'Có thể quá mức.']], [0], 'single', undefined, true),
    truth('retry-version', 'Trong lúc phát hành dần, backend có thể cần phục vụ cả phiên bản ứng dụng cũ lẫn mới.', true, 'Cập nhật không đồng thời.', 'Giữ contract compatibility.'),
    fill('retry-pagination', 'Máy chủ trả về một token để ứng dụng tải tiếp trang sau mà không cần biết token chứa gì. Token phân trang đó gọi là gì?', ['cursor', 'cursor token'], 'Cursor cần được dùng lại với truy vấn và thứ tự tương ứng.', true),
    choice('retry-failure', 'Máy chủ có thể đã ghi thành công nhưng phía ứng dụng chưa nhận xác nhận. Nên xử lý thế nào khi gửi lại?', 'Idempotency contract tránh nhân effect.', [['Retry cùng operation ID', 'Server dedup phù hợp.'], ['Dùng code mới mỗi lần', 'Tăng nguy cơ trùng.']], [0]),
    choice('retry-degrade', 'Thiết bị mất mạng và vẫn có bản lưu cục bộ. Giao diện nên hiển thị dữ liệu và trạng thái đồng bộ ra sao?', 'Giữ chức năng đọc với thông tin freshness.', [['Hiện dữ liệu đã lưu và cho biết dữ liệu có thể cũ hoặc thay đổi đang chờ gửi', 'Không giả xác nhận server.'], ['Xóa dữ liệu đang hiển thị', 'Làm mất degraded mode.']], [0]),
  ],
  cards: [['contract', 'Mô tả API phân trang cần gì?', 'Filter, thứ tự ổn định, tie-breaker, cursor opaque và chính sách invalidation.'], ['recovery', 'Bảng failure nên có các biên nào?', 'Timeout sau commit, mất mạng, process death, conflict, lỗi auth và cursor sai.']],
})
