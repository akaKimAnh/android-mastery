import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const stackHeap = kotlinLesson({
  id: 'jvm-stack-heap', topic: 'stack-heap', title: 'Call stack, heap và reachability trên JVM',
  level: 0, module: 'Nền tảng Kotlin', prerequisites: ['kotlin-functions', 'kotlin-references'], minutes: 40,
  overview: 'Theo dõi những gì JVM lưu trong một lần gọi hàm và vì sao đối tượng có thể tồn tại sau khi hàm trả về. Từ đó phân biệt stack, heap và công việc của bộ thu gom rác.',
  objectives: ['Giải thích JVM lưu biến cục bộ và tham chiếu ở đâu trong một lần gọi hàm.', 'Dự đoán hàm nào bắt đầu trước và hàm nào trả kết quả trước.', 'Tìm tham chiếu nào còn giữ đối tượng sau khi hàm trả về.'],
  definitions: [
    ['Frame', 'Cấu trúc của lần gọi method trong mô hình JVM, chứa local variables và operand stack. Frame hiện hành liên quan tới method đang chạy.'],
    ['JVM stack và heap', 'Mỗi thread có JVM stack riêng cho lời gọi. Heap là vùng runtime chia sẻ lưu instance và array theo mô hình đặc tả. JVM quyết định biểu diễn cụ thể.'],
    ['Reachability', 'Khả năng truy cập object qua đường tham chiếu từ vùng còn hoạt động. Kết thúc lexical scope không tự xóa mọi đường giữ khác.'],
  ],
  mechanism: [
    'Khi hàm A gọi B, theo dõi frame A đang chờ và frame B đang thực thi. Khi B trả, kết quả quay về caller; nếu B ném ngoại lệ thì runtime tìm handler qua frame. Tham số tham chiếu chỉ là giá trị đi vào lời gọi.',
    'Object trả về có thể sống sau frame tạo ra nó, nếu bên gọi giữ reference. Ngược lại frame còn tồn tại không đồng nghĩa mọi biến luôn giữ object đến cuối hàm. Compiler/runtime có thể tối ưu thời gian sống và vị trí.',
    'Từ cú pháp Kotlin không suy ra “val trên stack” hay “mọi biến Int đều primitive không boxing”. Generic Kotlin/JVM có thể boxing; inline, escape analysis và JIT có thể đổi cấp phát thực tế. Dùng spec để hiểu semantics và profiler để đo runtime cụ thể.',
    'Android dùng ART, không phải HotSpot. Mô hình reachability và call stack liên quan, nhưng số byte, garbage collector và code generation phụ thuộc runtime. Trong Android, đường giữ thường là Thread, singleton hoặc listener còn đăng ký tới Activity đã hết vòng đời.',
  ],
  examples: [
    ['Đọc thứ tự frame', 'In lúc vào và ra để theo dõi hai độ sâu lồng nhau.',
      `fun trace(n: Int) {
    println("enter " + n)
    if (n > 1) trace(n - 1)
    println("exit " + n)
}

fun main() { trace(2) }`, 'enter 2\nenter 1\nexit 1\nexit 2', 'Frame con hoàn tất trước frame cha; local n của mỗi lần gọi độc lập.'],
    ['Đối tượng sống sau hàm tạo', 'Caller giữ instance sau khi make đã return.',
      `class Buffer(val data: MutableList<Int>)
fun make(): Buffer = Buffer(mutableListOf(2))

fun main() {
    val result = make()
    result.data.add(5)
    println(result.data)
}`, '[2, 5]', 'Frame make đã kết thúc. result vẫn giữ Buffer và Buffer tiếp tục giữ list. Không đoán vị trí bộ nhớ thực tế từ ví dụ.'],
  ],
  applications: [
    ['Đọc StackOverflowError', 'Theo frame lặp lại, kiểm base case và đầu vào tiến gần điều kiện dừng hay không.', 'Tăng stack không sửa đệ quy vô hạn. Vòng lặp hoặc stack tự quản lý giúp xử lý input sâu có chặn.'],
    ['Kiểm object bị giữ sau lifecycle', 'Dùng heap dump để tìm đường giữ thực tế, tháo listener và kiểm lại sau cùng thao tác.', 'Heap dump chỉ là ảnh chụp một thời điểm; giữ tạm có thể hợp lệ. Đo sự tăng dần qua nhiều vòng.'],
  ],
  mistakes: [
    ['Quy mọi trường hợp OOM cho một biến local lớn.', 'Suy số byte và quyền sở hữu từ lexical scope.', 'Đo kích thước retained và tìm các đường root tới object.'],
    ['Tin rằng kết thúc hàm dọn mọi object tạo trong hàm.', 'Nhầm frame với lifetime object.', 'Kiểm caller, callback và container giữ lại.'],
  ],
  practices: ['Dùng tên local và call trace để giải thích semantics.', 'Đo allocation thay vì dựa vào công thức kích thước chung.', 'Tháo callback tại biên vòng đời và test luồng hủy.'],
  summary: ['Mỗi lần gọi hàm có thể được hình dung bằng một stack frame. Với reachability, hãy hỏi còn đường tham chiếu nào dẫn đến đối tượng.', 'JVM có thể tối ưu cách lưu dữ liệu. Dùng trace hoặc heap dump để kiểm tra cách chương trình thực sự chạy.'],
  glossary: [['Operand stack', 'Ngăn xếp giá trị trung gian của frame trong JVM.'], ['Retained size', 'Ước lượng bộ nhớ có thể được giải phóng nếu loại một đối tượng cùng các đối tượng nó thống trị trong graph giữ.']],
  references: [['Java Virtual Machine Specification · Run-time data areas and frames', 'https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html'], ['Android Developers · Debug your app', 'https://developer.android.com/studio/debug']],
  exercises: [
    ['Duyệt trước và sau lời gọi con', 'Viết trace từ n xuống 0, in n trước và sau lời gọi con, dừng đệ quy tại 0. Ví dụ chỉ dùng n nhỏ không âm.',
      'fun main() { trace(1) }', 'before 1\nbefore 0\nafter 0\nafter 1',
      'fun trace(n: Int) {\n    require(n >= 0)\n    println("before " + n)\n    if (n > 0) trace(n - 1)\n    println("after " + n)\n}',
      'Mỗi frame in lần đầu khi đến và lần hai sau khi hàm con trả. n giảm tới 0.', ['Có base case.', 'Đúng thứ tự cho n = 1.', 'Không có thêm lần gọi dưới 0.']],
    ['Tháo đường giữ callback', 'Viết Holder giữ một callback, fire gọi nếu tồn tại, clear bỏ callback. Kiểm nghiệm sau clear dù caller vẫn còn Item.',
      'class Item(val id: Int)\n\nfun main() {\n    val item = Item(7)\n    val holder = Holder()\n    holder.action = { println(item.id) }\n    holder.fire()\n    holder.clear()\n    holder.fire()\n}', '7',
      'class Holder {\n    var action: (() -> Unit)? = null\n    fun fire() { action?.invoke() }\n    fun clear() { action = null }\n}',
      'clear bỏ đường giữ action từ Holder. Item vẫn còn có thể được caller hoặc đường khác giữ, nên test quan sát chỉ xác minh callback không còn chạy.', ['fire trước clear chạy một lần.', 'fire sau clear bỏ qua.', 'Giải thích khác biệt giữa bỏ một đường giữ và GC.']],
  ],
  interviews: [
    ['Vì sao object có thể sống lâu hơn frame tạo ra nó?', 'Frame trả tham chiếu hoặc để tham chiếu thoát sang vùng khác. Vùng đó tiếp tục giữ object.'],
    ['Mọi biến local Kotlin nằm ở stack vật lý?', 'Không có bảo đảm ở mức source. JVM mô tả frame và locals, runtime có thể tái biểu diễn.'],
    ['Đọc StackOverflowError khác với leak thế nào?', 'Overflow thường liên quan độ sâu hoặc stack thật, đọc chuỗi frames. Leak cần graph tham chiếu và thời gian sống.'],
  ],
  quiz: [
    choice('separate', 'Hàm B tạo một đối tượng rồi trả về cho hàm A. Điều gì xảy ra khi B kết thúc?', 'Bên gọi nhận tham chiếu tới object.', [['A vẫn có thể dùng đối tượng qua tham chiếu nhận được', 'Đối tượng có thể sống sau B.'], ['Đối tượng bị xóa ngay khi B trả về', 'Không suy lifetime theo frame.']], [0], 'single', undefined, true),
    truth('thread-frame', 'Mỗi luồng (thread) trên JVM có ngăn xếp (stack) riêng.', true, 'Stack trong mô hình JVM là vùng mỗi thread.', 'Heap là vùng chia sẻ cho object theo mô hình.'),
    fill('name', 'JVM gọi đơn vị lưu biến cục bộ và ngăn xếp toán hạng của một lần gọi phương thức là gì? Nhập thuật ngữ tiếng Anh.', ['frame', 'stack frame'], 'Mỗi lần gọi phương thức tạo một frame. Frame kết thúc khi phương thức trả về hoặc kết thúc do ngoại lệ.', true),
    choice('trace', 'Hàm A gọi hàm B, đợi B chạy xong rồi tiếp tục. Các lượt vào và ra khỏi hai hàm diễn ra theo thứ tự nào?', 'Frame con rời trước khi caller tiếp tục.', [['A vào, B vào, B ra, A ra', 'Thứ tự lồng nhau.'], ['A vào, B vào, A ra, B ra', 'A đang chờ B.']], [0]),
    choice('keep', 'Sau khi đóng màn hình, trường hợp nào có thể khiến `Activity` vẫn bị giữ trong bộ nhớ?', 'Cần tìm đường giữ còn reachable.', [['Một singleton giữ callback có tham chiếu đến `Activity`', 'Đường qua callback.'], ['Một tác vụ còn chạy giữ `Context` của `Activity`', 'Đường qua task đang sống.'], ['Không còn tham chiếu nào trỏ đến `Activity`', 'Không có bằng chứng còn đường root.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-gc', 'Sau khi bỏ một trong nhiều tham chiếu đến đối tượng, có thể xác định ngay khi nào bộ thu gom rác (GC) sẽ thu hồi nó không?', 'GC do runtime quyết định và có thể còn đường khác.', [['Không', 'Release một đường giữ không đồng nghĩa xóa ngay.'], ['Có, luôn ở câu lệnh tiếp theo', 'Không có bảo đảm.']], [0], 'single', undefined, true),
    truth('retry-primitives', 'Chỉ nhìn từ khóa `val` trong mã Kotlin là biết giá trị của biến nằm ở vùng nhớ vật lý nào.', false, 'Kotlin source không cung cấp địa chỉ bộ nhớ.', 'Runtime có thể tối ưu cách biểu diễn.'),
    fill('retry-shared', 'Vùng nhớ dùng chung nào trong mô hình JVM là nơi cấp phát đối tượng và mảng? Nhập thuật ngữ tiếng Anh.', ['heap', 'jvm heap'], 'Các luồng dùng chung heap trong mô hình JVM.', true),
    choice('retry-debug', 'Bạn nghi singleton giữ một đối tượng sau khi màn hình đã đóng. Công cụ nào giúp tìm chuỗi tham chiếu giữ đối tượng đó?', 'Heap dump cho phép lần theo graph giữ.', [['Heap dump', 'Có thể xem đường root.'], ['Đếm dòng mã', 'Không quan sát được tham chiếu runtime.']], [0]),
    choice('retry-depth', 'Hàm duyệt cây bằng đệ quy đôi khi báo `StackOverflowError`. Bạn nên kiểm tra gì trước?', 'Tách số frame lồng nhau và tiêu chí dừng.', [['Đếm độ sâu và test cây dài', 'Có giả thuyết kiểm được.'], ['Chỉ đổi tên hàm', 'Không đổi hành vi gọi.']], [0]),
  ],
  cards: [['frame-heap', 'Frame kết thúc có xóa object vừa tạo không?', 'Chỉ kết thúc lời gọi; object có thể còn đường tham chiếu khác.'], ['jvm-art', 'Có thể suy số byte retained trên ART từ code Kotlin không?', 'Cần đo trên runtime, target và build cụ thể.']],
})
