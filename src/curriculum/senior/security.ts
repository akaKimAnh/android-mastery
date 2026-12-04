import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const security = kotlinLesson({
  id: 'android-threat-model-keystore-tls', topic: 'security', title: 'Threat modeling, Keystore, TLS và quyền Android',
  level: 4, module: 'Bảo mật ứng dụng', prerequisites: ['android-auth-webview-boundaries', 'android-room-and-storage'], minutes: 75,
  overview: 'Xác định dữ liệu cần bảo vệ, dữ liệu đi qua đâu và bên nào được quyền đọc. Chọn biện pháp theo rủi ro và kiểm tra trên bản phát hành.',
  assumptions: 'Mẫu Android Keystore dùng API 23 trở lên. Mẫu config TLS dùng Network Security Configuration API 24 trở lên; cần xác minh thư viện và target thực. Ví dụ giả định ứng dụng sở hữu luồng mã hóa, không xử lý hạ tầng bên ngoài.',
  objectives: ['Vẽ tài sản/biên tin cậy và chọn kiểm soát ưu tiên.', 'Phân biệt khóa Keystore, ciphertext và TLS.', 'Giảm quyền, exported components và log nhạy cảm theo nguyên tắc OWASP mobile.'],
  definitions: [
    ['Threat model', 'Mô hình đánh giá tài sản cần bảo vệ, actor, luồng dữ liệu qua biên, giả định và kiểm soát có thể xác minh.'],
    ['Android Keystore', 'Provider quản lý khóa với mục đích/chế độ được giới hạn. Key material có thể không xuất được; mức phần cứng phụ thuộc thiết bị.'],
    ['TLS', 'Kênh bảo vệ dữ liệu đang truyền và xác thực đối tác theo trust configuration hợp lệ. Không thay kiểm quyền/validation ứng dụng.'],
  ],
  mechanism: [
    'Liệt kê tài sản như access token, lịch sử đọc hoặc bản ghi cá nhân. Vẽ luồng vào ra qua app, storage, server và logs. Với mỗi biên hỏi ai được phép gọi/đọc/ghi, hậu quả nếu sai, và test nào chứng minh kiểm soát. Gắn rủi ro vào phạm vi MASVS phù hợp như STORAGE, NETWORK, PLATFORM hoặc AUTH.',
    'Keystore bảo vệ vật liệu khóa và cách dùng. Khi mã hóa dữ liệu dùng thuật toán tích hợp như AEAD AES-GCM, quản IV/nonce duy nhất do provider sinh, lưu metadata và ciphertext cần thiết, xác minh tag khi giải mã. Quyết định rotation, xóa và backup: restore ciphertext sang thiết bị không có key đúng có thể không giải được.',
    'Dùng HTTPS và kiểm CA/hostname mặc định hoặc platform config được xác minh; đừng chấp nhận mọi certificate. Nếu cần debug CA, dùng debug-only configuration và kiểm release tách biệt. Pinning thay mô hình tin cậy nhưng có chi phí rotation và recovery; dùng khi threat model và vận hành đủ rõ.',
    'Giảm exported components và permissions theo chức năng. Với exported entry point, validate Intent/data và kiểm quyền hoặc identity phù hợp, xử lý trường hợp người dùng từ chối permission. Không ghi secrets, headers, dữ liệu cá nhân vào crash log/analytics. Dùng mã lỗi/correlation ID không nhạy cảm.',
  ],
  examples: [
    ['Tạo khóa mục đích encrypt/decrypt', 'Phần cấu hình provider dựa API 23+, gọi khi alias mới, trong mô-đun Android của bài.',
      `import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey

fun createKey(alias: String): SecretKey {
    val generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
    val purpose = KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
    generator.init(
        KeyGenParameterSpec.Builder(alias, purpose)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .build()
    )
    return generator.generateKey()
}`, 'Provider tạo khóa AES với alias mới và policy GCM. Caller giữ alias và dùng key theo mode đã đăng ký, không xuất key ra log.',
      'Mẫu chỉ tạo key, không thay policy lưu ciphertext/IV hoặc xử lý key mất. Định nghĩa rotate và test trường hợp restore trước khi dùng production.', 'android'],
    ['Log theo danh sách trường cho phép', 'Luồng upload tạo event chỉ gồm operation và status đã chuẩn hóa.',
      `data class Event(val name: String, val code: Int, val payload: String?)

fun safeLog(event: Event): String = "op=" + event.name + " status=" + event.code

fun main() {
    println(safeLog(Event("upload", 403, "token=demo-fixture")))
}`, 'op=upload status=403',
      'name trong fixture là mã nội bộ, production có thể dùng enum hoặc sanitize. Không format toàn bộ data class.'],
  ],
  applications: [
    ['Lưu secret cần giải mã sau', 'Áp threat model, Keystore cho key và persist ciphertext/IV/tag theo định dạng phù hợp.', 'Key invalidation/rotate cần recovery. Nếu có thể giảm lưu secret, giữ lifetime ngắn hơn.'],
    ['Internal Activity và deep links', 'Giữ exported=false nếu nội bộ; với entry public tối thiểu, validate input và enforce authorization.', 'Tích hợp ngoài app đòi contract phát hành rõ, giới hạn cả URI và actions.'],
  ],
  mistakes: [
    ['Bỏ xác minh hostname/chứng chỉ để debug.', 'Giảm trust cho cả build nếu không tách.', 'Giữ platform validation, debug override có ranh giới build.'],
    ['Dùng cùng IV GCM lặp với một khóa.', 'Phá giả định an toàn của AEAD.', 'Để provider sinh IV mới và lưu cùng ciphertext.'],
  ],
  practices: ['Test missing/denied permission, unauthorized entry point và release manifest.', 'Đối chiếu MASVS với threat model thực, tránh coi checklist là chứng nhận.', 'Đừng log credential kể cả debug trên thiết bị thử.'],
  summary: ['Keystore giữ key, storage giữ dữ liệu mã hóa, TLS giữ kênh truyền.', 'Giảm exported surface, kiểm quyền ở boundary và audit release configuration.'],
  glossary: [['AEAD', 'Authenticated encryption with associated data, bảo vệ bí mật và toàn vẹn theo hợp đồng.'], ['Trust anchor', 'CA hoặc root được coi là nguồn tin cậy trong xác minh chứng chỉ.']],
  references: [['Android Android Keystore system', 'https://developer.android.com/privacy-and-security/keystore'], ['Android Network security configuration', 'https://developer.android.com/privacy-and-security/security-config'], ['OWASP MASVS', 'https://mas.owasp.org/MASVS/']],
  exercises: [
    ['Phân loại quyền của handler', 'Viết permitted trả true nếu request nội bộ hoặc nếu exported và callerAuthorized. Đây là model quyết định thử, không dùng thay API permission thực.',
      'fun main() {\n    println(permitted(false, true, false))\n    println(permitted(true, false, false))\n    println(permitted(true, false, true))\n}', 'true\nfalse\ntrue',
      'fun permitted(exported: Boolean, internal: Boolean, callerAuthorized: Boolean): Boolean =\n    internal || (exported && callerAuthorized)',
      'External request chỉ có đường đi nếu component public và quyền hợp lệ. Thực tế cần xác minh identity/permission chứ không tin bool từ Intent.', ['Không cấp cho external unauthorized.', 'Tách component capability và caller authorization.']],
    ['Tối giản log error', 'Viết message chỉ ghi mã lỗi nội bộ đã chuẩn hóa. Nếu unrecognized trả UNKNOWN. Không ghi token hay raw exception.',
      'fun main() {\n    println(message("NETWORK", "fixture-token"))\n    println(message("raw:private", "fixture-token"))\n}', 'failure=NETWORK\nfailure=UNKNOWN',
      '@Suppress("UNUSED_PARAMETER")\nfun message(raw: String, token: String): String {\n    val code = if (raw in setOf("NETWORK", "AUTH", "STORAGE")) raw else "UNKNOWN"\n    return "failure=" + code\n}',
      'Fixture mang token để xác minh output không chứa. API log thực nên không nhận token ngay từ đầu.', ['Không in token.', 'Allowlist code.', 'Unknown chưa bị ghi raw.']],
  ],
  interviews: [
    ['Keystore có bảo vệ mọi plaintext trong process không?', 'Không. Key material được bảo vệ tốt hơn; process vẫn có thể đọc plaintext trong scope và dùng khóa theo quyền.'],
    ['TLS pinning đánh đổi gì?', 'Giảm trust tập CA/keys nhưng tăng rủi ro outage nếu rotation, pin backup hoặc recovery không chuẩn bị.'],
    ['Kiểm exported component ở đâu?', 'Merged manifest theo variant và test permission/input ở entry points cho cả release.'],
  ],
  quiz: [
    choice('debugtls', 'Bản gỡ lỗi cần tin một chứng chỉ CA để kiểm thử qua proxy. Cách nào giữ được xác thực chứng chỉ của bản phát hành?', 'Cấu hình tin chứng chỉ dùng riêng cho debug giữ được cơ chế xác thực TLS của bản phát hành.', [['Chỉ cho phép CA thử nghiệm ở bản debug và kiểm tra cấu hình bản release', 'Release giữ validation đúng policy.'], ['Tắt kiểm tra chứng chỉ cho mọi bản build', 'Phá xác thực kênh.']], [0], 'single', undefined, true),
    truth('keys', 'Android Keystore có thể thay TLS để bảo vệ dữ liệu đang truyền trên mạng.', false, 'Keystore quản key, TLS bảo vệ kênh và xác thực peer.', 'Cần phân biệt trust boundaries.'),
    fill('masvs', 'Chuẩn OWASP dùng để xác minh bảo mật ứng dụng di động có tên viết tắt là gì?', 'MASVS', 'Mobile Application Security Verification Standard.', true),
    choice('gcm', 'Khi mã hóa bằng AES-GCM nhiều lần với cùng một khóa, các IV cần đáp ứng điều kiện nào?', 'Tránh reuse IV.', [['Mới theo mỗi operation theo API/provider', 'Bảo toàn giả định GCM.'], ['Cố định để dễ decode lại', 'Phá yêu cầu nonce uniqueness.']], [0]),
    choice('permissions', 'Một thành phần được công khai cho ứng dụng khác gọi. Những biện pháp nào phù hợp để xác thực yêu cầu đến?', 'Phải kiểm input và caller theo cam kết của API.', [['Validate extras và URI', 'Không tin dữ liệu ngoài.'], ['Kiểm quyền/identity thích hợp', 'Public không có nghĩa authorized.'], ['Tin mọi request vì có Intent', 'Không có xác thực mặc định như vậy.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-root', 'Bản sao lưu có dữ liệu đã mã hóa, nhưng thiết bị mới không có khóa cũ. Điều gì có thể xảy ra khi khôi phục?', 'Khóa không xuất và thường không được di chuyển cùng file backup.', [['Không giải mã được; cần recovery có policy', 'Thiết kế xử lý invalid key.'], ['Tự giải mã vì alias giống', 'Alias không là key material.']], [0], 'single', undefined, true),
    truth('retry-log', 'Công cụ báo lỗi tự động luôn loại bỏ toàn bộ token trước khi gửi báo cáo.', false, 'App cần chủ động sanitize fields.', 'Không ghi raw headers hoặc exception chứa bí mật.'),
    fill('retry-export', 'Đặt giá trị nào cho `android:exported` của một thành phần chỉ được dùng bên trong ứng dụng?', 'false', 'Không công bố qua apps khác theo mặc định.'),
    choice('retry-threat', 'Khi đánh giá bảo mật của tệp cache, bạn nên xác định điều gì trước?', 'Xác định asset, actor và dữ liệu đi qua đâu.', [['Xác định loại dữ liệu, ai đọc và lifetime', 'Chọn controls phù hợp.'], ['Bật hết permission cho chắc', 'Tăng bề mặt.']], [0]),
    choice('retry-hostname', 'So khớp tên máy chủ trong TLS giúp xác minh điều gì về phía bên kia kết nối?', 'Kiểm peer certificate khớp tên đích.', [['Xác thực đối tác của kết nối', 'Không thay authorization app.'], ['Tạo khóa AES at-rest', 'Khác bối cảnh.']], [0]),
  ],
  cards: [['crypto', 'Keystore và TLS chịu trách nhiệm gì?', 'Keystore quản key trên thiết bị; TLS bảo vệ/xác thực kênh truyền.'], ['export', 'Component nội bộ và component public xử lý sao?', 'Internal thường exported=false; public validate input và quyền tại entry.']],
})
