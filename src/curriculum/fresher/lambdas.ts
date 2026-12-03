import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const lambdas = kotlinLesson({
  id: 'kotlin-lambdas', topic: 'lambdas', title: 'Lambda, higher-order function và closure',
  level: 1, module: 'Kotlin Core', prerequisites: ['kotlin-references'], minutes: 50,
  overview: 'Truyền quy tắc như dữ liệu, theo dõi lúc callback thật sự chạy và giá trị mà closure giữ.',
  objectives: ['Đọc kiểu hàm và xác định lúc lambda chạy.', 'Tách policy của caller khỏi cơ chế lặp.', 'Dự đoán capture của biến cục bộ và return có nhãn.'],
  definitions: [
    ['Function type', 'Ví dụ (Int) -> Boolean mô tả một hàm nhận Int và trả Boolean. Có thể lưu hoặc gọi như giá trị.'],
    ['Higher-order function', 'Hàm nhận một hàm hoặc trả một hàm. Nó quyết định khi nào gọi đối số hàm.'],
    ['Closure', 'Lambda cùng các biến nó tham chiếu từ môi trường khai báo. Một biến var được capture có thể tiếp tục thay đổi.'],
  ],
  mechanism: [
    'Đọc đầu vào trước dấu -> và kết quả sau dấu. Trong thân lambda, biểu thức cuối là kết quả. Với hàm nhận callback cuối cùng, trailing lambda là cú pháp để chuyển lambda ra ngoài ngoặc gọi.',
    'Khai báo val action = { n: Int -> n + 1 } chưa tính n + 1. Chỉ action(5) hay action.invoke(5) thực hiện thân lambda. Một callback có thể được giữ để chạy sau khi nơi khai báo đã trả về.',
    'Nếu lambda đọc var limit, hãy theo dõi ô biến limit khi gọi callback. Muốn giữ giá trị tại thời điểm tạo, sao chép vào val riêng. val giữ tham chiếu ổn định; object mutable bên trong vẫn có thể đổi.',
    'Trong lambda truyền vào forEach, return@forEach kết thúc lần gọi lambda hiện tại. Giá trị trả về của hàm bao quanh có contract khác. Return không nhãn trong lambda chỉ khả dụng ở các vị trí Kotlin cho phép non-local return, chẳng hạn lời gọi inline phù hợp.',
  ],
  examples: [
    ['Tách hành vi chọn phần tử', 'Hàm duyệt gọi rule một lần mỗi item và giữ thứ tự.',
      `fun collect(values: List<Int>, keep: (Int) -> Boolean): List<Int> {
    val result = mutableListOf<Int>()
    for (value in values) {
        if (keep(value)) result.add(value)
    }
    return result
}

fun main() {
    println(collect(listOf(4, 1, 2, 5)) { it % 2 == 0 })
}`, '[4, 2]', 'Callee sở hữu cơ chế duyệt. Caller sở hữu điều kiện giữ giá trị. Một danh sách rỗng không gọi keep.'],
    ['Capture biến và snapshot', 'Hai callback ghi lại ngưỡng trước và sau phép gán.',
      `fun main() {
    var threshold = 5
    val followsChange = { score: Int -> score >= threshold }
    val initial = threshold
    val fixed = { score: Int -> score >= initial }
    threshold = 8
    println(followsChange(6))
    println(fixed(6))
}`, 'false\ntrue', 'followsChange đọc threshold = 8 lúc gọi. fixed đọc initial = 5.'],
  ],
  applications: [
    ['Một tiêu chí kiểm tra cần thay đổi', 'Truyền predicate với tên rõ mục đích, ghi kết quả Boolean nghĩa gì.', 'Tham số hàm đem lại khả năng thay policy nhưng nhiều callback tương tự làm chữ ký khó đọc.'],
    ['Listener sống lâu hơn màn hình', 'Truyền dữ liệu tối thiểu hoặc hủy đăng ký callback đúng lifecycle.', 'Giữ lambda có thể giữ object mà lambda capture. API hủy đăng ký cần contract rõ ràng.'],
  ],
  mistakes: [
    ['Diễn giải callback chạy ngay khi gán variable.', 'Nhầm tạo giá trị hàm với invoke.', 'Đặt log tại điểm gọi và nêu trong API khi nào gọi, gọi bao nhiêu lần.'],
    ['Bỏ qua item nhưng vô tình rời hàm ngoài.', 'Dùng return không nhãn ở forEach inline.', 'Dùng return@forEach hoặc for + continue khi cần điều khiển vòng lặp rõ.'],
  ],
  practices: ['Đặt tên tham số thay it khi cùng scope có hơn một lambda.', 'Dùng function reference nếu chữ ký và ý nghĩa truyền tải rõ.', 'Test callback cả input rỗng và callback ném lỗi theo contract.'],
  summary: ['Lambda là giá trị hàm. Hãy tìm điểm invoke.', 'Closure đọc những gì nó capture. Chụp giá trị chỉ khi đó là contract mong muốn.'],
  glossary: [['Predicate', 'Hàm trả Boolean để quyết định một điều kiện.'], ['Trailing lambda', 'Cú pháp chuyển đối số lambda cuối ra sau dấu ngoặc gọi.']],
  references: [['Kotlin Higher-order functions and lambdas', 'https://kotlinlang.org/docs/lambdas.html'], ['Kotlin Returns and jumps', 'https://kotlinlang.org/docs/returns.html']],
  exercises: [
    ['Chọn lượt đọc đầu tiên', 'Viết firstMatching trả phần tử đầu tiên thỏa condition. Trả null nếu không tìm thấy.',
      'fun main() {\n    println(firstMatching(listOf(3, 8, 12)) { it > 5 })\n    println(firstMatching(listOf(1, 2)) { it > 5 })\n}', '8\nnull',
      'fun firstMatching(items: List<Int>, condition: (Int) -> Boolean): Int? {\n    for (item in items) if (condition(item)) return item\n    return null\n}',
      'Trả ngay từ vòng for giữ semantics lazy và tránh gọi condition với phần tử sau kết quả đầu tiên.', ['Giữ thứ tự.', 'Trả null khi list rỗng hoặc không khớp.', 'Dừng ngay khi tìm được.']],
    ['Bộ cộng có cấu hình', 'Viết plusFrom trả một hàm cộng thêm bước step được chỉ định khi tạo. Input bảo đảm không tràn Int.',
      'fun main() {\n    var step = 2\n    val add = plusFrom(step)\n    step = 6\n    println(add(3))\n    println(plusFrom(step)(3))\n}', '5\n9',
      'fun plusFrom(step: Int): (Int) -> Int = { value -> value + step }',
      'Mỗi lần gọi plusFrom nhận step theo giá trị. Gán lại biến bên caller không đổi tham số đã capture.', ['Trả hàm đúng kiểu.', 'Hai lần tạo giữ hai step độc lập.']],
  ],
  interviews: [
    ['(Int) -> Unit và () -> Int khác nhau thế nào?', 'Hàm thứ nhất nhận Int và không mang kết quả hữu ích; hàm thứ hai không nhận tham số và trả Int.'],
    ['Lambda giữ biến var bằng snapshot không?', 'Nó có thể đọc giá trị hiện tại của biến mutable. Copy sang val nếu muốn đóng băng giá trị tại thời điểm tạo.'],
    ['Dùng callback hay interface?', 'Callback phù hợp một hành vi. Interface có thể nhóm nhiều thao tác và nêu contract vòng đời, nhưng thêm implementation và tên kiểu.'],
  ],
  quiz: [
    choice('signature', 'Kiểu nào mô tả predicate với String?', 'Predicate trả Boolean.', [['(String) -> Boolean', 'Nhận String, trả điều kiện.'], ['(Boolean) -> String', 'Chiều dữ liệu ngược.']], [0], 'single', undefined, true),
    truth('assignment', 'Khai báo val f = { println("x") } in x ngay.', false, 'Chỉ tạo giá trị lambda.', 'println chỉ chạy khi gọi f.'),
    fill('label', 'Điền cú pháp thoát lần gọi lambda hiện tại trong items.forEach, dùng nhãn mặc định.', 'return@forEach', 'Labeled return rời thân lambda hiện tại.'),
    choice('capture', 'Dòng cuối in gì?', 'Lambda đọc x tại lần gọi.', [['7', 'x đã đổi trước khi gọi.'], ['2', 'Closure không tự chụp var lúc tạo.']], [0], 'output', 'var x = 2\nval f = { x }\nx = 7\nprintln(f())'),
    choice('higher-order', 'Chọn các trường hợp higher-order function.', 'Chỉ cần nhận hàm hoặc trả hàm.', [['Nhận comparator', 'Comparator dạng function type là đối số hàm.'], ['Trả một callback', 'Callback là giá trị hàm trả về.'], ['Nhận Int và trả Int', 'Hai kiểu này không phải kiểu hàm.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-consume', 'Kiểu callback nhận String chỉ để ghi log là gì?', 'Unit biểu diễn không có kết quả hữu ích.', [['(String) -> Unit', 'Nhận chuỗi và thực hiện side effect.'], ['() -> String', 'Sản xuất chuỗi, không nhận dữ liệu.']], [0], 'single', undefined, true),
    truth('retry-store', 'Có thể gán một lambda cho biến rồi gọi nhiều lần.', true, 'Giá trị hàm có thể được lưu và tái sử dụng.', 'Call site điều khiển số lần gọi.'),
    fill('retry-invoke', 'Điền tên phương thức tương đương với gọi f() trên kiểu hàm.', 'invoke', 'f() gọi operator invoke.'),
    choice('retry-value', 'Đoạn dùng val chụp giá trị này trả gì?', 'initial giữ 4 khi lambda chạy.', [['4', 'initial đã lấy giá trị Int.'], ['9', 'x và initial là hai biến khác.']], [0], 'output', 'var x = 4\nval initial = x\nval read = { initial }\nx = 9\nprintln(read())'),
    choice('retry-side', 'Tiêu chí nào giúp giới hạn memory leak của listener?', 'Không giữ tham chiếu qua lifecycle không cần thiết.', [['Hủy listener khi owner kết thúc', 'Bỏ đường giữ qua provider.'], ['Đổi it thành tên khác', 'Đổi tên không đổi object capture.']], [0]),
  ],
  cards: [['function-type', 'Đọc (T) -> R thế nào?', 'Nhận T và trả R.'], ['capture', 'Giữ giá trị var tại lúc tạo closure thế nào?', 'Sao chép vào val riêng trước khi tạo. Nếu giá trị là tham chiếu, kiểm tra tính khả biến của đối tượng.']],
})
