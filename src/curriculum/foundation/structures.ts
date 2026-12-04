import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const structures = kotlinLesson({
  id: 'kotlin-data-structures', topic: 'structures', title: 'Array, stack, queue, map và set',
  level: 0, module: 'Nền tảng Kotlin', prerequisites: ['kotlin-collection-costs'], minutes: 50,
  overview: 'Chọn cấu trúc dữ liệu theo thứ tự thêm và lấy phần tử. Xem cấu trúc đó xử lý thế nào khi rỗng, đầy hoặc gặp dữ liệu trùng.',
  objectives: ['Dùng mảng kích thước cố định và nhận ra khi nào cần kiểu như IntArray.', 'Dùng ArrayDeque để lấy phần tử vào sau ra trước hoặc vào trước ra trước.', 'Chọn Set để kiểm tra phần tử có mặt và Map để tra giá trị theo khóa.'],
  definitions: [
    ['Array', 'Dãy có kích thước cố định, dùng index và cho phép thay giá trị từng ô. IntArray là kiểu chuyên biệt cho Int, khác Array<Int>.'],
    ['Stack', 'Quy tắc LIFO. Mục thêm sau cùng được lấy trước.'],
    ['Queue', 'Quy tắc FIFO. Mục thêm trước được lấy trước.'],
    ['Deque', 'Cấu trúc cho phép thao tác ở hai đầu. Có thể thực hiện stack hoặc queue theo quy ước dùng đầu nào.'],
  ],
  mechanism: [
    'Với ArrayDeque, dùng addLast/removeLastOrNull cho stack và addLast/removeFirstOrNull cho queue. Chọn contract lúc rỗng: trả null, lỗi, hoặc chờ. Việc chờ bất đồng bộ đòi hỏi primitive khác như Channel; ArrayDeque là collection cục bộ.',
    'Array phù hợp khi số slot cố định và muốn truy cập trực tiếp. Dữ liệu kích thước thay đổi dùng list/deque. Thêm vào đầu ArrayList thường dịch mảng, kém phù hợp làm queue lớn.',
    'BFS trên graph không trọng số dùng queue để xử lý từng lớp khoảng cách. Đánh dấu seen khi enqueue nhằm chặn nhiều item cùng đích. Map có thể lưu cha hoặc khoảng cách theo key. Stack tự quản lý có thể dùng cho DFS, nhưng thứ tự push ảnh hưởng thứ tự thăm.',
    'Khi index theo ID dùng Map. Khi chỉ cần biết đã gặp một ID dùng Set. Định danh hợp lệ và ổn định phải xác định trước, đặc biệt nếu node chứa field khả biến.',
  ],
  examples: [
    ['Lấy ở hai đầu', 'Thêm theo cùng thứ tự nhưng chọn convention khác.',
      `fun main() {
    val stack = ArrayDeque<Int>()
    val queue = ArrayDeque<Int>()
    for (value in 1..3) {
        stack.addLast(value)
        queue.addLast(value)
    }
    println(stack.removeLastOrNull())
    println(queue.removeFirstOrNull())
}`, '3\n1', 'Stack lấy từ phía vừa thêm, queue lấy ở đầu còn lại.'],
    ['BFS và tập đã thăm', 'Graph nhỏ có đường quay lại A. Mark ngay khi enqueue.',
      `fun main() {
    val graph = mapOf("A" to listOf("B", "C"), "B" to listOf("A", "D"), "C" to listOf("D"))
    val queue = ArrayDeque<String>()
    val seen = hashSetOf("A")
    queue.addLast("A")
    val visited = mutableListOf<String>()
    while (queue.isNotEmpty()) {
        val node = queue.removeFirst()
        visited.add(node)
        for (neighbor in graph[node].orEmpty()) {
            if (seen.add(neighbor)) queue.addLast(neighbor)
        }
    }
    println(visited)
}`, '[A, B, C, D]', 'seen.add trả false nếu B đẩy ngược A hoặc C gặp D đã chờ. D chỉ vào queue một lần.'],
  ],
  applications: [
    ['Undo gần nhất', 'Dùng stack lưu command hoặc snapshot giới hạn số mục.', 'Snapshot dễ phục hồi hơn nhưng tốn bộ nhớ. Command ngược đòi hỏi định nghĩa chính xác hiệu ứng có thể đảo.'],
    ['Công việc theo thứ tự đến', 'Dùng queue trong bộ nhớ khi không cần tồn tại sau đóng ứng dụng.', 'Queue in-memory không có durability hoặc đồng bộ thread. Công việc bền vững cần persistence và cơ chế scheduling.'],
  ],
  mistakes: [
    ['Xử lý BFS bị lặp hàng trăm phần tử.', 'Đánh dấu seen quá muộn, khi dequeue.', 'Mark tại enqueue với seen.add và chỉ đưa vào nếu chưa có.'],
    ['Undo ném ngoại lệ khi lịch sử rỗng.', 'removeLast gọi khi không có phần tử.', 'Xác định empty policy rồi dùng removeLastOrNull hoặc vô hiệu nút khi rỗng.'],
  ],
  practices: ['Đặt tên push/pop hoặc enqueue/dequeue qua API nhỏ khi đầu lấy dễ nhầm.', 'Kiểm rỗng, một phần tử, trùng và graph có cycle.', 'Chọn IntArray cho buffer Int cố định nếu API phù hợp.'],
  summary: ['Array có kích thước cố định và truy cập theo chỉ số. Với Deque, đầu thêm và đầu lấy quyết định thứ tự LIFO hay FIFO.', 'Map giúp tra giá trị theo khóa. Set trả lời một phần tử có thuộc tập hay không.'],
  glossary: [['LIFO', 'Last in, first out.'], ['FIFO', 'First in, first out.'], ['BFS', 'Breadth-first search, duyệt theo lớp ở graph không trọng số.']],
  references: [['Kotlin Arrays', 'https://kotlinlang.org/docs/arrays.html'], ['Kotlin Collection types', 'https://kotlinlang.org/docs/collection-types.html'], ['Kotlin ArrayDeque', 'https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/-array-deque/']],
  exercises: [
    ['Hoàn tác thao tác sơn', 'Viết History cho phép add và undo tên màu gần nhất; trả null khi empty.',
      'fun main() {\n    val history = History()\n    history.add("cyan")\n    history.add("violet")\n    println(history.undo())\n    println(history.undo())\n    println(history.undo())\n}', 'violet\ncyan\nnull',
      'class History {\n    private val colors = ArrayDeque<String>()\n    fun add(color: String) { colors.addLast(color) }\n    fun undo(): String? = colors.removeLastOrNull()\n}',
      'Thêm và lấy cùng đầu. Hạn chế quyền truy cập deque nội bộ.', ['Trả LIFO.', 'Rỗng trả null.', 'Không lộ mutable queue.']],
    ['Ghi số chỗ trong phòng', 'Viết available dùng IntArray 3 vị trí, ghi 1 tại mọi vị trí occupied hợp lệ, bỏ qua index ngoài miền hoặc trùng. Trả số vị trí có 0.',
      'fun main() {\n    println(available(listOf(-1, 2, 2, 8)))\n    println(available(emptyList()))\n}', '2\n3',
      'fun available(occupied: List<Int>): Int {\n    val slots = IntArray(3)\n    for (index in occupied) if (index in slots.indices) slots[index] = 1\n    return slots.count { it == 0 }\n}',
      'Gán 1 có tính idempotent khi key lặp. Kiểm indices trước ghi tránh ngoài biên.', ['Dùng kích thước đúng 3.', 'Bỏ qua -1 và 8.', 'Không đếm hai lần vị trí 2.']],
  ],
  interviews: [
    ['Vì sao dùng deque thay ArrayList removeAt(0) cho queue?', 'ArrayList phải dịch các phần tử còn lại khi xóa đầu. Deque sử dụng hai đầu theo cấu trúc thiết kế cho thao tác đó.'],
    ['Mốc nào đánh dấu seen trong BFS?', 'Khi enqueue để node đã chờ không bị thêm lại từ nhánh khác.'],
    ['IntArray có thể truyền vào Array<Int> không?', 'Không. IntArray là kiểu chuyên biệt, không phải subtype của Array<Int>.'],
  ],
  quiz: [
    choice('fifo', 'Với `ArrayDeque`, bạn thêm vào cuối bằng `addLast`. Hàm nào lấy phần tử ở đầu và trả `null` nếu hàng đợi rỗng?', 'Lấy ở đầu đối diện.', [['removeFirstOrNull', 'Mục cũ nhất ở đầu.'], ['removeLastOrNull', 'Lấy mới nhất, thành stack.']], [0], 'single', undefined, true),
    truth('array-size', 'Có thể dùng `add` để tăng kích thước của chính một đối tượng `Array` đã tạo.', false, 'Array có size cố định.', 'Cần collection khác hoặc tạo array mới.'),
    fill('stack-rule', 'Quy tắc lấy phần tử vào sau cùng ra trước của ngăn xếp (stack) được viết tắt là gì?', 'LIFO', 'LIFO là viết tắt của Last In, First Out.', true),
    choice('deque-output', 'Dòng cuối in gì?', 'removeLast lấy 9.', [['9', '9 được thêm cuối.'], ['2', 'Nếu removeFirst mới lấy 2.']], [0], 'output',
      'val d = ArrayDeque<Int>()\nd.addLast(2)\nd.addLast(9)\nprintln(d.removeLast())'),
    choice('bfs', 'Khi duyệt đồ thị có chu trình bằng BFS, bạn cần những cấu trúc dữ liệu nào để chờ đến lượt và ghi nhận các đỉnh đã gặp?', 'Queue xử lý theo lớp, Set chặn đi lại.', [['Queue đợi lượt', 'Giữ FIFO.'], ['Set đã thăm', 'Tránh enqueue lại.'], ['Bỏ đánh dấu và chỉ dùng stack', 'Đổi thứ tự và có thể lặp.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-stack', 'Bạn lưu lịch sử hoàn tác bằng `addLast`. Hàm nào lấy thao tác mới nhất và trả về `null` nếu không còn thao tác?', 'Stack lấy cùng đầu.', [['removeLastOrNull', 'Mới nhất hoặc null khi rỗng.'], ['removeFirstOrNull', 'Mục cũ nhất.']], [0], 'single', undefined, true),
    truth('retry-timing', 'Đánh dấu một đỉnh ngay khi đưa nó vào hàng đợi giúp tránh đưa cùng một đỉnh vào hàng đợi nhiều lần.', true, 'Path thứ hai thấy key tồn tại.', 'Mark quá muộn mới dễ enqueue trùng.'),
    fill('retry-fifo', 'Quy tắc lấy phần tử được đưa vào trước ra trước của hàng đợi (queue) được viết tắt là gì?', 'FIFO', 'FIFO là viết tắt của First In, First Out.', true),
    choice('retry-primitive', 'Đoạn mã tạo một `IntArray` mà chưa gán giá trị. Khi đọc phần tử ở chỉ số 1, chương trình in gì?', 'Ô IntArray mặc định bằng 0.', [['0', 'IntArray khởi tạo số 0.'], ['null', 'IntArray phần tử kiểu Int.']], [0], 'output', 'val a = IntArray(2)\nprintln(a[1])'),
    choice('retry-count', 'Cần lưu khoảng cách từ đỉnh xuất phát đến từng đỉnh đã gặp. Kiểu dữ liệu nào lưu được cả đỉnh và khoảng cách tương ứng?', 'Cần một value trên mỗi khóa.', [['Map<Node, Int>', 'Lookup khoảng cách theo node.'], ['Set<Node>', 'Chỉ biết membership.']], [0]),
  ],
  cards: [['ends', 'Cùng dùng addLast, stack và queue lấy từ đầu nào?', 'Stack removeLast; queue removeFirst.'], ['bfs-mark', 'Khi nào mark seen trong BFS?', 'Khi enqueue để tránh bản sao đang chờ.']],
})
