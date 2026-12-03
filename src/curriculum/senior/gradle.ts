import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const gradle = kotlinLesson({
  id: 'android-gradle-r8', topic: 'gradle', title: 'Gradle dependency graph, variants, convention plugins, KSP và R8',
  level: 4, module: 'Build và phát hành', prerequisites: ['android-clean-boundaries', 'android-testing-behavior'], minutes: 75,
  overview: 'Tìm artifact và variant thật sự dùng ở build, chuẩn hóa cấu hình có chủ đích và chỉ giữ phần R8 cần tìm bởi reflection hoặc JNI.',
  assumptions: 'Mẫu Kotlin DSL minh họa module Android đã có AGP phù hợp. API và plugin versions phải chốt theo chính matrix Gradle/AGP/Kotlin/KSP của project, đặc biệt khi đổi compiler.',
  objectives: ['Lần theo dependency graph theo configuration và variant.', 'Đặt build defaults trong convention plugin và tách code generation.', 'Thiết kế keep rules nhỏ và verify release với R8.'],
  definitions: [
    ['Dependency configuration', 'Tập dependency cho một mục đích và variant, như releaseRuntimeClasspath; graph resolve có thể khác compileClasspath.'],
    ['Build variant', 'Tổ hợp build type và product flavors, kết hợp code/resource/manifest/dependencies theo source set.'],
    ['KSP và R8', 'KSP tạo mã dựa vào symbols khi build. R8 tối ưu, shrink và obfuscate mã trong artifact khi bật cấu hình tương ứng.'],
  ],
  mechanism: [
    'Dùng ./gradlew :app:dependencies --configuration releaseRuntimeClasspath để xem graph cụ thể. Dùng dependencyInsight --dependency <name> --configuration ... để thấy chọn version do constraint, transitive hoặc conflict. Không xem version catalog như bằng chứng version runtime đã resolve.',
    'Debug/release có thể khác minify, signing, manifest merge và dependency. Flavor thêm một trục riêng như demo/prod. Lưu ý source sets và CI phải kiểm variant thực sự ship. Convention plugin đặt defaults dùng lại với opt-in theo module, thay vì allprojects áp mọi thứ và coupling ngầm.',
    'KSP processor phải tương thích compiler/library. Kiểm generated sources, schema outputs, declared inputs và khả năng incremental của processor. Build debug qua nhưng release fail có thể do source set/KSP variant khác, không vội thêm keep rule.',
    'Khi chạy được ở debug mà minified release lỗi đụng reflection/JNI, xác định chính xác class/member/metadata được lookup. Dùng consumer rules cho library nếu cần. Tránh keep cả package/rules rộng; test tối ưu hóa và giữ mapping artifact đúng release để retrace.',
  ],
  examples: [
    ['Android module phân hai build type', 'Đặt trong android { } của module app Kotlin DSL. App đã cấu hình plugin và các default cần thiết.',
      `buildTypes {
    debug {
        applicationIdSuffix = ".debug"
    }
    release {
        isMinifyEnabled = true
        proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
    }
}`, 'Debug và release tạo artifacts có cấu hình khác. Release áp rule R8 đã khai; debug dùng app ID riêng.',
      'Kiểm manifest, generated schemas và artifact của release, không suy từ debug.', 'illustrative'],
    ['Keep hạn chế cho reflective constructor', 'Đặt trong consumer rules của thư viện giả định platform thực sự gọi class này theo tên đầy đủ.',
      `-keep,allowoptimization class com.example.sdk.LegacyEntry {
    public <init>();
}`, 'R8 giữ class và constructor không tham số theo rule, vẫn cho phép tối ưu phần phù hợp. Phần còn lại của package không bị keep bởi đoạn này.',
      'Đây là fixture tên lớp. Nếu tra cứu qua generated registry, có thể bỏ reflection và rule. Test chạy bản minified để chứng minh đủ.', 'illustrative'],
  ],
  applications: [
    ['Nhiều Android modules có cấu hình tương tự', 'Convention plugins theo trách nhiệm library/app, import có chủ đích.', 'Build logic trở thành API nội bộ cần version/migration. Không ép mọi module theo cùng cấu hình khi nhu cầu khác.'],
    ['R8 khiến serialized/reflected tên thay đổi', 'Dựa on official rules của lib, chỉ giữ metadata/member cần và kiểm release.', 'Keep rộng làm giảm shrink/optimization; generated adapters giảm lookup động.'],
  ],
  mistakes: [
    ['Chọn version theo file TOML mà không xem resolution.', 'Transitive/constraint có thể thay variant graph.', 'Kiểm dependencyInsight ở configuration release thật.'],
    ['Sửa mọi lỗi release bằng -keep class **.', 'Vô hiệu phần lớn tối ưu và che lỗi build khác.', 'Trace cause, thu hẹp rules và tạo fixture minified.'],
  ],
  practices: ['Ghi phiên bản Gradle/AGP/Kotlin/KSP tương thích.', 'Lưu mapping gắn đúng artifact build.', 'Kiểm build hiệu năng bằng build scan/profile trước khi thay build logic.'],
  summary: ['Đọc graph đã resolve ở đúng variant.', 'Convention plugins chia logic; KSP sinh mã; keep rules bảo toàn reflection có lý do cụ thể.'],
  glossary: [['Transitive dependency', 'Dependency đi vào graph qua dependency khác.'], ['Consumer rules', 'Keep rules một Android library cung cấp cho app sử dụng nó.']],
  references: [['Android Build variants', 'https://developer.android.com/build/build-variants'], ['Gradle Sharing build logic', 'https://docs.gradle.org/current/userguide/sharing_build_logic_between_subprojects.html'], ['Android Keep rules', 'https://developer.android.com/topic/performance/app-optimization/keep-rules-overview']],
  exercises: [
    ['Báo dependency đã resolve từ fixture', 'Viết selectedVersion tìm tọa độ module trong map graph fixture. In version release của core, mock-only thì null.',
      'fun main() {\n    val graph = mapOf("lib:core" to "2.1.0")\n    println(selectedVersion(graph, "lib:core"))\n    println(selectedVersion(graph, "lib:mock"))\n}', '2.1.0\nnull',
      'fun selectedVersion(graph: Map<String, String>, module: String): String? = graph[module]',
      'Fixture không thay Gradle resolution. Trong project thật dùng dependencyInsight để giải thích version được chọn.', ['Không giả định module debug có trong release.', 'Không dùng hardcode version.']],
    ['Nhận diện artifact cần hồ sơ mapping', 'Viết mappingRequired với minified true trả true; debugName không quyết định. Kiểm hai fixture.',
      'data class Artifact(val name: String, val minified: Boolean)\n\nfun main() {\n    println(mappingRequired(Artifact("prodRelease", true)))\n    println(mappingRequired(Artifact("demoDebug", false)))\n}', 'true\nfalse',
      'fun mappingRequired(artifact: Artifact): Boolean = artifact.minified',
      'Chính cấu hình shrink/obfuscation, không hậu tố tên, xác định cần giữ mapping output tương ứng.', ['Không phân loại chỉ theo string.', 'Không mất artifact ID khi lưu mapping thực.']],
  ],
  interviews: [
    ['Version catalog có khóa version cuối không?', 'Catalog đặt tọa độ tham chiếu. Resolution còn transitive constraints/platform/variants.'],
    ['Vì sao convention plugin tốt hơn allprojects khi cấu hình chung?', 'Module opt-in rõ, giảm coupling và chuẩn hóa trách nhiệm build logic.'],
    ['KSP và R8 khác giai đoạn?', 'KSP sinh mã từ symbols lúc compile; R8 tối ưu artifact, cần rules khi reachability động.'],
  ],
  quiz: [
    choice('configuration', 'Muốn biết lib version trong runtime release, xem gì?', 'Chọn configuration runtime đúng variant.', [['releaseRuntimeClasspath', 'Đúng mục tiêu.'], ['Chỉ tệp version catalog', 'Không chứng minh graph đã resolve.']], [0], 'single', undefined, true),
    truth('r8', 'Giữ toàn bộ package bằng keep rule luôn tối ưu nhất.', false, 'Giảm shrink và che lỗi.', 'Giữ phạm vi nhỏ cần thiết.'),
    fill('diagnostic', 'Điền tên Gradle task giải thích selection theo dependency.', 'dependencyInsight', 'Cho thấy versions và ràng buộc.'),
    choice('generated', 'Công cụ nào xử lý Kotlin symbols để sinh code?', 'KSP là Kotlin Symbol Processing.', [['KSP', 'Processor build-time.'], ['R8', 'Tối ưu artifact.']], [0]),
    choice('variants', 'Một variant được hình thành từ gì?', 'Kết hợp build types và flavors.', [['Build type và product flavors', 'Nguồn config có nhiều trục.'], ['Chỉ tên Activity launcher', 'Không định nghĩa variant.']], [0]),
  ],
  retry: [
    choice('retry-sym', 'Có stack release obfuscated. Dùng mapping nào?', 'Artifact version phải khớp chính xác.', [['Mapping của đúng artifact', 'Tên obfuscated phụ thuộc build.'], ['Mapping mới nhất bất kể build', 'Có thể map nhầm.']], [0], 'single', undefined, true),
    truth('retry-opt', 'Đổi KSP nên kiểm phiên bản tương thích Kotlin/compiler.', true, 'Processor phụ thuộc symbols/API.', 'Kiểm matrix trước release.'),
    fill('retry-mapping', 'Điền tên optimizer Android có keep rules trong bài.', 'R8', 'Shrink/optimize/obfuscate.'),
    choice('retry-keep', 'Library phản xạ một constructor. Rule nào hợp?', 'Giữ đúng member/class cần tra.', [['Rule hẹp cho class/constructor', 'Không giữ toàn bộ mọi class.'], ['Keep tất cả namespaces', 'Overbroad.']], [0]),
    choice('retry-logic', 'Muốn chuẩn hóa Android library modules theo opt-in, dùng gì?', 'Convention plugin gom policy.', [['Convention plugin', 'Apply tại module cần.'], ['Copy/paste mọi file', 'Khó giữ nhất quán.']], [0]),
  ],
  cards: [['graph', 'Kiểm version dependency thực trong variant bằng gì?', 'dependencies/dependencyInsight trên đúng runtime configuration.'], ['r8-keep', 'Keep rules nên tập trung đâu?', 'Class/member/metadata có reachability động đã chứng minh và test minified.']],
})
