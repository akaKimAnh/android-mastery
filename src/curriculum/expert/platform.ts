import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const platformEvolution = kotlinLesson({
  id: 'android-platform-architecture-resilience', topic: 'platform', title: 'Kiến trúc quy mô lớn, plugin boundaries và tiến hóa nền tảng',
  level: 6, module: 'Kiến trúc và nền tảng', prerequisites: ['android-sdk-api-compatibility', 'android-staff-technical-leadership', 'android-looper-binder-rendering'], minutes: 85,
  overview: 'Bảo vệ host khi plugin hoặc dependency lỗi, cô lập quyền và lập kế hoạch đổi contract qua nhiều bản Android và app versions.',
  objectives: ['Định nghĩa plugin boundary versioned và capability tối thiểu.', 'Thiết kế resilience, fallback và observability theo tier.', 'Bảo vệ lựa chọn kiến trúc bằng migration và benchmark có căn cứ.'],
  definitions: [
    ['Plugin boundary', 'Hợp đồng giữa host và extension gồm identity, protocol/version, capabilities, lifecycle, errors và cách cấp quyền.'],
    ['Failure isolation', 'Giới hạn sự cố một module vào scope của nó, ví dụ owner riêng, budget độc lập hoặc process boundary khi rủi ro cần.'],
    ['Compatibility matrix', 'Tập host/plugin, OS/API, ABI, device capability và build config cần hỗ trợ qua migration.'],
  ],
  mechanism: [
    'Giả sử ứng dụng kiểm kê cho 5 nhóm nghiệp vụ. Host sở hữu navigation, auth, storage, logging và UI fallback. Mỗi extension đăng ký capability đọc hoặc thao tác cần thiết qua API typed. Chọn build-time modules/registry đóng trước khi nghĩ runtime plugin. Đừng thực thi code không tin trong cùng process; distribution/version/trust cần model riêng.',
    'Host biết supported protocol range, không suy capability chỉ từ ordinal/version chung. Handshake hỏi phiên bản và khả năng cụ thể, có default khi thiếu. Duy trì contract cũ trong cửa sổ rollout, thử old host/new plugin và new host/old plugin để quyết định reject hoặc degrade. Hợp đồng serialized qua IPC cần schema evolution và ownership rõ.',
    'Bảo vệ resilience bằng time budget, cancellation, bounded queues, fallback cached và degraded UI khi dữ liệu cho phép. Một lỗi plugin không làm host crash nếu failure có thể cô lập. Không catch mọi error rồi tiếp tục trên dữ liệu nửa chừng; transaction/interruption semantics và bảo vệ data nhất quán có ưu tiên.',
    'Tiến hóa platform: dùng public SDK/NDK APIs, guard theo Android API và capability thực nếu cần, test targetSdk mới và thiết bị đại diện. Khi so plugin strategy, đo clean/incremental build, startup, frame/IPC size và chiều dài recovery theo release. Nêu nguồn dữ liệu, môi trường và các giới hạn để quyết định có thể được rà lại.',
  ],
  examples: [
    ['Chọn capability theo version range', 'Host fixture nêu version và capability tối thiểu. Không tải code từ bên ngoài.',
      `data class Offer(val version: Int, val features: Set<String>)
fun supported(offer: Offer): Boolean =
    offer.version in 2..3 && "inventory-read" in offer.features

fun main() {
    println(supported(Offer(3, setOf("inventory-read"))))
    println(supported(Offer(4, setOf("inventory-read"))))
    println(supported(Offer(2, emptySet())))
}`, 'true\nfalse\nfalse',
      'Version tương thích và capability là hai check riêng. Production thêm authenticity và quyền caller.'],
    ['Fallback có trạng thái minh bạch', 'Host phân biệt nguồn live, cached và unavailable.',
      `sealed interface Response {
    data class Ready(val value: String, val cached: Boolean) : Response
    data object Unavailable : Response
}
fun resolve(live: String?, cache: String?): Response = when {
    live != null -> Response.Ready(live, false)
    cache != null -> Response.Ready(cache, true)
    else -> Response.Unavailable
}

fun main() {
    println(resolve(null, "last"))
    println(resolve("new", "last"))
}`, 'Ready(value=last, cached=true)\nReady(value=new, cached=false)',
      'Fallback không giả làm live. Với thông tin có tính giao dịch, cache có thể không hợp lệ; contract phải phân loại dữ liệu.'],
  ],
  applications: [
    ['App nhiều đội phát hành features độc lập', 'Module boundaries typed, contract tests và root provisioning; khởi động features theo nhu cầu.', 'Giảm coupling nhưng thêm compatibility matrix, ownership và backpressure.'],
    ['Tăng targetSdk hoặc thay runtime dependencies', 'Đo compatibility và behavior cohort, feature flag/fallback khi hợp đồng cho phép.', 'Flags kéo dài cũng thành nợ; ghi owner và điều kiện tháo.'],
  ],
  mistakes: [
    ['Load extension tin cậy theo tên plugin mà không kiểm nguồn và quyền.', 'Chủ sở hữu code/capability không xác định.', 'Ưu tiên registry build-time, signed distribution và boundary least privilege.'],
    ['Đo một lần startup debug rồi kết luận plugin architecture nhanh hơn.', 'Điều kiện đo nhiễu và thiếu startup/interaction metrics.', 'Dùng cùng release/device/traffic, so phân bố và costs khác.'],
  ],
  practices: ['Giữ capability nhỏ và có version/owner.', 'Test compatibility matrix, failure injection benign và isolation.', 'Ghi ADR gồm metric, constraint, fallback và plan deprecation.'],
  summary: ['Plugin contract cần version, capability, trust và error model.', 'Resilience là budget và fallback theo contract; tiến hóa nền tảng cần evidence.'],
  glossary: [['Capability negotiation', 'Hai phía xác định behavior/feature hỗ trợ thay vì dựa vào giả định ngầm.'], ['Blast radius', 'Phạm vi người dùng/component chịu ảnh hưởng của một thất bại.']],
  references: [['Android Modularization patterns', 'https://developer.android.com/topic/modularization/patterns'], ['Android Architecture recommendations', 'https://developer.android.com/topic/architecture/recommendations'], ['AOSP Binder overview', 'https://source.android.com/docs/core/architecture/ipc/binder-overview'], ['Android Macrobenchmark', 'https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview']],
  exercises: [
    ['Capability fallback theo phiên bản', 'Viết choose nhận version và supportsBatch. Version 1 dùng Legacy, version 2/3 hỗ trợ batch nếu báo capability, bản lớn hơn trả Disabled.',
      'fun main() {\n    println(choose(1, true))\n    println(choose(2, true))\n    println(choose(4, true))\n}', 'Legacy\nBatch\nDisabled',
      'fun choose(version: Int, supportsBatch: Boolean): String = when {\n    version == 1 -> "Legacy"\n    version in 2..3 && supportsBatch -> "Batch"\n    version in 2..3 -> "Legacy"\n    else -> "Disabled"\n}',
      'Version negotiation không thay trust validation. Khi không hỗ trợ, degrade/reject rõ thay crash.', ['Không bật batch chỉ vì flag ở version ngoài range.', 'Version hợp lệ thiếu capability có fallback.']],
    ['Giữ degraded state đúng miền', 'Viết snapshot trả live trước; chỉ trả cache khi allowStale; nếu không thì null.',
      'fun main() {\n    println(snapshot(null, "cached", true))\n    println(snapshot(null, "cached", false))\n    println(snapshot("live", "cached", false))\n}', 'cached\nnull\nlive',
      'fun snapshot(live: String?, cache: String?, allowStale: Boolean): String? = live ?: if (allowStale) cache else null',
      'Fixture tập trung data policy. UI thật expose cached flag/error và cập nhật observability.', ['Không trả cache cho operation cấm stale.', 'Live ưu tiên.', 'Nêu representation stale của app thực.']],
  ],
  interviews: [
    ['Plugin process isolation giải quyết gì, đánh đổi gì?', 'Thu hẹp crash/memory/capability boundary, thêm IPC, latency, dev setup và lifecycle failure modes.'],
    ['Vì sao version không đủ để quyết định feature?', 'Hai build có cùng protocol nhưng capability/device khác. Negotiate explicit trong trust boundary.'],
    ['Bảo vệ một đề xuất architecture quy mô lớn bằng gì?', 'Constraints, alternatives, ADR, compatibility/migration plan và benchmark có workload/device/log bảo mật rõ.'],
  ],
  quiz: [
    choice('trust', 'Plugin không tin cậy có nên chạy cùng process chỉ vì cùng name?', 'Tên không chứng minh trust hoặc giới hạn quyền.', [['Không, dùng distribution/trust/isolation rõ', 'Thu hẹp ranh giới.'], ['Có, name là quyền', 'Không xác thực.']], [0], 'single', undefined, true),
    truth('fallback', 'Báo cached result như live có thể phá contract.', true, 'Freshness và consistency là observable behavior.', 'Expose degraded status.'),
    fill('blast', 'Điền thuật ngữ tiếng Anh phạm vi chịu tác động của thất bại.', 'blast radius', 'Cô lập để giảm phạm vi.'),
    choice('version', 'Capability plugin nên được kiểm thế nào?', 'Cần cả protocol compatibility và feature.', [['Kiểm version range và capability specific', 'Tách hai khái niệm.'], ['So tên hiển thị', 'Không chứng minh API semantics.']], [0]),
    choice('evidence', 'Chọn phép đo khi đổi plugin architecture.', 'Cần xét developer và runtime impact.', [['Incremental build', 'Ảnh hưởng team.'], ['Startup/IPC latency theo kịch bản', 'Ảnh hưởng user.'], ['Chỉ số thư mục', 'Không đo experience.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-degrade', 'Plugin mới unsupported trên host cũ, phản ứng hợp lý?', 'Cần degrade/reject theo hợp đồng.', [['Không chạy capability không hỗ trợ', 'Báo rõ fallback/unsupported.'], ['Cố gọi bất kỳ entry point', 'Risk crash và behavior sai.']], [0], 'single', undefined, true),
    truth('retry-api', 'Internal API AOSP có thể thay theo platform builds.', true, 'Không có cùng stable contract với SDK public.', 'Ưu tiên API công khai.'),
    fill('retry-support', 'Điền tên tiếng Anh cho bảng tổ hợp host/plugin, OS và cấu hình cần hỗ trợ.', 'compatibility matrix', 'Bao gồm cả previous version khi rollout.'),
    choice('retry-bounds', 'Giữ resilience cho plugin chậm, nên làm gì?', 'Đặt budget và fallback kiểm được.', [['Bounded queue, timeout và degraded policy', 'Giảm tác động.'], ['Queue vô hạn trên Main', 'Tăng latency và memory.']], [0]),
    choice('retry-study', 'Kết luận hiệu năng có giá trị thế nào?', 'Dùng điều kiện so có thể lặp lại.', [['Giữ device/build/workload và nêu thống kê', 'Có thể audit.'], ['Một run warm debug vô ánh xạ', 'Không đủ.']], [0]),
  ],
  cards: [['plugin', 'Plugin boundary cần hợp đồng gì?', 'Trust/identity, version, capability, lifecycle, errors, data scope và owner.'], ['resilience', 'Fallback là gì khi cached không được phép?', 'Trả trạng thái không khả dụng rõ, không giả thành công.']],
})
