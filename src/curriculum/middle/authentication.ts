import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const authentication = kotlinLesson({
  id: 'android-auth-webview-boundaries', topic: 'auth-webview', title: 'Bảo vệ WebView bridge và đăng nhập OAuth/PKCE',
  level: 3, module: 'Bảo mật ứng dụng', prerequisites: ['android-http-retrofit', 'android-components-lifecycle'], minutes: 65,
  overview: 'Giới hạn quyền của nội dung trong WebView. Với OAuth, giữ thông tin xác minh riêng cho từng yêu cầu cấp quyền.',
  assumptions: 'Ví dụ Kotlin/JVM dùng dữ liệu thử. Android thực tế dùng thư viện OAuth/OIDC được duy trì và user-agent bên ngoài như Custom Tabs hoặc browser. Cần cấu hình provider và redirect đúng theo ứng dụng.',
  objectives: ['Lý giải rủi ro của bridge khi không kiểm được nguồn gọi.', 'Giải thích vai trò PKCE, state và redirect validation.', 'Tách auth state, dữ liệu nhạy cảm và error state của giao diện.'],
  definitions: [
    ['WebView native bridge', 'Cơ chế nối JavaScript với mã native có thể mang quyền của ứng dụng. Bề mặt bridge phải nhỏ và chỉ có ở môi trường tin cậy.'],
    ['PKCE', 'Proof Key for Code Exchange. Client tạo verifier và gửi challenge ở authorization; khi đổi code lấy token, server kiểm verifier tương ứng.'],
    ['OAuth và OIDC', 'OAuth cấp quyền truy cập tài nguyên. OpenID Connect bổ sung identity protocol trên OAuth, có ID token và các bước xác minh riêng.'],
  ],
  mechanism: [
    'Mặc định không bật JavaScript/bridge nếu WebView chỉ hiện tài liệu tĩnh. Với nội dung không tin cậy, ưu tiên user-agent bên ngoài. Tránh phơi bridge với nội dung/frames không xác định được quyền. Allowlist phải xét URL parse, scheme, hostname và policy redirect, không chỉ kiểm substring. addJavascriptInterface đơn giản phơi đối tượng cho frame và không đưa origin của bên gọi cho native API.',
    'Native app là public client; không dựa vào secret nhúng trong APK. Dùng Authorization Code + PKCE S256 theo provider. Verifier entropy cao do secure RNG cho từng request, challenge là base64url không padding của SHA-256. PKCE ràng buộc code với verifier, không thay các kiểm tra redirect URI, state và cấu hình provider.',
    'App lưu transaction state hiệu lực ngắn theo từng lần authorization. Khi callback đến, xác minh đúng transaction và kết quả/error theo cam kết của API thư viện. Nếu xác thực danh tính bằng OIDC, kiểm ID token theo issuer/audience/signature/expiry và nonce theo flow; không dùng access token như bằng chứng identity.',
    'Không ghi authorization code, verifier hay token vào log, deep link tùy ý hoặc analytics. Giảm scope, chọn nơi lưu token theo threat model và có cách thu hồi/đăng xuất. UI có state riêng cho Cancelled, Pending, Authenticated và Error.',
  ],
  examples: [
    ['Challenge PKCE S256 với test vector', 'Dùng verifier cố định từ fixture RFC để kiểm encoding. Production tạo verifier ngẫu nhiên mới; không dùng test vector làm credential.',
      `import java.nio.charset.StandardCharsets
import java.security.MessageDigest
import java.util.Base64

fun challenge(verifier: String): String {
    val bytes = verifier.toByteArray(StandardCharsets.US_ASCII)
    val digest = MessageDigest.getInstance("SHA-256").digest(bytes)
    return Base64.getUrlEncoder().withoutPadding().encodeToString(digest)
}

fun main() {
    println(challenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"))
}`, 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
      'Dùng base64url, không padding. Mẫu kiểm biến đổi S256, không phải toàn bộ auth flow.'],
    ['Không xử lý callback mâu thuẫn fixture', 'Hàm đối chiếu state/expiry đã parse từ một callback thử; production dùng framework/provider SDK kiểm toàn bộ request.',
      `data class Pending(val state: String, val validUntil: Long)
fun matches(pending: Pending?, returnedState: String?, now: Long): Boolean =
    pending != null && returnedState != null &&
        now < pending.validUntil && pending.state == returnedState

fun main() {
    println(matches(Pending("request-1", 10), "request-1", 5))
    println(matches(Pending("request-1", 10), "request-2", 5))
    println(matches(Pending("request-1", 10), "request-1", 10))
}`, 'true\nfalse\nfalse',
      'So state giúp gắn callback vào transaction. Ở app thật còn kiểm URI, issuer/nonce khi phù hợp, dùng một lần và trao đổi token qua thư viện.'],
  ],
  applications: [
    ['Đăng nhập nhà cung cấp bên ngoài', 'Mở system browser/Custom Tabs, dùng thư viện có authorization code + PKCE và cấu hình callback.', 'Chuyển ngữ cảnh UI nhưng tạo trust boundary với user-agent phù hợp.'],
    ['Hiển thị tài liệu nội bộ tĩnh', 'Ưu tiên không JS/bridge, mở link ngoài qua user action.', 'Một số giao diện tương tác cần thiết thì tách scope, hạn chế origin/frames và kiểm toàn bộ quyền native được expose.'],
  ],
  mistakes: [
    ['Dùng URL top-level làm căn cứ tin mọi frame có bridge.', 'Frame khác cũng có thể thấy bridge native của API thông thường.', 'Không expo bridge cho nội dung không xác định. Tách nội dung và dùng policy origin phù hợp API đã kiểm.'],
    ['Nhầm PKCE thay state/redirect validation.', 'Mỗi cơ chế bảo vệ một ranh giới khác.', 'Dùng auth library và cấu hình đầy đủ, test cancel và mismatched callback.'],
  ],
  practices: ['Không nhúng client secret làm bí mật của public client.', 'Ghi log tối thiểu và bỏ credential khỏi URL/analytics.', 'Review module đăng nhập và WebView theo threat model.'],
  summary: ['Giảm quyền WebView và tách nguồn không tin cậy.', 'Native OAuth dùng external user-agent; PKCE, state, redirect và OIDC validation có nhiệm vụ riêng.'],
  glossary: [['Verifier', 'Giá trị bí mật ngắn hạn của một authorization request, dùng để đổi code.'], ['Redirect URI', 'Endpoint/URI app đã đăng ký để nhận kết quả authorization.']],
  references: [['Android WebView Native bridges', 'https://developer.android.com/privacy-and-security/risks/insecure-webview-native-bridges'], ['RFC 8252 Native apps', 'https://www.rfc-editor.org/rfc/rfc8252'], ['RFC 7636 PKCE', 'https://www.rfc-editor.org/rfc/rfc7636']],
  exercises: [
    ['Từ chối trạng thái không khớp', 'Viết accepts giữa expected và callback state. Match chỉ khi expected có nội dung và callback đúng giá trị.',
      'fun main() {\n    println(accepts("lab-1", "lab-1"))\n    println(accepts("lab-1", null))\n    println(accepts("lab-1", "other"))\n}', 'true\nfalse\nfalse',
      'fun accepts(expected: String, returned: String?): Boolean = expected.isNotBlank() && returned == expected',
      'Bài kiểm một predicate nhỏ dùng test data; full auth handler dùng library và transaction context.', ['Missing và mismatch bị từ chối.', 'Không bỏ check khi null.']],
    ['Ẩn bí mật trong chẩn đoán', 'Viết note chỉ ghi trạng thái đăng nhập và mã lỗi tùy chọn. Token input không được đưa vào string output.',
      'data class AuthReport(val status: String, val error: String?, val token: String?)\n\nfun main() {\n    println(note(AuthReport("error", "timeout", "sensitive")))\n    println(note(AuthReport("done", null, "hidden")))\n}', 'status=error code=timeout\nstatus=done',
      'fun note(report: AuthReport): String = "status=" + report.status + (report.error?.let { " code=" + it } ?: "")',
      'Chỉ dùng error code đã chuẩn hóa; không truyền body server hoặc exception tùy ý chứa credential.', ['Không có token hoặc toString toàn report.', 'Error vắng không tạo code rỗng.']],
  ],
  interviews: [
    ['PKCE bảo vệ bước nào?', 'Token endpoint kiểm verifier khớp challenge của authorization request để ràng buộc code với bên tạo verifier.'],
    ['OAuth access token đủ để xác thực danh tính không?', 'Không dùng thay ID token và validation OIDC. OAuth là authorization; identity cần contract phù hợp.'],
    ['Vì sao không nhúng secret trong native app?', 'App phân phối là public client, secret nhúng không giữ được bí mật theo trust model.'],
  ],
  quiz: [
    choice('bridge', 'WebView hiển thị tài liệu từ bên ngoài và không cần gọi chức năng Android. Nên cấu hình cầu nối JavaScript như thế nào?', 'Giảm quyền mặc định.', [['Không bật bridge', 'Không phơi API native không cần.'], ['Bật bridge toàn quyền rồi kiểm title', 'Title không xác thực caller.']], [0], 'single', undefined, true),
    truth('pkce', 'Dùng PKCE cho phép bỏ kiểm tra `state`, URI chuyển hướng và các bước xác thực OIDC khác.', false, 'Các ràng buộc có mục đích riêng.', 'Giữ validation theo flow.'),
    fill('pkce-mode', 'Trong PKCE, giá trị `code_challenge_method` nào chỉ định phương pháp dùng SHA-256? Nhập đúng chữ hoa.', 'S256', 'S256 = base64url của SHA-256.'),
    choice('native-agent', 'Ứng dụng Android nên mở trang cấp quyền OAuth bằng thành phần nào?', 'Dùng external user-agent phù hợp RFC Provider.', [['Browser hoặc Custom Tabs', 'Giữ boundary user-agent.'], ['Tạo WebView bridge thu thập password', 'Sai trust boundary.']], [0]),
    choice('logs', 'Những dữ liệu xác thực nào cần loại khỏi log?', 'Tránh rò credential/token material.', [['Access token', 'Thông tin xác thực.'], ['Code verifier', 'Bí mật ngắn hạn.'], ['Mã lỗi đã chuẩn hóa không có credential', 'Có thể giữ khi cần chẩn đoán và privacy cho phép.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-public', 'Ứng dụng OAuth được phân phối dưới dạng APK và không thể giữ bí mật client an toàn. OAuth xếp ứng dụng này vào nhóm nào?', 'Không có cách bảo đảm secret nhúng.', [['Public client', 'Dùng cơ chế như PKCE.'], ['Confidential vì obfuscation', 'Obfuscation không biến APK thành secret store.']], [0], 'single', undefined, true),
    truth('retry-frame', 'Biết URL của trang chính trong WebView đủ để tin cậy nguồn của mọi frame gọi `addJavascriptInterface`.', false, 'Không suy được caller origin từ top-level URL.', 'Giới hạn trust boundary.'),
    fill('retry-identity', 'OpenID Connect được viết tắt thế nào?', 'OIDC', 'OIDC bổ sung ID token và identity validation.', true),
    choice('retry-state', 'Giá trị `state` trong callback không khớp với yêu cầu đăng nhập đang chờ. Ứng dụng nên làm gì?', 'Transaction không khớp.', [['Từ chối và ghi mã lỗi không chứa bí mật', 'Không đổi code lấy token từ callback này.'], ['Bỏ qua mismatch nếu có code', 'Phá kiểm ràng buộc request.']], [0]),
    choice('retry-idtoken', 'Theo OIDC, dùng token nào sau khi đã xác thực chữ ký và các claim cần thiết để xác minh danh tính người dùng?', 'Theo OIDC validate ID token và thông tin issuer/audience.', [['ID token đã được kiểm xác thực', 'Có contract xác minh.'], ['Access token bất kỳ không validate', 'Không thể suy identity an toàn.']], [0]),
  ],
  cards: [['pkce', 'Verifier và challenge đi ở hai bước nào?', 'Challenge ở authorization request; verifier ở token exchange.'], ['webview', 'Khi tài liệu không cần quyền native, WebView nên cấu hình gì?', 'Tắt bridge và tránh JS khi nội dung không cần.']],
})
