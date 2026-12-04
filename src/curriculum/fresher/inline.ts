import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const inline = kotlinLesson({
  id: 'kotlin-inline-reified', topic: 'inline', title: 'inline, noinline, crossinline và reified',
  level: 1, module: 'Kotlin Core', prerequisites: ['kotlin-lambdas', 'kotlin-generics'], minutes: 50,
  overview: 'Tìm hiểu trình biên dịch đặt thân hàm inline ở đâu, khi nào giữ lại lambda và vì sao reified chỉ giải quyết được một phần vấn đề kiểm tra kiểu lúc chạy.',
  objectives: ['Phân biệt lambda inline và lambda cần lưu.', 'Giải thích non-local return và crossinline.', 'Dùng reified với kiểm kiểu có phạm vi đúng.'],
  definitions: [
    ['inline', 'Cho phép compiler đưa thân hàm inline Kotlin và phần lambda phù hợp vào điểm gọi.'],
    ['noinline', 'Giữ một tham số lambda như giá trị hàm thường, cho phép lưu, trả hoặc chuyển qua API cần object hàm.'],
    ['crossinline', 'Cho phép gọi lambda qua wrapper/khác ngữ cảnh xử lý bằng cách cấm non-local return của lambda đó.'],
    ['reified', 'Type parameter của inline function có thể dùng ở vị trí cần kiểu runtime khả dụng như is T, trong giới hạn erasure của kiểu lồng.'],
  ],
  mechanism: [
    'Nếu body lambda được inline vào caller cùng ngữ cảnh, bare return trong lambda có thể trả khỏi named function bao quanh. return@label chỉ trả khỏi lambda đang xét. Thêm inline làm thay đổi đường điều khiển mà API cho phép, không chỉ là tối ưu hiệu năng.',
    'Không thể giữ inline parameter bình thường như callback tùy ý. Dùng noinline để giữ object hàm. Dùng crossinline khi tạo wrapper gọi block trong Runnable hoặc object khác; caller không thể thoát khỏi frame đã không còn hiện hành.',
    'Kotlin/JVM có type erasure. Inline với reified cho compiler đặt kiểu đã biết tại nơi gọi hàm để dùng is T hoặc T::class. Nó không chứng minh type argument của List lồng; kiểm từng phần tử nếu cần List<String> đáng tin.',
    'Inlining có thể tăng code size và hành vi ở các nơi gọi hàm đã biên dịch cũ vẫn theo body inline cũ. Không dùng cho mọi hàm. API public inline bị giới hạn khi truy cập private/internal; cân nhắc thiết kế public contract hoặc helper @PublishedApi phù hợp.',
  ],
  examples: [
    ['Tạo wrapper với crossinline', 'Trì hoãn chạy block đến khi Runnable được gọi.',
      `inline fun later(crossinline block: () -> Unit): Runnable =
    Runnable { block() }

fun main() {
    val job = later { println("run") }
    println("created")
    job.run()
}`, 'created\nrun', 'Wrapper có thể được giữ sau frame tạo. crossinline không cho block dùng bare return ra caller.'],
    ['Lọc kiểu theo giá trị từng phần tử', 'Dữ liệu API mô phỏng chứa nhiều loại và null.',
      `inline fun <reified T> matching(items: List<Any?>): List<T> =
    items.filterIsInstance<T>()

fun main() {
    println(matching<String>(listOf("A", 1, null, "B")))
    println(matching<Int>(listOf("A", 1, 2L)))
}`, '[A, B]\n[1]', 'filterIsInstance kiểm mỗi giá trị thay vì cast cả list. T = Int không giữ Long 2L.'],
  ],
  applications: [
    ['Generic helper dùng type token', 'Dùng inline reified ở Kotlin nơi gọi hàm đơn giản; nhận KClass/Class tường minh nếu cần non-inline hoặc Java interop.', 'Type token thêm đối số nhưng hoạt động khi T không biết cụ thể tại điểm gọi.'],
    ['API nhận callback giữ lâu', 'Dùng lambda thường hoặc noinline nếu chỉ một callback của inline function cần lưu.', 'Inlining không xóa mọi allocation, nhất là khi vẫn cần wrapper hoặc callback object.'],
  ],
  mistakes: [
    ['Cho rằng reified List<String> kiểm toàn bộ phần tử.', 'Runtime type test chỉ có kiểu ngoài khả dụng, nested arguments vẫn erased.', 'Duyệt phần tử và validate rõ contract chấp nhận.'],
    ['Cho rằng crossinline giống noinline.', 'crossinline cấm non-local return khi cần wrapper, không tự biến parameter thành giá trị hàm lưu tùy ý.', 'Dùng noinline nếu cần lưu và chuyển chính lambda.'],
  ],
  practices: ['Chọn inline vì yêu cầu control flow/reified hoặc đã đo call-site.', 'Giữ public inline body nhỏ và có quy ước rõ ràng ổn định.', 'Test cả đường call trực tiếp và wrapper trì hoãn.'],
  summary: ['inline ảnh hưởng đến cách biên dịch lời gọi và việc lambda có thể dùng return để thoát khỏi hàm bên ngoài hay không.', 'Dùng noinline khi cần giữ lambda như một giá trị. Dùng crossinline khi vẫn muốn inline lambda nhưng phải chặn non-local return.', 'reified cho phép một số phép kiểm tra kiểu khi chạy. Nó không giúp đọc được mọi tham số kiểu nằm bên trong một kiểu generic.'],
  glossary: [['Non-local return', 'Return từ lambda ra khỏi hàm bao quanh trong ngữ cảnh inline được phép.'], ['Type token', 'Giá trị đại diện kiểu runtime truyền vào explicit.']],
  references: [['Kotlin Inline functions', 'https://kotlinlang.org/docs/inline-functions.html'], ['Kotlin Generics', 'https://kotlinlang.org/docs/generics.html']],
  exercises: [
    ['Chọn phần tử đầu đúng kiểu', 'Viết firstOf trả phần tử đầu là T trong List<Any?> hoặc null. Dùng inline reified.',
      'fun main() {\n    println(firstOf<String>(listOf(1, "dock", "later")))\n    println(firstOf<Int>(listOf("dock", null)))\n}', 'dock\nnull',
      'inline fun <reified T : Any> firstOf(items: List<Any?>): T? {\n    for (item in items) if (item is T) return item\n    return null\n}',
      'Bound Any giúp nullable kết quả chỉ biểu thị không tìm thấy. Không validate sâu argument của kiểu generic lồng.', ['Dừng ở phần tử đầu.', 'Bỏ loại không khớp.', 'Không unchecked cast.']],
    ['Giữ callback hoàn tất', 'Viết schedule inline. Chạy start ngay; trả chính callback finish để gọi sau.',
      'fun main() {\n    val finish = schedule({ println("start") }, { println("finish") })\n    println("between")\n    finish()\n}', 'start\nbetween\nfinish',
      'inline fun schedule(start: () -> Unit, noinline finish: () -> Unit): () -> Unit {\n    start()\n    return finish\n}',
      'finish cần tồn tại như object hàm, start gọi ngay. Hợp đồng start có thể cho phép bare return ở nơi gọi.', ['start chạy trước between.', 'finish chưa chạy khi gọi schedule.', 'finish có noinline.']],
  ],
  interviews: [
    ['Noinline và crossinline có giống nhau?', 'Không. noinline giữ lambda object; crossinline giữ khả năng inline nhưng cấm thoát khỏi caller để phù hợp ngữ cảnh khác.'],
    ['Vì sao Kotlin yêu cầu reified đi với inline?', 'Cần thông tin T thực ở nơi gọi hàm để tạo kiểm kiểu hoặc class token theo kiểu đó.'],
    ['Inline có làm app nhanh mặc định không?', 'Không. Có thể giảm overhead một số nơi gọi hàm nhưng tăng code size, và allocation khác vẫn còn. Cần đo.'],
  ],
  quiz: [
    choice('keep', 'Một hàm `inline` muốn trả về chính lambda nhận vào để dùng về sau. Cần thêm từ khóa nào trước tham số lambda đó?', 'Lambda phải tồn tại như giá trị hàm.', [['noinline', 'Có thể return hoặc lưu.'], ['crossinline', 'Không cho giữ tùy ý như object lambda.']], [0], 'single', undefined, true),
    truth('nested', 'Dùng `reified` cho phép Kotlin kiểm tra mọi kiểu phần tử của một `List` generic lúc chạy.', false, 'Nested generics vẫn chịu erasure.', 'Cần kiểm từng giá trị nếu muốn bảo đảm element type.'),
    fill('wrapped', 'Từ khóa nào cấm `return` thoát ra khỏi hàm bao ngoài đối với lambda được gọi bên trong một `Runnable`?', 'crossinline', 'Wrapper chạy ở ngữ cảnh riêng.'),
    choice('cost', 'Một hàm `inline` có thân dài được gọi ở nhiều nơi. Chi phí nào có thể tăng?', 'Compiler có thể nhân bản body.', [['Kích thước code', 'Thêm bản body tại các nơi gọi hàm.'], ['Số bảng database', 'Độc lập với inline.']], [0]),
    choice('token', 'Bạn cần viết `is T` để kiểm tra kiểu được truyền cho một hàm Kotlin. Khai báo nào cho phép làm điều đó?', 'reified cung cấp kiểu runtime khả dụng.', [['inline fun <reified T>', 'Cho phép is T.'], ['fun <T> rồi is T trực tiếp', 'T không reified nên compile lỗi.']], [0]),
  ],
  retry: [
    choice('retry-return', 'Trong ngữ cảnh cho phép non-local return, `return` không nhãn trong một lambda inline sẽ kết thúc hàm nào?', 'Non-local return rời hàm bao quanh.', [['Named function bao quanh', 'Return nội tuyến tới caller.'], ['Luôn chỉ lambda', 'Labeled return mới chỉ tới lambda.']], [0], 'single', undefined, true),
    truth('retry-save', 'Tham số có `noinline` có thể được truyền như một giá trị hàm sang hàm khác không phải `inline`.', true, 'Nó không bị ràng buộc inlinable parameter.', 'Có thể lưu hoặc truyền.'),
    fill('retry-reified', 'Từ khóa nào đặt trước tham số kiểu để cho phép viết `is T` trong một hàm `inline`?', 'reified', 'Thông tin kiểu được truyền qua nơi gọi hàm nội tuyến.'),
    choice('retry-wrapper', 'Một lambda `crossinline` sẽ được gọi qua `Runnable`. Cách sử dụng nào bị Kotlin từ chối?', 'Bare return không thể rời frame bao quanh khi wrapper chạy.', [['Caller dùng return không nhãn ra ngoài', 'Bị compiler cấm.'], ['Caller in log trong block', 'Side effect bình thường có thể hợp lệ.']], [0]),
    choice('retry-java', 'API dùng từ Java cần nhận kiểu tường minh để kiểm tra lúc chạy. Nên thêm kiểu tham số nào?', 'Java nơi gọi hàm có thể truyền Class hoặc wrapper API explicit.', [['Tham số Class<T>', 'Không dựa reified Kotlin.'], ['Giả định Java tự inline generic', 'Java không có semantics reified Kotlin.']], [0]),
  ],
  cards: [['inline-lambda', 'Lưu trực tiếp lambda trong inline function bằng modifier nào?', 'noinline.'], ['reified-boundary', 'reified có kiểm toàn bộ List<String> không?', 'Không bảo đảm nested argument; nếu cần, kiểm giá trị từng phần tử.']],
})
