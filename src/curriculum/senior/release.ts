import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const release = kotlinLesson({
  id: 'android-ci-signing-rollout', topic: 'release', title: 'Ký ứng dụng, phát hành theo từng đợt và xử lý lỗi với CI/CD',
  level: 4, module: 'Build và phát hành', prerequisites: ['android-gradle-r8', 'android-testing-behavior', 'android-threat-model-keystore-tls'], minutes: 65,
  overview: 'Gắn kết quả kiểm thử, thông tin ký và gói cài đặt với cùng một bản phát hành. Dùng số liệu theo dõi để quyết định khi nào mở rộng rollout.',
  assumptions: 'Workflow minh họa Android app phân phối qua Play App Signing. Quy trình store và chính sách phiên bản phải kiểm theo tài khoản và thiết bị mục tiêu trước khi áp dụng.',
  objectives: ['Phân biệt CI validation và quyền phát hành.', 'Giải thích upload key/app signing key và bảo toàn metadata artifact.', 'Chọn guardrail, halt, kill switch và fix-forward theo rủi ro.'],
  definitions: [
    ['CI và CD', 'CI kiểm thay đổi và tạo artifact có truy vết. CD đưa artifact qua các môi trường với rule/approval định nghĩa trước.'],
    ['Signing', 'Ký artifact để hệ thống xác minh danh tính và toàn vẹn. Play App Signing tách upload key của developer khỏi app signing key dùng cho APK do Play phân phối.'],
    ['Staged rollout', 'Phát update tới một tỷ lệ users, xem guardrails rồi tăng dần hoặc halt. Halt không gỡ bản đã cài khỏi máy người dùng.'],
  ],
  mechanism: [
    'Pipeline thường phân lint/type/unit/instrumentation, build release minified, kiểm upgrade cũ→mới và smoke. Build artifact một lần trong môi trường kiểm soát; ghi commit, versionCode, mapping, test results và checksum. Promote cùng bytes đã kiểm; việc rebuild cạnh release làm mất liên kết bằng chứng.',
    'Giữ credentials ký và store trong môi trường có quyền hạn hẹp, không commit keystore mật khẩu hoặc in secrets. Với Play App Signing, upload key xác minh artifact upload, store dùng app signing key ký bản phân phối. Kiểm certificate strategy cho các API dựa fingerprint và kế hoạch recovery.',
    'Chọn cohort nhỏ và cửa sổ quan sát theo traffic. Theo crash/ANR, luồng quan trọng thành công, regression migration. Nếu vượt guardrails, halt tăng phạm vi, lấy evidence, dùng server configuration/kill switch đã test nếu có, hoặc phát fix-forward versionCode cao hơn. Kiểm compatibility data/schema trước mọi phương án quay về code cũ.',
    'Các phiên bản cũ và mới cùng tồn tại. Backend contract cần đọc/ghi theo cả hai trong giai đoạn chuyển, tránh xóa field sớm. Staged rollout không thay test, chỉ giới hạn phạm vi và giúp thu quan sát thực.',
  ],
  examples: [
    ['Kiểm guardrail fixture trước khi tăng rollout', 'Nguồn số liệu giả để luyện quyết định, không phải ngưỡng Play áp cho mọi app.',
      `fun decision(samples: Int, failures: Int): String {
    require(samples >= 0 && failures in 0..samples)
    if (samples < 100) return "wait"
    return if (failures.toDouble() / samples > 0.02) "halt" else "review"
}

fun main() {
    println(decision(20, 0))
    println(decision(200, 8))
    println(decision(200, 2))
}`, 'wait\nhalt\nreview',
      'Không xem 0/20 là bằng chứng đủ. Kết quả review cần thêm cohort/device metrics và approvals đã định.'],
    ['Manifest release artifact đơn giản', 'Giữ mapping nếu release đã minified và gắn đúng build.',
      `data class Release(val build: String, val minified: Boolean, val mappingFor: String?)
fun canPromote(value: Release): Boolean =
    !value.minified || value.mappingFor == value.build

fun main() {
    println(canPromote(Release("a13", true, "a13")))
    println(canPromote(Release("a13", true, "a12")))
}`, 'true\nfalse',
      'Fixture chỉ xác minh mapping provenance. Pipeline còn kiểm signing, versionCode, checksum và test.'],
  ],
  applications: [
    ['Migration schema có thể ảnh hưởng bản rollback', 'Thiết kế mở rộng trước, đọc được song song, backfill rồi mới loại trường sau thời gian an toàn.', 'Tốn thời gian duy trì hai contract nhưng giảm risk hay lock-in bản đã nâng schema.'],
    ['Release chứa thay đổi hành vi lớn', 'Rollout nhỏ cùng metrics và kill switch đã kiểm thử khi phù hợp.', 'Điều kiện remote/offline có thể giữ flag cũ. Fix-forward cần luôn sẵn kế hoạch.'],
  ],
  mistakes: [
    ['Halt rollout và coi lỗi mất trên máy đã update.', 'Halt ngừng phân phối thêm; installs cũ vẫn chạy bản lỗi.', 'Giảm tác động bằng config hoặc phát bản sửa và đo recovery.'],
    ['Dùng mapping của bản gần nhất để giải stack.', 'Obfuscation mapping theo artifact.', 'Lưu mapping với identifier và verify build provenance.'],
  ],
  practices: ['Có quyền phát hành tách khỏi PR validation.', 'Kiểm upgrade bản đang live vào bản mới.', 'Định nghĩa tiêu chí halt, fix-forward và người sở hữu.'],
  summary: ['Giữ bằng chứng theo đúng bytes phát hành.', 'Phased rollout giới hạn thiệt hại, không tự downgrade thiết bị đã cập nhật.'],
  glossary: [['Artifact provenance', 'Bằng chứng artifact đến từ commit và môi trường xác định.'], ['Fix-forward', 'Phát phiên bản mới để sửa sai sót của release đang dùng.']],
  references: [['Android Sign your app', 'https://developer.android.com/studio/publish/app-signing'], ['Play Console Staged rollouts', 'https://support.google.com/googleplay/android-developer/answer/6346149']],
  exercises: [
    ['Kiểm versionCode', 'Viết allowed yêu cầu proposed lớn hơn version hiện tại và cả hai dương trong fixture.',
      'fun main() {\n    println(allowed(20, 21))\n    println(allowed(20, 20))\n    println(allowed(20, 19))\n}', 'true\nfalse\nfalse',
      'fun allowed(current: Int, proposed: Int): Boolean = current > 0 && proposed > current',
      'Quy tắc fixture không thay toàn bộ check store. Giữ version monotonic và kiểm backend/data compatibility.', ['Chặn equal/downgrade.', 'Chấp nhận tăng.']],
    ['Stop khi crash vượt ngưỡng', 'Viết pause khi users >= 50 và crashes >= 4; nếu chưa đủ sample, trả false trong fixture (không đồng nghĩa promote).',
      'fun main() {\n    println(pause(40, 4))\n    println(pause(60, 4))\n    println(pause(100, 1))\n}', 'false\ntrue\nfalse',
      'fun pause(users: Int, crashes: Int): Boolean = users >= 50 && crashes >= 4',
      'Pause=false ở mẫu hẹp không đủ để promote. Production dùng baseline, tỷ lệ và thời gian quan sát.', ['Kiểm đúng cận.', 'Giải thích khác biệt không halt và promote.']],
  ],
  interviews: [
    ['Upload key khác app signing key?', 'Upload key xác thực upload; app signing key được Play dùng ký bản phân phối khi tham gia Play App Signing.'],
    ['Halt rollout có rollback thiết bị không?', 'Không tự gỡ bản đã cài; cần giảm thiệt hại hoặc fix-forward.'],
    ['Tại sao backend cần hỗ trợ nhiều version khi rollout?', 'Người dùng không cập nhật đồng thời; contract không tương thích có thể phá phiên bản cũ đang live.'],
  ],
  quiz: [
    choice('halt', 'Dừng phát hành theo đợt (staged rollout) ảnh hưởng thế nào đến việc phân phối phiên bản?', 'Ngăn mở rộng bản lỗi tới thêm người dùng.', [['Dừng phân phối thêm theo rollout', 'Đã cài vẫn cần xử lý riêng.'], ['Tự downgrade mọi máy', 'Không có quy ước rõ ràng đó.']], [0], 'single', undefined, true),
    truth('artifact', 'Hai tệp kết quả build có cùng tên luôn chứa chính xác cùng nội dung, kể cả khi build lại ở thời điểm khác.', false, 'Build inputs có thể khác.', 'Promote cùng bytes hoặc xác minh reproducibility.'),
    fill('code', 'Android dùng trường nào để so thứ tự phiên bản khi cập nhật ứng dụng?', 'versionCode', 'Version code chọn bản mới hơn theo quy tắc phát hành.'),
    choice('key', 'Ứng dụng dùng Play App Signing. Google Play kiểm tra chữ ký bundle tải lên dựa trên khóa nào?', 'Upload key dùng xác thực artifact được gửi.', [['Upload key', 'Khác app signing key phân phối.'], ['Debug key luôn đủ', 'Không dùng keystore debug cho release.']], [0]),
    choice('artifact-set', 'Nên lưu những thông tin nào cùng bản phát hành để truy vết và đọc báo lỗi về sau?', 'Provenance gồm test/build/debug artifacts.', [['Commit và checksum', 'Gắn đúng artifact.'], ['Mapping tương ứng', 'Phục vụ retrace.'], ['Mật khẩu chỉnh trong log', 'Secret không được công bố.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-signed', 'Bản đã phát hành nâng cấu trúc SQLite lên phiên bản mới. Khi sửa lỗi, hướng xử lý nào giữ khả năng đọc dữ liệu người dùng?', 'Xem dữ liệu đã đổi và versionCode.', [['Fix-forward tương thích schema mới hoặc mitigation đã test', 'Không assume downgrade.'], ['Cài bản thấp hơn lên toàn bộ ngay', 'Có thể vi phạm update/schema.']], [0], 'single', undefined, true),
    truth('retry-sample', 'Chạy thử 10 lần không gặp crash là đủ để khẳng định bản phát hành an toàn cho mọi nhóm người dùng.', false, 'Sample nhỏ có độ không chắc cao.', 'Xem guardrails và phân bố.'),
    fill('retry-name', 'Phát hành một phiên bản mới có số phiên bản cao hơn để sửa bản đang lưu hành gọi là gì? Nhập thuật ngữ tiếng Anh.', ['fix-forward', 'fix forward'], 'Fix-forward phát hành phần sửa tiếp theo mà không cần quay về bản nhị phân cũ.', true),
    choice('retry-secret', 'Nên lưu thông tin bí mật dùng để ký bản phát hành ở đâu trong hệ thống CI?', 'Giữ quyền truy cập hẹp và tách build output/log.', [['Secret store CI phù hợp', 'Không commit key.'], ['Repository public cùng workflow', 'Rò credential.']], [0]),
    choice('retry-minified', 'Vì sao cần kiểm thử riêng bản phát hành đã thu gọn và tối ưu bằng R8?', 'R8 và manifest/config variant khác debug.', [['Để phát hiện behavior chỉ lỗi ở artifact ship', 'Như reflection/keep rules.'], ['Không cần vì unit debug pass', 'Không bao phủ artifact.']], [0]),
  ],
  cards: [['halt', 'Halt có đưa máy đã update về bản trước?', 'Không. Cần mitigation hoặc fix-forward.'], ['signing', 'Upload key và app signing key khác gì?', 'Upload xác thực artifact gửi lên; app signing dùng cho gói phân phối.']],
})
