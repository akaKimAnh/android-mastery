import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const migrationStrategy = kotlinLesson({
  id: 'android-legacy-migration-build', topic: 'migration-strategy', title: 'Migration legacy, modularization và build performance',
  level: 5, module: 'Thiết kế hệ thống', prerequisites: ['android-mobile-system-design', 'android-feature-modules-boundaries'], minutes: 70,
  overview: 'Chuyển đổi kiến trúc theo lát cắt có thể quay lui và đo tác động trên cả sản phẩm lẫn đội kỹ thuật.',
  objectives: ['Lập đường migration với biên, parity và điểm rollback.', 'Phân biệt cấu hình Gradle, task cache và incremental work.', 'Chọn chỉ số build và product guardrails cho từng bước.'],
  definitions: [
    ['Strangler migration', 'Chuyển từng khả năng qua đường mới cân bằng với implementation cũ, rồi loại đường cũ khi đủ bằng chứng.'],
    ['Expand–migrate–contract', 'Thêm dạng mới tương thích, chuyển dữ liệu/code dần, sau đó mới loại dạng cũ khi không còn consumer cần.'],
    ['Build cache', 'Tái sử dụng task outputs khi declared inputs tương đương; khác configuration cache lưu kết quả cấu hình và khác incremental work trong task.'],
  ],
  mechanism: [
    'Bắt đầu bằng inventory owner, luồng critical, API contracts và data compatibility. Viết test characterization cho behavior hiện có kể cả bug được chấp nhận tạm. Đặt adapter seam để phân route hay module theo flag. Chuyển một pilot có tác động vừa và đo trước/sau.',
    'Dùng shadow read khi an toàn để so kết quả hai đường, tránh double-write bất cẩn. Nếu cần dual-write, định nghĩa transaction/outbox, thứ tự ghi, reconciliation và source of truth. Expand schema trước, backfill idempotently, cutover sau khi đủ coverage/cohort, rồi mới ngừng đọc format cũ.',
    'Đo riêng cold clean build, warm incremental edit, CI cache hit và configuration time. Build cache cần inputs/outputs đầy đủ, deterministic tasks và không nhúng secrets. Giảm API leakage, processor không incremental và work lặp trước khi tách thêm modules.',
    'Rollback không đơn giản đổi flag nếu data mới đã viết theo schema cũ không đọc được. Đặt checkpoint trước mỗi thay đổi irreversible, giữ read compatibility và kill switch. Viết owner/date, criterion tháo đường cũ, guardrail và xác minh loại bỏ dead code sau rollout.',
  ],
  examples: [
    ['Chọn route có khả năng quay đầu', 'Hai implementations cùng trả Label contract; flag ở composition root.',
      `interface Labels { fun name(id: Int): String }
class Routing(private val legacy: Labels, private val rebuilt: Labels) {
    fun source(useNew: Boolean): Labels = if (useNew) rebuilt else legacy
}
fun main() {
    val old = object : Labels { override fun name(id: Int) = "old-" + id }
    val next = object : Labels { override fun name(id: Int) = "new-" + id }
    val routing = Routing(old, next)
    println(routing.source(false).name(4))
    println(routing.source(true).name(4))
}`, 'old-4\nnew-4', 'Demo chỉ minh họa seam. Trong migration parity cần assertion khi output phải tương đương; route flag không đổi schema.'],
    ['Đánh giá build theo kịch bản', 'Fixture lưu hai chỉ số do thao tác khác nhau, in delta sau khi tách module.',
      `data class Build(val cleanMs: Int, val editMs: Int)
fun main() {
    val before = Build(84_000, 6_000)
    val after = Build(89_000, 4_000)
    println(after.cleanMs - before.cleanMs)
    println(after.editMs - before.editMs)
}`, '5000\n-2000',
      'Clean chậm hơn nhưng incremental edit nhanh hơn. Cân theo tần suất CI và developer trước kết luận.'],
  ],
  applications: [
    ['Tách module từ monolith', 'Ưu tiên feature có contract rõ, đo incremental và parity trước khi mở thêm.', 'Chi phí build logic và test fixtures; migration nhỏ hạn chế blast radius.'],
    ['Nâng schema storage cũ', 'Thêm schema đọc được cả cũ/mới, backfill retry được, kiểm count/idempotency trước contract.', 'Cần tài nguyên trong giai đoạn hai format, lập kế hoạch xóa đường cũ.'],
  ],
  mistakes: [
    ['Big-bang rewrite vừa đổi UX vừa đổi store.', 'Không dễ cô lập lỗi và không có rollback tốt.', 'Chốt seam và mốc nhỏ, bảo toàn contract.'],
    ['Bật remote cache nhưng task không khai inputs đủ.', 'Có thể reuse output sai hoặc không reproducible.', 'Khai inputs/outputs chính xác và test cache hit/miss.'],
  ],
  practices: ['Giữ release coexistence plan.', 'Đo clean/incremental/cache đối xứng cùng hardware và workload.', 'Lập tiêu chí loại đường cũ với owner và dữ liệu usage.'],
  summary: ['Chuyển từng lát cắt bằng seam và parity.', 'Giữ rollback tương thích schema; đo build theo trường hợp dùng thật.'],
  glossary: [['Characterization test', 'Test nắm behavior hiện tại trước refactor/migration.'], ['Cutover', 'Chuyển luồng đọc/ghi chính sang implementation mới.']],
  references: [['Android Modularization patterns', 'https://developer.android.com/topic/modularization/patterns'], ['Android Room migrations', 'https://developer.android.com/training/data-storage/room/migrating-db-versions'], ['Gradle Build Cache', 'https://docs.gradle.org/current/userguide/build_cache.html']],
  exercises: [
    ['Phát hiện lệch shadow read', 'Viết mismatch so old và new theo hợp đồng exact equality fixture, trả IDs khác nhau theo thứ tự sort.',
      'fun main() {\n    println(mismatch(mapOf(1 to "A", 2 to "B"), mapOf(1 to "A", 2 to "C", 3 to "D")))\n}', '[2, 3]',
      'fun mismatch(old: Map<Int, String>, new: Map<Int, String>): List<Int> =\n    (old.keys + new.keys).filter { old[it] != new[it] }.sorted()',
      'Watch metric parity nhưng không log data nhạy cảm. Màn hình thật có thể compare normalized fields.', ['Kiểm record thêm/mất.', 'Không tính field giống.']],
    ['Điểm kiểm tra cutover', 'Viết ready cần parity pass, migration pass và feature flag có khả năng quay đầu.',
      'fun main() {\n    println(ready(true, true, true))\n    println(ready(true, false, true))\n}', 'true\nfalse',
      'fun ready(parity: Boolean, migration: Boolean, reversible: Boolean): Boolean = parity && migration && reversible',
      'Fixture là predicate của policy demo; production còn sample/cohort, approval và plan rollback tương thích schema.', ['Yêu cầu đủ 3 điều kiện.', 'Không override migration failure.']],
  ],
  interviews: [
    ['Shadow read khác dual write?', 'Shadow read đối chiếu hai nguồn không tạo side effect. Dual write hai đích cần consistency và reconciliation.'],
    ['Build cache khác configuration cache?', 'Build cache lưu task outputs; configuration cache lưu graph/configuration cho lần build phù hợp.'],
    ['Khi nào loại đường cũ?', 'Khi parity, telemetry usage, compatibility và rollout đủ, có owner xác nhận downstream không cần nữa.'],
  ],
  quiz: [
    choice('cutover', 'Đã ghi schema mới mà app cũ không đọc. Tắt feature flag đủ để rollback?', 'Cần tương thích cả dữ liệu.', [['Không chắc, phải xem đường đọc và schema', 'Data có thể đã irreversible.'], ['Đủ cho mọi migration', 'Flag không đảo schema.']], [0], 'single', undefined, true),
    truth('shadow', 'Shadow read không nên tạo side effect khác với luồng chính.', true, 'Mục tiêu là so sánh.', 'Double-write cần contract riêng.'),
    fill('cache', 'Điền tên tiếng Anh cơ chế Gradle lưu task outputs để dùng lại khi inputs khớp.', 'build cache', 'Khác configuration cache.'),
    choice('metrics', 'Đo build perf sau modularization thế nào?', 'Cần workloads thực.', [['Clean, incremental và cache behavior', 'Đánh giá từng cost.'], ['Chỉ tổng số modules', 'Không đo thời gian.']], [0]),
    choice('seam', 'Migration legacy an toàn hơn khi nào?', 'Có biên adapter và bước có thể xác minh.', [['Pilot nhỏ với contract tests', 'Mở rộng sau parity.'], ['Đổi toàn hệ thống cùng lúc', 'Khó isolate lỗi.']], [0]),
  ],
  retry: [
    choice('retry-data', 'Theo expand–migrate–contract, loại cột cũ khi nào?', 'Sau khi consumers đã chuyển và đường rollback được đánh giá.', [['Sau backfill và xác minh không còn cần format cũ', 'Contract là bước cuối.'], ['Trước khi version cũ update', 'Phá coexistence.']], [0], 'single', undefined, true),
    truth('retry-cache', 'Task cache cần declared inputs và outputs chính xác.', true, 'Đổi input phải đổi cache key.', 'Nếu không có thể reuse sai.'),
    fill('retry-live', 'Điền thuật ngữ chỉ bước chuyển đường đọc/ghi chính sang đường mới.', 'cutover', 'Thực hiện có guardrails.'),
    choice('retry-read', 'Đo parity khi không muốn tác động user, chọn gì?', 'So đọc và không đổi effect.', [['Shadow read có giới hạn', 'Kiểm có kiểm soát.'], ['Ghi hai lần vào production không dedup', 'Rủi ro dữ liệu.']], [0]),
    choice('retry-phase', 'Sau migration thử, clean build chậm hơn và local edit nhanh hơn. Kết luận gì?', 'Đánh giá theo workload/mục tiêu.', [['Ghi trade-off theo nhóm developer và CI', 'Không kết luận một số.'], ['Chỉ báo chỉ số đẹp', 'Che chi phí.']], [0]),
  ],
  cards: [['old', 'Trước khi loại path cũ cần gì?', 'Parities, migration data, usage giảm, compatibility và owner xác nhận.'], ['cache', 'Ba khái niệm build caching khác gì?', 'Build cache task outputs, configuration cache graph/config, incremental work giảm công bên trong task.']],
})
