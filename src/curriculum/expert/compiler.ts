import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const compiler = kotlinLesson({
  id: 'kotlin-compiler-coroutine-bytecode', topic: 'compiler', title: 'Kotlin/JVM bytecode, runtime representation và coroutine state machine',
  level: 6, module: 'Android internals', prerequisites: ['android-looper-binder-rendering', 'kotlin-inline-reified'], minutes: 80,
  overview: 'Theo một hàm Kotlin từ mã nguồn đến JVM và DEX. Dùng javap để đọc chữ ký nhị phân và xem coroutine tiếp tục chạy ở đâu sau khi tạm ngưng.',
  assumptions: 'Kotlin/JVM 2.3.10, kotlinx.coroutines-core 1.10.2 cho ví dụ suspend. Hình thức bytecode/field state có thể đổi theo compiler/flags, và R8/DEX làm artifact Android cuối khác file class ban đầu.',
  objectives: ['Phân biệt frontend, lowering, JVM bytecode và DEX.', 'Theo dõi Continuation, state label và local spill qua suspension.', 'Dùng javap và JVM fixtures để kiểm giả định ABI, boxing, inline.'],
  definitions: [
    ['Lowering', 'Chuyển biểu diễn trung gian sang dạng cụ thể hơn có thể phát mã cho target, ví dụ state machine cho suspend.'],
    ['Continuation', 'Biểu diễn phần tính toán cần tiếp tục cùng thông tin kết quả, lỗi và context phù hợp.'],
    ['Spill', 'Lưu biến cục bộ cần thiết vào nơi có thể dùng lại sau khi frame chạy trước suspension không còn.'],
    ['Boxing', 'Biểu diễn giá trị ở dạng object khi required ở biên kiểu, chẳng hạn generic erased hoặc nullable với primitive wrapper.'],
  ],
  mechanism: [
    'Compiler kiểm cú pháp/kiểu, tạo IR, lower constructs và sinh .class trên JVM. Android build chuyển artifact JVM tới DEX. Dùng kotlinc -d sample.jar rồi javap -p -c -classpath sample.jar <FileKt> để đọc descriptors, flags và bytecode JVM; không suy DEX cuối giống y bytecode đó.',
    'Một suspend function được mô hình hóa theo continuation passing. Thân có work sau suspension có thể dùng state machine với label và local spills. Nếu call bị suspend, trả marker runtime để unwinding; khi resume, code tiếp tục ở branch tương ứng và phục hồi phần local cần. Hàm có tail suspend hoặc cấu trúc đơn giản có thể được tối ưu khác.',
    'Marker COROUTINE_SUSPENDED và class layout hỗ trợ codegen, không là API để app gọi tùy tiện. Continuation resume đến đúng một lần theo wrapper/contract phù hợp. Nếu viết callback adapter, dùng suspendCancellableCoroutine và cleanup cancellation; đừng phát thẳng continuation theo epoch đã hết.',
    'Kotlin value classes/inline và generic erasure ảnh hưởng JVM source↔binary. Value class có thể biểu diễn underlying value ở một số code paths, boxing ở nullable/interface/generic boundary. Không suy allocation chỉ từ source; xem artifact và đo. Default arguments có bridge dạng phù hợp backend; public binary compat cần ký hiệu hành vi cụ thể.',
  ],
  examples: [
    ['Local sống qua điểm suspend', 'Chạy ví dụ rồi dùng javap -p -c để xem mã tạo cho work trên Kotlin/JVM đã chốt.',
      `import kotlinx.coroutines.delay
import kotlinx.coroutines.runBlocking

suspend fun work(input: Int): Int {
    val retained = input + 2
    delay(5)
    return retained * 3
}

fun main() = runBlocking { println(work(4)) }`, '18',
      'retained dùng sau delay. Trong bytecode JVM thường thấy continuation parameter, branch theo state và spill, nhưng tên field phụ thuộc backend/flags.'],
    ['Quan sát descriptor JVM và boxing', 'Dùng Java reflection trên hai chữ ký tối giản.',
      `class Shapes {
    fun primitive(value: Int) = value
    fun boxed(value: Int?) = value
}

fun main() {
    val methods = Shapes::class.java.declaredMethods.associateBy { it.name }
    println(methods.getValue("primitive").parameterTypes.single().name)
    println(methods.getValue("boxed").parameterTypes.single().name)
}`, 'int\njava.lang.Integer',
      'Với case JVM này nullable cần biểu diễn null. Không suy mọi Int trong mọi ngữ cảnh đều primitive.'],
  ],
  applications: [
    ['Điều tra allocation ở coroutine hot path', 'Dùng bytecode/compiler flags và profiler để phân biệt continuation, boxing, lambda capture và resize.', 'Bytecode cho thấy shape, profiler xác minh lượng allocation/lifetime; cả hai có phiên bản.'],
    ['Thiết kế public API Kotlin/Java', 'Xem descriptors và kiểm binary fixtures trước khi đổi overload, defaults hoặc value class signatures.', 'Giữ overload cầu nối có thêm API surface, nhưng tránh thay hành vi hoặc lỗi linkage của bên sử dụng cũ.'],
  ],
  mistakes: [
    ['Mô tả suspend luôn sinh chính xác một trường I$0 ở mọi compile.', 'Field names và tối ưu không phải ABI public.', 'Báo output javap theo compiler/version và diễn giải trạng thái.'],
    ['Assume inline/value class luôn loại allocation.', 'Có boxing theo boundary và JIT/optimizer khác nhau.', 'Đo workload thực và kiểm generic/nullable call.'],
  ],
  practices: ['Lưu lệnh compile, compiler flags và javap khi trình bày bằng chứng.', 'Test cancellation và resume ordering qua callback adapter.', 'So source, JVM bytecode và Android artifact ở mức tương ứng.'],
  summary: ['Lowering nối source với representation. Suspend thường dùng continuation và state machine.', 'Codegen là implementation; kiểm ABI và allocation bằng artifact/đo.'],
  glossary: [['JVM descriptor', 'Dạng ký hiệu tham số và return type dùng cho liên kết method JVM.'], ['Coroutine state label', 'Trạng thái nội bộ chọn đoạn mã tiếp theo khi resume, không phải API app.']],
  references: [['Kotlin Language Specification · Asynchronous programming', 'https://kotlinlang.org/spec/asynchronous-programming-with-coroutines.html'], ['Kotlin Inline value classes', 'https://kotlinlang.org/docs/inline-classes.html'], ['Kotlin Backward compatibility', 'https://kotlinlang.org/docs/api-guidelines-backward-compatibility.html']],
  exercises: [
    ['Đọc suspend descriptor thực', 'Viết parameterTail dùng reflection tìm method read hiện có trên JVM và trả tên class của tham số cuối. Kiểm javap để đối chiếu.',
      'class Loader { suspend fun read(id: Int) = id + 1 }\n\nfun main() { println(parameterTail()) }',
      'kotlin.coroutines.Continuation',
      'fun parameterTail(): String = Loader::class.java.declaredMethods.single { it.name == "read" }.parameterTypes.last().name',
      'Descriptor hiện tại mang thêm Continuation. Đừng expose reflection assumptions này như API runtime Android.', ['Kiểm đúng method name.', 'Có bằng chứng version.', 'Giải thích mã suspend không tự đổi dispatcher.']],
    ['Đối chiếu boxing của một property', 'Viết fieldKinds đọc field JVM đã sinh cho PrimitiveInfo. id là Int, optional là Int?.',
      'data class PrimitiveInfo(val id: Int, val optional: Int?)\n\nfun main() { println(fieldKinds()) }',
      '[int, java.lang.Integer]',
      'fun fieldKinds(): List<String> = listOf("id", "optional").map { name -> PrimitiveInfo::class.java.getDeclaredField(name).type.name }',
      'Kết quả fixture JVM trước R8. Không gắn code production API với tên private backing field.', ['Đúng thứ tự output.', 'Nêu hạn chế sau minification.']],
  ],
  interviews: [
    ['Local sống qua suspension được giữ ra sao?', 'Compiler có thể spill field vào continuation/state machine để phục hồi khi resume. Layout cụ thể phụ thuộc codegen.'],
    ['Phân biệt state machine với dispatcher?', 'State machine quyết định tiếp tục tại đâu; dispatcher quyết định nơi/lúc công việc được chạy.'],
    ['Dùng javap đủ xác minh Android release chưa?', 'Nó xem JVM .class; D8/R8/ART có thêm bước. Kiểm DEX/artifact và runtime trace nếu câu hỏi liên quan bản ship.'],
  ],
  quiz: [
    choice('resume', 'Một biến cục bộ còn được dùng sau khi coroutine tạm ngưng. Trình biên dịch có thể cần giữ giá trị đó ở đâu?', 'Continuation cần dữ liệu để tiếp tục.', [['Spill vào state object', 'Giữ local qua lần suspend.'], ['Luôn bỏ vì frame cũ rời', 'Kết quả sau resume có thể cần local.']], [0], 'single', undefined, true),
    truth('codegen-contract', 'Tên trường do compiler sinh trong state machine của coroutine là cam kết công khai mà ứng dụng có thể dựa vào.', false, 'Tên là chi tiết compiler.', 'Đo trên phiên bản cụ thể.'),
    fill('javap', 'Công cụ dòng lệnh nào trong JDK dùng để xem chữ ký phương thức JVM và bytecode?', 'javap', 'Dùng -p -c để xem chi tiết.'),
    choice('boxing', 'Trong ví dụ của bài, tham số Kotlin kiểu `Int?` được biểu diễn bằng kiểu nào trên JVM?', 'Nullable cần thể hiện null.', [['java.lang.Integer', 'Boxed representation.'], ['int', 'Primitive không chứa null.']], [0]),
    choice('pipeline', 'Sau khi Kotlin/JVM tạo bytecode JVM, bước nào chuyển hoặc tối ưu mã thành DEX trong quy trình build Android?', 'JVM bytecode có thể được xử lý để ra DEX.', [['D8/R8 tạo hoặc tối ưu DEX', 'Artifact cuối khác class input.'], ['Javap chạy app trên ART', 'Javap là công cụ disassemble.']], [0]),
  ],
  retry: [
    choice('retry-cont', 'Thêm từ khóa `suspend` vào hàm có tự chuyển hàm sang dispatcher khác không?', 'Dispatcher độc lập codegen suspend.', [['Không', 'Context/dispatcher và suspension là khái niệm riêng.'], ['Có, luôn IO', 'Sai contract.']], [0], 'single', undefined, true),
    truth('retry-inline', 'Value class vẫn có thể được bọc thành đối tượng (boxing) khi đi qua một số API generic hoặc nullable.', true, 'Không phải mọi use site đều optimized.', 'Kiểm representation khi cần.'),
    fill('retry-target', 'ART dùng định dạng bytecode nào khi chạy ứng dụng Android?', 'DEX', 'Khác JVM class format.', true),
    choice('retry-artifacts', 'Để xác minh ABI của bản phát hành đã qua R8, chỉ kiểm tra bytecode trước khi qua R8 có đủ không?', 'R8 có thể đổi representation/renames ở artifact cuối.', [['Không, kiểm artifact cuối và consumer thực', 'Đối chiếu toolchain.'], ['Đủ luôn vì R8 không thay gì', 'Không đúng.']], [0]),
    choice('retry-model', 'Nhãn `label` trong state machine sinh cho coroutine giúp chọn phần mã nào khi tiếp tục chạy?', 'Phần tiếp theo của computation.', [['Label chọn đoạn tiếp tục khi resume', 'Continuation giữ local cần.'], ['Tự tạo process Android mới', 'Không liên quan.']], [0]),
  ],
  cards: [['lower', 'Suspend được lower thành gì về mặt mô hình?', 'Continuation passing và state machine ở những hàm cần tiếp tục sau suspend.'], ['evidence', 'Vì sao ghi compiler/flags khi xem bytecode?', 'Codegen có thể đổi, artifact Android còn qua D8/R8.']],
})
