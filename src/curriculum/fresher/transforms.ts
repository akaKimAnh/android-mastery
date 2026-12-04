import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const transforms = kotlinLesson({
  id: 'kotlin-transform-sequences', topic: 'transforms', title: 'map, filter, flatMap, groupBy và Sequence',
  level: 1, module: 'Kotlin Core', prerequisites: ['kotlin-collection-costs', 'kotlin-lambdas'], minutes: 50,
  overview: 'Chọn thao tác theo kết quả mong muốn, chẳng hạn lọc, biến đổi hoặc gom nhóm. Theo dõi lúc List và Sequence thực sự xử lý phần tử.',
  objectives: ['Theo dõi số phần tử và kiểu theo mỗi bước.', 'Phân biệt eager Iterable và lazy Sequence.', 'Kiểm soát tác động đổi thứ tự, grouping và side effect.'],
  definitions: [
    ['Mapping và filtering', 'map tạo một kết quả cho mỗi phần tử; filter giữ những phần tử đã có nếu hợp predicate.'],
    ['Flatten và grouping', 'flatMap map thành nhiều mục con rồi nối một tầng; groupBy xây map từ khóa tới list chứa các phần tử.'],
    ['Terminal operation', 'Thao tác tiêu thụ Sequence để tạo kết quả, ví dụ toList, count hoặc firstOrNull.'],
  ],
  mechanism: [
    'Viết kiểu sau từng bước: List<Batch> → flatMap -> List<Item> → filter -> List<Item> → groupBy -> Map<Category,List<Item>>. Dùng mapNotNull khi input lỗi được phép bỏ; nếu cần báo chính xác input nào lỗi, giữ kết quả có trạng thái thay vì âm thầm loại.',
    'Iterable map/filter thông thường xử lý cả stage và tạo collection trung gian. Sequence xử lý theo nhu cầu từng phần tử. map + take(2) trên sequence có thể chỉ transform hai phần tử đầu, nhưng filter hiếm khớp vẫn có thể phải duyệt nhiều hơn hai phần tử.',
    'Các phép cần toàn bộ nguồn như sorted và groupBy không thể trả kết quả cuối khi chưa đọc đủ dữ liệu. sorted là stateful intermediate trên Sequence và groupBy là terminal. Đừng dùng chúng trước take trên nguồn vô hạn nếu không có giới hạn trước.',
    'Không mặc định sequence nhanh hơn. Nó giảm allocations trung gian trong vài pipeline nhưng thêm overhead iterator/lambda, và một lần duyệt khác có thể tính lại. Không đặt I/O hay thay đổi dữ liệu tùy ý trong map lazy vì thời điểm và số lần chạy khác eager.',
  ],
  examples: [
    ['Phẳng hóa rồi nhóm', 'Một lô có nhiều sản phẩm và chỉ các mã hợp lệ được giữ.',
      `data class Product(val category: String, val sku: String)

fun main() {
    val batches = listOf(listOf(Product("tea", "T1"), Product("tea", "")), listOf(Product("tea", "T2")))
    val byCategory = batches.flatMap { it }.filter { it.sku.isNotBlank() }.groupBy { it.category }
    println(byCategory["tea"]?.map { it.sku })
}`, '[T1, T2]', 'map sẽ giữ nesting; flatMap nối một tầng. groupBy giữ nhiều giá trị cùng category.'],
    ['Đếm số lần transform', 'Cùng đầu vào và kết quả nhưng khác số lượt xử lý.',
      `fun main() {
    val values = listOf(1, 2, 3, 4)
    var eagerCalls = 0
    var lazyCalls = 0
    println(values.map { eagerCalls++; it * 2 }.take(2))
    println(values.asSequence().map { lazyCalls++; it * 2 }.take(2).toList())
    println(eagerCalls)
    println(lazyCalls)
}`, '[2, 4]\n[2, 4]\n4\n2', 'Sequence không transform hai mục cuối vì take đã đủ. Side effect bộ đếm dùng để minh họa, không đặt trong logic production nếu cần exactly-once.'],
  ],
  applications: [
    ['Preview một vài dòng từ pipeline dài', 'Dùng Sequence và đặt take sau bước xác định tính hợp lệ.', 'Nếu cần sắp toàn bộ trước, vẫn phải đọc nguồn để sắp; list eager có thể tốt hơn với tập rất nhỏ.'],
    ['Nhóm để thống kê và lưu toàn bộ dữ liệu con', 'Dùng groupBy nếu cần từng bản ghi. Nếu chỉ cần tổng/count, tích lũy một map nhỏ hơn.', 'groupBy tốn bộ nhớ theo mọi phần tử, tích lũy chỉ cần theo số key.'],
  ],
  mistakes: [
    ['map tạo List<List<T>> mà muốn List<T>.', 'Một kết quả của mỗi lần map là list riêng.', 'Dùng flatMap hoặc flatten khi đã có cấu trúc lồng.'],
    ['Sequence không tạo kết quả dù gọi map.', 'map chỉ mô tả mô-đun lazy.', 'Dùng terminal phù hợp. Kiểm nếu nguồn dùng được một lần.'],
  ],
  practices: ['Đặt tên trung gian theo kiểu domain khi chain dài.', 'Giữ biến đổi thuần và kiểm rỗng/lặp/invalid.', 'Đo thay đổi hiệu năng trên dữ liệu đại diện.'],
  summary: ['Theo hình dạng đầu ra để chọn thao tác.', 'Lazy tránh xử lý chưa cần nhưng không loại bỏ mọi chi phí.'],
  glossary: [['Eager', 'Mỗi bước thực thi ngay và hoàn tất trên input hiện tại.'], ['Lazy', 'Chỉ yêu cầu phần tử khi consumer cần, trong phạm vi operator cho phép.']],
  references: [['Kotlin Transform collections', 'https://kotlinlang.org/docs/collection-transformations.html'], ['Kotlin Sequences', 'https://kotlinlang.org/docs/sequences.html']],
  exercises: [
    ['Đọc hai số hợp lệ đầu', 'Viết firstTwo từ chuỗi thô, trim và parse Int, bỏ đầu vào không hợp lệ rồi lấy hai số đầu theo thứ tự.',
      'fun main() { println(firstTwo(listOf("x", " 7 ", "3", "50"))) }', '[7, 3]',
      'fun firstTwo(input: List<String>): List<Int> = input.asSequence().mapNotNull { it.trim().toIntOrNull() }.take(2).toList()',
      'Lọc parse trước take để ca sai không chiếm slot. Terminal thực hiện xử lý.', ['Giữ thứ tự.', 'Kết quả không quá hai phần tử.', 'List rỗng hoạt động.']],
    ['Chuyển giỏ dữ liệu thành nhóm', 'Viết groups từ List<List<String>>, bỏ chuỗi rỗng và nhóm theo ký tự đầu, giữ duplicates.',
      'fun main() {\n    val result = groups(listOf(listOf("ab", ""), listOf("ax", "by", "ax")))\n    println(result[\'a\'])\n    println(result[\'b\'])\n}', '[ab, ax, ax]\n[by]',
      'fun groups(input: List<List<String>>): Map<Char, List<String>> =\n    input.flatMap { it }.filter { it.isNotEmpty() }.groupBy { it.first() }',
      'Filter trước first để tránh exception, groupBy giữ duplicate.', ['Không dùng associateBy.', 'Không lấy first chuỗi rỗng.', 'Test nhóm không tồn tại.']],
  ],
  interviews: [
    ['map với flatMap khác kiểu thế nào?', 'Nếu transform trả Iterable<R>, map trả list các Iterable; flatMap nối thành một list R.'],
    ['Vì sao map Sequence side effect không chạy ngay?', 'Chưa có terminal yêu cầu phần tử. Số lần chạy phụ thuộc terminal, operator và các lần duyệt.'],
    ['Khi nào groupBy đắt?', 'Khi cần giữ record của mọi nhóm và dữ liệu lớn. Nếu chỉ cần count có thể tích lũy per key.'],
  ],
  quiz: [
    choice('flatten', 'Mỗi lô chứa một danh sách sản phẩm. Hàm nào lấy danh sách của từng lô rồi nối thành một danh sách chung?', 'flatMap map và flatten một tầng.', [['flatMap', 'Kết quả là một danh sách phẳng.'], ['map', 'Output còn một tầng list.']], [0], 'single', undefined, true),
    truth('terminal', 'Với `asSequence().map { ... }`, lambda của `map` chưa chạy nếu chưa lấy kết quả từ sequence.', true, 'map là lazy intermediate.', 'Terminal mới yêu cầu giá trị.'),
    fill('group', 'Hàm nào gom phần tử theo khóa và trả về `Map<K, List<T>>`? Chỉ nhập tên hàm.', ['groupBy', 'groupBy()'], '`groupBy()` giữ tất cả phần tử thuộc một khóa trong cùng danh sách.'),
    choice('filter', 'Hàm `filter` đưa những phần tử nào vào danh sách kết quả?', 'filter không biến đổi kiểu giá trị.', [['Các phần tử thỏa predicate', 'Giữ nguyên giá trị có sẵn.'], ['Giá trị Boolean của predicate cho mỗi phần tử', 'Đó sẽ là map.']], [0]),
    choice('output', 'Dòng sau in gì?', 'Lấy hai kết quả đầu sau khi nhân.', [['[2, 4]', '2 và 4.'], ['[1, 2]', 'map đã thực hiện.']], [0], 'output', 'println(sequenceOf(1, 2, 3).map { it * 2 }.take(2).toList())'),
  ],
  retry: [
    choice('retry-sorted', 'Vì sao `sorted().take(2)` không thể trả kết quả khi sequence đầu vào là vô hạn?', 'sorted cần nguồn kết thúc để biết thứ tự toàn bộ.', [['Phải đọc toàn bộ trước khi xuất thứ tự', 'Không kết thúc với nguồn vô hạn.'], ['take luôn đẩy ngược lên trước sorted', 'Không đổi thứ tự operator tự động theo giả định này.']], [0], 'single', undefined, true),
    truth('retry-fast', 'Chuỗi thao tác trên `Sequence` luôn nhanh hơn các thao tác tương đương trên `List`.', false, 'Có overhead và phụ thuộc kiểu workload.', 'Đo trước khi đổi vì hiệu năng.'),
    fill('retry-null', 'Hàm Kotlin nào biến đổi từng phần tử và bỏ các kết quả `null`? Chỉ nhập tên hàm.', ['mapNotNull', 'mapNotNull()'], '`mapNotNull()` kết hợp biến đổi phần tử với bỏ kết quả `null`.'),
    choice('retry-group', 'Ba phần tử có cùng khóa. Dùng hàm nào nếu bạn muốn giữ cả ba phần tử khi tạo map?', 'groupBy giữ danh sách các item.', [['groupBy', 'Không ghi đè.'], ['associateBy', 'Cùng key chỉ giữ một.']], [0]),
    choice('retry-take', 'Bạn cần hai số hợp lệ đầu tiên từ một dãy chuỗi, có thể phải bỏ qua chuỗi sai định dạng. Nên gọi các hàm theo thứ tự nào?', 'Phải parse và bỏ thất bại trước khi take.', [['mapNotNull → take(2)', 'Giới hạn sau filter.'], ['take(2) → mapNotNull', 'Nếu hai đầu có lỗi sẽ thiếu kết quả.']], [0]),
  ],
  cards: [['shape', 'map và flatMap khác hình dạng đầu ra thế nào?', 'flatMap nối một tầng sau transform.'], ['laziness', 'Khi nào Sequence khởi chạy pipeline?', 'Khi terminal hoặc iterator yêu cầu phần tử.']],
})
