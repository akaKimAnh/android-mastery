import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const algorithms = kotlinLesson({
  id: 'kotlin-search-sort', topic: 'algorithms', title: 'Tìm kiếm, sắp xếp và Big O',
  level: 0, module: 'Nền tảng Kotlin', prerequisites: ['kotlin-collection-costs', 'kotlin-control-flow'], minutes: 55,
  overview: 'So sánh số bước cần làm khi dữ liệu lớn dần. Viết tìm kiếm nhị phân đúng ở các cận và giữ thứ tự của các phần tử bằng nhau khi cần sắp xếp ổn định.',
  objectives: ['Phân biệt cận tăng trưởng, input đã sắp và chi phí chuẩn bị.', 'Viết binary search dùng khoảng nửa mở.', 'Chọn comparator và kiểm tra tie, phần tử trùng, danh sách rỗng.'],
  definitions: [
    ['Big O', 'Cận trên tiệm cận khi kích thước input tăng, bỏ hằng số và chi tiết nhỏ hơn. Cần nêu metric, n và best/average/worst nếu liên quan.'],
    ['Binary search', 'Dựa vào thứ tự để loại nửa khoảng ứng viên ở mỗi lượt. Yêu cầu chuỗi đã sort theo cùng comparator.'],
    ['Stable sort', 'Nếu hai phần tử được comparator coi bằng nhau, thứ tự tương đối của chúng từ đầu vào được giữ.'],
  ],
  mechanism: [
    'Linear search hoạt động trên input bất kỳ, O(n) worst case. Binary search trên array/index truy cập nhanh có O(log n) lượt, nhưng sort một lần có chi phí và làm mất thứ tự tự nhiên nếu sắp tại chỗ. Muốn nhiều truy vấn có thể xây chỉ mục riêng.',
    'Dùng khoảng nửa mở [lo, hi). Bắt đầu lo = 0, hi = size. Công thức lo + (hi - lo) / 2 tránh cộng trực tiếp hai số gần cận Int. Muốn lower bound đầu tiên >= target, nếu a[mid] < target thì lo = mid + 1, nếu không thì hi = mid. Khoảng giảm nghiêm ngặt.',
    'Khi thoát, lo là vị trí chèn đầu tiên vẫn giữ thứ tự. Kiểm lo < size trước truy cập, sau đó so phần tử nếu cần membership. Thư viện binarySearch có quy ước rõ ràng khác về kết quả âm và không hứa tìm instance đầu trong các giá trị bằng.',
    'Nếu comparator dùng khóa A rồi B, hãy test cả tie và trường hợp chỉ một khóa khác. Dùng compareBy/thứ tự rõ. Tránh biểu diễn compare bằng a - b trên Int vì có thể tràn, phá tính bắc cầu. Điều kiện stable cần xác minh với API cụ thể.',
  ],
  examples: [
    ['Lower bound với phần tử trùng', 'Tìm chỉ số đầu tiên có giá trị >= target.',
      `fun lower(values: IntArray, target: Int): Int {
    var lo = 0
    var hi = values.size
    while (lo < hi) {
        val mid = lo + (hi - lo) / 2
        if (values[mid] < target) lo = mid + 1 else hi = mid
    }
    return lo
}

fun main() {
    val items = intArrayOf(1, 3, 3, 8)
    println(lower(items, 3))
    println(lower(items, 10))
    println(lower(intArrayOf(), 1))
}`, '1\n4\n0', 'Bằng target vẫn dịch hi về trái để tìm bản sao đầu. 4 là vị trí chèn cuối, không phải chỉ số hợp lệ.'],
    ['Comparator ghép hai điều kiện', 'Ưu tiên ngày tăng dần, cùng ngày sắp mức độ giảm dần.',
      `data class Task(val name: String, val day: Int, val priority: Int)

fun main() {
    val tasks = listOf(Task("B", 2, 5), Task("C", 1, 3), Task("A", 1, 5), Task("D", 1, 5))
    val ordered = tasks.sortedWith(compareBy<Task> { it.day }.thenByDescending { it.priority })
    println(ordered.map { it.name })
}`, '[A, D, C, B]', 'A và D có tie cả hai khóa; sortedWith giữ thứ tự tương đối. Không trừ trực tiếp hai giá trị priority.'],
  ],
  applications: [
    ['Tìm một mục theo prefix hoặc ngưỡng', 'Nếu data đã sort theo khóa đúng có thể dùng binary search/lower bound.', 'HashMap tra cứu nhanh theo khóa. Nếu cần tìm vị trí chèn trong thứ tự sắp xếp, hãy dùng cấu trúc có thứ tự phù hợp.'],
    ['Sắp hiển thị nhiều lần với dữ liệu hiếm đổi', 'Cân nhắc snapshot đã sort hoặc chỉ mục riêng cho query.', 'Invalidate khi input đổi; sort thường có thể chiếm tài nguyên và tạo danh sách mới.'],
  ],
  mistakes: [
    ['Binary search sai ngẫu nhiên vì dữ liệu được sort theo khóa khác.', 'Bất biến thứ tự bị phá.', 'Kiểm đầu vào và dùng cùng comparator với sort.'],
    ['Vòng lặp mắc kẹt khi mid == lo.', 'Nhánh loại mid nhưng gán lo = mid.', 'Với [lo, hi), dùng lo = mid + 1 khi mid không còn là ứng viên.'],
  ],
  practices: ['Test input rỗng, cận thấp/cao, key không có và key trùng.', 'Cân nhắc complexity của truy cập index bên cạnh số lần so sánh.', 'Dùng comparator chuẩn và mô tả tie-breaker trong contract.'],
  summary: ['Binary search giảm khoảng ứng viên theo thứ tự đã biết.', 'Tính cả tiền xử lý. Stable sort giữ thứ tự giữa tie.'],
  glossary: [['Lower bound', 'Chỉ số đầu tiên có giá trị không nhỏ hơn key trong dãy đã sắp.'], ['Insertion point', 'Vị trí có thể chèn giá trị mà vẫn giữ thứ tự theo comparator.']],
  references: [['Kotlin Collection ordering', 'https://kotlinlang.org/docs/collection-ordering.html'], ['Kotlin binarySearch', 'https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/binary-search.html']],
  exercises: [
    ['Tìm ngưỡng điểm đầu tiên', 'Viết firstAtLeast trả index đầu >= threshold của IntArray đã sắp, hoặc -1 nếu không có.',
      'fun main() {\n    val points = intArrayOf(20, 35, 35, 60)\n    println(firstAtLeast(points, 35))\n    println(firstAtLeast(points, 99))\n}', '1\n-1',
      'fun firstAtLeast(points: IntArray, threshold: Int): Int {\n    var lo = 0\n    var hi = points.size\n    while (lo < hi) {\n        val mid = lo + (hi - lo) / 2\n        if (points[mid] < threshold) lo = mid + 1 else hi = mid\n    }\n    return if (lo == points.size) -1 else lo\n}',
      'Không check equality vì cần bất kỳ giá trị >= threshold. Xử lý sentinel size ngay sau vòng lặp.', ['O(log n) lượt.', 'Trả bản sao đầu.', 'Input rỗng trả -1.']],
    ['Ưu tiên đơn hàng nhiều điểm', 'Viết order nhận danh sách Order và sort điểm giảm, khi cùng điểm thì id tăng. Không thay input.',
      'data class Order(val id: String, val points: Int)\n\nfun main() {\n    println(order(listOf(Order("B", 7), Order("A", 7), Order("C", 9))).map { it.id })\n}', '[C, A, B]',
      'fun order(items: List<Order>): List<Order> = items.sortedWith(compareByDescending<Order> { it.points }.thenBy { it.id })',
      'Comparator ghép 2 khóa tránh phép trừ và tạo danh sách đã sort riêng.', ['Điểm là khóa chính.', 'ID xử lý tie.', 'Không sửa list input.']],
  ],
  interviews: [
    ['Khi nào linear search hợp lý hơn sort rồi binary search?', 'Khi chỉ có một/vài truy vấn dữ liệu chưa sort và không cần thứ tự; chi phí tiền xử lý có thể cao hơn.'],
    ['Lower bound khác tìm bằng nhau thế nào?', 'Trả index đầu >= target, hoặc size. Muốn equality thì kiểm tra chỉ số rồi đối chiếu key.'],
    ['Tại sao comparator tránh a - b?', 'Tràn Int có thể đảo dấu so sánh, làm sai ordering. Dùng compareTo hoặc compareBy.'],
  ],
  quiz: [
    choice('precondition', 'Điều kiện nào cần thỏa trước khi dùng tìm kiếm nhị phân (binary search)?', 'Thứ tự loại được một nửa.', [['Dữ liệu đã sort cùng comparator', 'So sánh cho hướng tương thích.'], ['Chỉ cần không trùng', 'Không trùng không bảo đảm thứ tự.']], [0], 'single', undefined, true),
    truth('stable', 'Sắp xếp ổn định giữ thứ tự tương đối ban đầu của các phần tử được comparator xem là bằng nhau.', true, 'Đó là contract ổn định.', 'Stable không có nghĩa thứ tự toàn bộ không đổi.'),
    fill('complexity', 'Với dữ liệu đã sắp xếp gồm `n` phần tử, số lần so sánh trong trường hợp xấu nhất của tìm kiếm nhị phân tăng theo độ phức tạp nào? Nhập theo dạng `O(...)`.', ['O(log n)', 'O(logn)', 'O(log(n))'], 'Mỗi lần so sánh loại bỏ khoảng một nửa vùng tìm kiếm, nên số lần so sánh tăng theo logarit của `n`.'),
    choice('index', 'Trong `[1, 3, 3, 8]`, chỉ số đầu tiên có giá trị lớn hơn hoặc bằng `3` là bao nhiêu? Chỉ số bắt đầu từ 0.', 'Vị trí đầu tiên không nhỏ hơn 3.', [['1', 'Bản sao đầu.'], ['2', 'Vẫn bằng 3 nhưng đứng sau.']], [0]),
    choice('preprocess', 'Bạn định sắp xếp mảng một lần để tìm kiếm nhiều lần. Nên tính đến những yếu tố nào?', 'Xét cả chi phí tạo và thao tác sau đó.', [['Chi phí sort', 'Phần chuẩn bị.'], ['Số truy vấn', 'Chi phí tổng phụ thuộc số lần tra.'], ['Chỉ độ dài biến tên target', 'Không ảnh hưởng cận tăng trưởng.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-loop', 'Khi tìm chỉ số đầu tiên có giá trị lớn hơn hoặc bằng `target` trong khoảng `[lo, hi)`, nếu `a[mid] < target` thì cập nhật cận thế nào?', 'mid đã bị loại, đoạn ứng viên bắt đầu sau nó.', [['lo = mid + 1', 'Bỏ cả mid.'], ['lo = mid', 'Có nguy cơ khoảng không giảm.']], [0], 'single', undefined, true),
    truth('retry-duplicates', 'Nếu có nhiều phần tử bằng giá trị cần tìm, hàm `binarySearch` của Kotlin bảo đảm trả về chỉ số của phần tử bằng đầu tiên.', false, 'Hợp đồng thông thường không hứa first duplicate.', 'Cần lower bound riêng để có first.'),
    fill('retry-linear', 'Nếu phải duyệt tuần tự một danh sách `n` phần tử để tìm một giá trị, số lần so sánh trong trường hợp xấu nhất tăng theo độ phức tạp nào? Nhập theo dạng `O(...)`.', ['O(n)', 'O( n )'], 'Khi không tìm thấy giá trị, có thể phải so sánh với cả `n` phần tử.'),
    choice('retry-bound', 'Trong `[1, 3, 8]` không có phần tử nào lớn hơn hoặc bằng `20`. Để chèn `20` mà vẫn giữ thứ tự tăng dần, cần dùng chỉ số nào? Chỉ số bắt đầu từ 0.', 'Vị trí chèn cuối là size.', [['3', 'Sau index 2.'], ['2', 'Phần tử cuối 8 vẫn nhỏ hơn 20.']], [0]),
    choice('retry-comparator', 'Cách nào so sánh hai giá trị `Int` mà không gặp lỗi tràn số do phép trừ `a - b`?', 'Dùng compareTo hoặc compareBy.', [['a.compareTo(b)', 'Không trừ Int trực tiếp.'], ['a - b', 'Có thể overflow sau phép trừ.']], [0]),
  ],
  cards: [['search', 'Tiền đề binary search?', 'Dữ liệu và phép so theo cùng thứ tự.'], ['lower', 'Lower bound trả gì khi mọi giá trị nhỏ hơn key?', 'size, vị trí chèn cuối; tránh truy cập như một index.']],
})
