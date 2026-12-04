import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const sdkDesign = kotlinLesson({
  id: 'android-sdk-api-compatibility', topic: 'sdk', title: 'Thiết kế và phát hành SDK tương thích qua các phiên bản',
  level: 6, module: 'Kiến trúc và nền tảng', prerequisites: ['kotlin-compiler-coroutine-bytecode', 'android-ci-signing-rollout', 'android-feature-modules-boundaries'], minutes: 85,
  overview: 'Thiết kế SDK để ứng dụng cũ vẫn chạy với bản mới. Ghi rõ cam kết với bên gọi và giấu kiểu dữ liệu của thư viện nội bộ khi không cần công khai.',
  objectives: ['Phân biệt source, binary và behavioral compatibility.', 'Thiết kế API hẹp, kế hoạch deprecation, bridge và version.', 'Kiểm artifact đã publish, metadata và dependency isolation qua fixtures.'],
  definitions: [
    ['Source compatibility', 'Mã nguồn consumer cũ vẫn compile được với SDK mới. Thay tên parameter có thể phá named call dù JVM method giữ descriptor.'],
    ['Binary compatibility', 'Consumer bytecode cũ liên kết/chạy được với SDK mới mà không biên dịch được lại. Thay signature public có thể gây linkage error.'],
    ['Behavioral compatibility', 'Các hợp đồng quan sát được như input miền, kết quả, thứ tự callback, lỗi và threading vẫn phù hợp.'],
    ['SemVer', 'Major cho incompatible public API, minor cho phần thêm backward-compatible, patch cho sửa backward-compatible trong quy ước đã công bố.'],
  ],
  mechanism: [
    'Thiết kế public surface nhỏ: không expose Retrofit/Room implementations hoặc mutable collection của SDK khi caller chỉ cần capability. Ghi owner, dispatcher/threading, exceptions, cancellation, lifecycle và nullability. Kotlin source và Java các nơi gọi hàm cần fixtures riêng nếu hỗ trợ cả hai.',
    'Thêm tham số có default có thể giữ source calls nhưng mất JVM descriptor cũ. Giữ overload/bridge cũ forward về APIs mới với semantics tương thích, và ngừng hỗ trợ theo lộ trình deprecation có replacement. Đổi tham số tên hoặc default cũng ảnh hưởng source/hành vi. Public inline code đã được copy vào consumers cũ; bump library không thay bytecode đã inline ở app.',
    'CI so API/ABI dump, compile fixture source cũ với v2, chạy fixture bytecode v1 trên v2 và chạy contract tests về behavior. Minified Android consumer thử R8/consumer rules; mapping và symbols gắn artifact. Kiểm cả metadata POM/module, AAR/JAR variants, licenses và checksum ở kho thử.',
    'Gradle api chỉ khi public signature cần kiểu ngoại. implementation giúp giữ compile isolation nhưng dependency runtime vẫn cần tương thích. Shading/relocation là công cụ chi phí cao, đặc biệt với Android resources, JNI, reflective names và license. Ưu tiên capability wrapper hoặc dependency constraints có chủ đích.',
  ],
  examples: [
    ['Giữ descriptor cũ và thêm overload', 'Đọc compiled methods qua reflection hoặc javap. Renderer.render(Int) vẫn có mặt khi thêm tham số prefix.',
      `class Renderer {
    fun render(code: Int): String = render(code, "id=")
    fun render(code: Int, prefix: String): String = prefix + code
}

fun main() {
    val cls = Renderer::class.java
    val old = cls.getDeclaredMethod("render", Int::class.javaPrimitiveType!!)
    println(old.invoke(Renderer(), 7))
    println(Renderer().render(7, "new="))
}`, 'id=7\nnew=7',
      'Overload cũ có descriptor nguyên. Để chứng minh binary compatibility đầy đủ, phải chạy một consumer JAR biên dịch với v1 trên artifact v2.'],
    ['Ẩn dependency runtime qua interface', 'SDK chỉ công bố Reply của SDK. Backend giả có response nullable khác kiểu.',
      `data class Reply(val text: String)
class Sdk(private val fetchRaw: () -> String?) {
    fun read(): Reply? = fetchRaw()?.takeIf { it.isNotBlank() }?.let { Reply(it) }
}

fun main() {
    println(Sdk { "ready" }.read())
    println(Sdk { "" }.read())
}`, 'Reply(text=ready)\nnull',
      'Consumer test trên Reply và missing contract mà không import transport client. API thật có typed errors và phần constructor runtime được chọn theo design.'],
  ],
  applications: [
    ['Thêm behavior tùy chọn ở API public', 'Giữ overload cũ và dùng default/bridge rõ, kiểm giá trị/thứ tự của behavior cũ.', 'Tăng surface cần bảo trì, nên đặt deprecation policy rõ nếu muốn loại bỏ sau.'],
    ['Cần publish SDK cho nhiều consumer', 'Publish staging artifact với POM/module metadata đúng, thử sample app từ repository sạch.', 'Repo testing thêm CI nhưng bắt lỗi publish thiếu dependency hoặc variant.'],
  ],
  mistakes: [
    ['Thêm default parameter rồi coi là binary-compatible.', 'Descriptor một tham số có thể không còn.', 'Giữ overload cũ rồi chạy lại ứng dụng mẫu đã biên dịch với SDK cũ.'],
    ['Expose mọi dependency bằng api hoặc shade không kiểm.', 'Leak compile couplings hoặc tạo rủi ro reflection/resource/licensing.', 'Giữ public types do SDK sở hữu và test minified runtime.'],
  ],
  practices: ['Nêu mức compatibility cam kết, CI kiểm cả Kotlin và Java nếu hỗ trợ.', 'Release notes nêu deprecation và guide chuyển.', 'Verify artifact sạch ở registry staging và build provenance.'],
  summary: ['Source, binary và behavior là ba lớp kiểm khác nhau.', 'SDK giữ nguyên cam kết của API nhỏ, kiểm consumer cũ và metadata/artifact thực.'],
  glossary: [['Binary fixture', 'App/JAR được compile trước với SDK cũ và chạy lại với SDK mới.'], ['Relocation', 'Đổi namespace của dependency khi đóng gói để cô lập tên, có chi phí vận hành tương thích.']],
  references: [['Kotlin Backward compatibility guidelines', 'https://kotlinlang.org/docs/api-guidelines-backward-compatibility.html'], ['Kotlin Java-to-Kotlin interop', 'https://kotlinlang.org/docs/java-to-kotlin-interop.html'], ['SemVer 2.0.0', 'https://semver.org/spec/v2.0.0.html'], ['Gradle Maven Publish', 'https://docs.gradle.org/current/userguide/publishing_maven.html']],
  exercises: [
    ['Giữ overload cũ', 'Viết Formatter với public label(Int) trả tag=<id> và label(Int, String) dùng prefix tùy chọn. Không xóa callable một tham số.',
      'fun main() {\n    val api = Formatter()\n    println(api.label(9))\n    println(api.label(9, "new="))\n    println(Formatter::class.java.getDeclaredMethod("label", Int::class.javaPrimitiveType!!).name)\n}', 'tag=9\nnew=9\nlabel',
      'class Formatter {\n    fun label(id: Int): String = label(id, "tag=")\n    fun label(id: Int, prefix: String): String = prefix + id\n}',
      'Reflection kiểm descriptor hiện hữu cho demo. Bước xác minh tiếp theo là consumer compile v1 chạy v2.', ['Giữ behavior cũ.', 'Giữ method một tham số.', 'Không dùng default thay overload cũ rồi xóa descriptor.']],
    ['Kiểm metadata exposure fixture', 'Viết leaks trả các tên kiểu công khai có prefix external package. Không match substring bất kỳ.',
      'fun main() {\n    println(leaks(listOf("sdk.Reply", "transport.HttpClient", "sdk.transport.Label"), "transport."))\n}', '[transport.HttpClient]',
      'fun leaks(types: List<String>, externalPrefix: String): List<String> =\n    types.filter { it.startsWith(externalPrefix) }',
      'Fixture kiểm membership theo tên đầy đủ. CI thật dùng API dump/package analyzer và runtime dependency/consumer tests.', ['Không match giữa chuỗi.', 'Giữ thứ tự.', 'Nêu hạn chế trường hợp generic nested.']],
  ],
  interviews: [
    ['API source compatible mà binary break ví dụ gì?', 'Thêm tham số có default và xóa overload cũ: source có thể recompile, bytecode cũ vẫn tìm descriptor cũ.'],
    ['Behavioral compatibility có nằm trong ABI dump?', 'Không. Cần contract tests cho lỗi, ordering, default values và threading.'],
    ['SDK có nên expose Retrofit response?', 'Chỉ khi chủ đích biến nó thành contract hỗ trợ. Thường dùng kiểu SDK để cô lập dependency.'],
  ],
  quiz: [
    choice('defaults', 'SDK thêm tham số có giá trị mặc định nhưng bỏ overload cũ. Ứng dụng đã biên dịch với SDK cũ có thể gặp vấn đề gì khi thay SDK?', 'Có thể mất descriptor cũ.', [['Binary break', 'Code cũ tìm method cũ.'], ['Luôn tương thích vì source compile', 'Source khác binary.']], [0], 'single', undefined, true),
    truth('artifact', 'Kiểm thử trực tiếp với mã nguồn và kiểm thử với gói thư viện đã phát hành có thể phát hiện các lỗi khác nhau.', true, 'Artifact còn metadata/dependencies/variants/R8 rules.', 'Cần consumer fixture qua kho publish.'),
    fill('semver', 'Theo SemVer, phần nào của số phiên bản tăng khi API công khai của thư viện ổn định thay đổi theo cách không tương thích?', ['major', 'major version'], 'Tăng phần major khi có thay đổi API công khai không tương thích.', true),
    choice('inline', 'Nếu chỉ cập nhật thân hàm `inline` trong thư viện, mã ứng dụng đã biên dịch từ trước có tự nhận phần thân mới không?', 'Caller cũ có body inline cũ.', [['Không tự đổi', 'Cần recompile hoặc API non-inline nếu muốn behavior update cùng library.'], ['Có, mọi call luôn đọc body mới', 'Inline không vậy.']], [0]),
    choice('proof', 'Những cách nào kiểm tra được tương thích nguồn hoặc tương thích nhị phân khi phát hành SDK v2?', 'Nhiều lớp evidence.', [['Consumer bytecode v1 chạy với SDK v2', 'Kiểm binary.'], ['Compile source cũ với v2', 'Kiểm source.'], ['Chỉ đổi số version', 'Không kiểm behavior.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-name', 'Bạn đổi tên tham số trong Kotlin nhưng giữ nguyên JVM descriptor. Nhóm người dùng API nào có thể phải sửa mã nguồn?', 'Named argument phụ thuộc tên parameter.', [['Source Kotlin dùng named argument', 'Không compile lại được nếu call dùng tên cũ.'], ['Chỉ artifact size', 'Tên có thể là source contract.']], [0], 'single', undefined, true),
    truth('retry-behavior', 'JVM descriptor giữ nguyên nhưng hành vi của phương thức vẫn có thể thay đổi theo cách phá vỡ cam kết của API.', true, 'Error/default/lifecycle có thể đổi.', 'Cần behavior tests.'),
    fill('retry-abbr', 'Application Binary Interface được viết tắt thế nào?', 'ABI', 'Application Binary Interface.', true),
    choice('retry-sdk', 'SDK cần trả kết quả cho ứng dụng gọi. Cách thiết kế nào hạn chế việc ứng dụng phải phụ thuộc vào kiểu của thư viện mạng nội bộ?', 'SDK sở hữu kiểu bề mặt.', [['Trả model SDK và map transport ở trong', 'Consumer ít phụ thuộc details.'], ['Expose lớp OkHttp ở mọi method', 'Mở dependency surface.']], [0]),
    choice('retry-minify', 'SDK dùng reflection trên Android. Nên kiểm thử SDK trong loại bản build nào để phát hiện lỗi liên quan R8?', 'Thử consumer minified với consumer rules hẹp.', [['App fixture release minified', 'Bắt artifact công bố.'], ['Chỉ javap debug SDK', 'Không qua R8 consumer.']], [0]),
  ],
  cards: [['compat', 'Thêm default parameter sao có thể giữ source mà phá binary?', 'Recompile source có thể tìm overload mới; bytecode cũ liên kết descriptor cũ.'], ['sdk', 'Test publication nên dùng artifact nào?', 'Artifact staging đã publish, trong consumer mới sạch và precompiled legacy fixture.']],
})
