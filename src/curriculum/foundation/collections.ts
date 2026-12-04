import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const collectionCosts = kotlinLesson({
  id: 'kotlin-collection-costs', topic: 'collections', title: 'Chọn Collections theo cách đọc và sửa dữ liệu',
  level: 0, module: 'Nền tảng Kotlin', prerequisites: ['kotlin-equality'], minutes: 50,
  overview: 'Chọn List, Set hoặc Map theo cách đọc và cập nhật dữ liệu. Tính riêng chi phí tạo cấu trúc và chi phí cho mỗi lần tra cứu.',
  objectives: ['So List, Set và Map theo thứ tự, duplicate và cách truy cập.', 'Tính chi phí chuỗi thao tác với giả định implementation.', 'Xử lý key trùng và giữ thứ tự cần thiết.'],
  definitions: [
    ['List', 'Dãy có thứ tự, truy cập bằng index và giữ phần tử trùng. Hiệu năng index phụ thuộc implementation.'],
    ['Set', 'Tập phần tử phân biệt theo cam kết của API equality. Set interface không mặc định mọi triển khai có thứ tự như nhau.'],
    ['Map', 'Ánh xạ một khóa tới tối đa một giá trị. Nhiều entry có thể có cùng giá trị khác khóa.'],
    ['Chi phí trung bình', 'Ước tính theo phân bố thường gặp. Hash lookup gần hằng số với phân bố hash tốt, nhưng vẫn tính cả chi phí hash/equality và xây dữ liệu.'],
  ],
  mechanism: [
    'Một list chưa sắp xếp kiểm membership qua tìm tuyến tính O(n). Với m phép tra cứu, chi phí tối đa theo mô hình là O(mn). Tạo HashSet tốn O(n) kỳ vọng và thêm bộ nhớ O(n); sau đó m phép contains có chi phí kỳ vọng O(m) nếu hash phân phối phù hợp.',
    'List interface chỉ nêu API. ArrayList get theo chỉ số có chi phí O(1), thêm cuối amortized O(1), nhưng xóa giữa phải dịch phần tử O(n). Để duyệt mọi phần tử bất kể triển khai, ưu tiên iterator hoặc for thay vì get(index) lặp trên kiểu List chung.',
    'Đếm tần suất cần map từ item tới count chứ không cần nhiều bản sao item. associateBy ghi một giá trị mỗi khóa và entry sau thắng khi trùng. Nếu nghiệp vụ cần tất cả bản ghi theo key, dùng groupBy hoặc xây một map tới danh sách.',
    'Đừng nhầm thứ tự hiển thị với contract membership. Duy trì list làm source cho thứ tự UI và set/map làm chỉ mục tra nhanh nếu cần, hoặc chọn cấu trúc giữ thứ tự và ghi rõ ai cập nhật chỉ mục khi dữ liệu đổi.',
  ],
  examples: [
    ['Tra nhiều mã qua membership set', 'Mã lặp ở scans vẫn là các lần quét riêng.',
      `fun main() {
    val allowed = hashSetOf("A1", "C9", "D8")
    val scans = listOf("D8", "Z0", "D8", "A1")
    println(scans.filter { it in allowed })
}`, '[D8, D8, A1]', 'Set là chỉ mục membership; filter đi theo list gốc và giữ thứ tự lẫn lượt quét trùng.'],
    ['Nhóm và tra theo key', 'SKU có thể xuất hiện trên nhiều dòng nhập kho.',
      `data class Entry(val sku: String, val qty: Int)

fun main() {
    val entries = listOf(Entry("A", 1), Entry("B", 2), Entry("A", 5))
    println(entries.associateBy { it.sku }["A"]?.qty)
    println(entries.groupBy { it.sku }["A"]?.map { it.qty })
}`, '5\n[1, 5]', 'associateBy giữ dòng cuối cho A. groupBy giữ từng dòng với chi phí lưu danh sách nhóm.'],
  ],
  applications: [
    ['Một lần kiểm membership trên dữ liệu nhỏ', 'Duyệt list trực tiếp nếu phép tra thưa và dữ liệu đã có.', 'HashSet thêm chi phí xây, ghi nhớ và duy trì mỗi lần dữ liệu đổi.'],
    ['Tra nhiều ID hoặc chống chọn trùng', 'Dùng Set cho membership, Map khi cần cả giá trị theo khóa.', 'Kỳ vọng tra nhanh phụ thuộc hash tốt và chi phí tạo key. Giữ hoặc sắp lại thứ tự khi UI yêu cầu.'],
  ],
  mistakes: [
    ['Mỗi lần filter tạo lại allowed.toHashSet().', 'Chi phí xây chỉ mục lặp theo từng phần tử.', 'Tạo set ngoài vòng lặp và cập nhật khi allowed đổi.'],
    ['Một bản ghi mất sau associateBy.', 'Key trùng được ghi đè bởi phần tử sau.', 'Dùng groupBy hoặc kiểm/định nghĩa chính sách duplicate.'],
  ],
  practices: ['Chọn một thao tác chủ đạo trước khi chọn kiểu.', 'Nêu implementation khi nói Big O.', 'Test duplicate, thứ tự và input rỗng.'],
  summary: ['List giữ thứ tự và cho phép trùng. Set giúp kiểm tra một phần tử có mặt hay không. Map tra dữ liệu theo khóa.', 'Tính cả chi phí xây và duy trì chỉ mục.'],
  glossary: [['Index phụ', 'Bản biểu diễn dữ liệu tối ưu cho một dạng tra cứu.'], ['Amortized', 'Chi phí chia đều trên chuỗi thao tác; một lần riêng vẫn có thể đắt.']],
  references: [['Kotlin Collection types', 'https://kotlinlang.org/docs/collection-types.html'], ['Kotlin associateBy', 'https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/associate-by.html']],
  exercises: [
    ['Giữ danh sách thao tác hợp lệ', 'Viết accepted để lọc codes theo allowed, giữ thứ tự và cả số lần xuất hiện. Tạo chỉ mục membership một lần.',
      'fun main() {\n    println(accepted(listOf("b", "x", "b", "a"), listOf("a", "b")))\n    println(accepted(listOf("a"), emptyList()))\n}', '[b, b, a]\n[]',
      'fun accepted(codes: List<String>, allowed: List<String>): List<String> {\n    val lookup = allowed.toHashSet()\n    return codes.filter { it in lookup }\n}',
      'Duyệt codes để giữ thứ tự. Không chuyển codes thành Set vì lượt lặp hợp lệ.', ['Set được tạo một lần.', 'Giữ b trùng.', 'Allowed rỗng trả list rỗng.']],
    ['Đếm phiếu theo lựa chọn', 'Viết tally tích lũy map String → Int, mỗi mục tăng một. In theo key cụ thể để đầu ra không phụ thuộc thứ tự map.',
      'fun main() {\n    val result = tally(listOf("red", "blue", "red"))\n    println(result["red"])\n    println(result["blue"])\n    println(result["green"])\n}', '2\n1\nnull',
      'fun tally(votes: List<String>): Map<String, Int> {\n    val result = hashMapOf<String, Int>()\n    for (vote in votes) result[vote] = (result[vote] ?: 0) + 1\n    return result\n}',
      'Key vắng có count khởi tạo 0. Cấu trúc lưu một entry mỗi lựa chọn khác nhau.', ['Đếm đúng lặp.', 'Không tạo key cho mục không gặp.', 'Input rỗng trả map rỗng.']],
  ],
  interviews: [
    ['Chọn List hay Set nếu cần remove duplicate nhưng giữ lần xuất hiện đầu?', 'Duyệt list với set seen và append lần add thành công, hoặc dùng distinct khi contract phù hợp.'],
    ['Vì sao không hứa List.get luôn O(1)?', 'List là interface. ArrayList truy cập nhanh, triển khai kiểu danh sách liên kết có thể phải duyệt.'],
    ['Khi nào dùng groupBy thay associateBy?', 'Khi key có nhiều record hợp lệ và cần giữ chúng. associateBy chọn một entry cuối theo key.'],
  ],
  quiz: [
    choice('duplicate', 'Bạn muốn lưu tất cả lượt quét theo thứ tự, kể cả khi quét cùng một mã nhiều lần. Cấu trúc nào phù hợp?', 'List giữ duplicate và thứ tự.', [['List', 'Mỗi lần quét ở một index.'], ['Set', 'Set loại phần tử bằng nhau.']], [0], 'single', undefined, true),
    truth('indexing', 'Truy cập phần tử theo chỉ số luôn mất O(1) với mọi cách triển khai `List`.', false, '`List` hỗ trợ truy cập theo chỉ số. Chi phí phụ thuộc cách triển khai, chẳng hạn `ArrayList` hay danh sách liên kết.', 'Khai báo kiểu `List` không bảo đảm mọi thao tác lấy phần tử đều có độ phức tạp O(1).'),
    fill('membership', 'Interface nào trong Kotlin biểu diễn một tập hợp không có phần tử trùng lặp? Nhập đúng tên kiểu.', 'Set', 'Set phục vụ membership và uniqueness.'),
    choice('associate', 'Dòng này in gì?', 'Khóa cùng nhau, entry cuối thắng.', [['bb', 'bb thay aa ở key a.'], ['aa', 'associateBy không giữ record đầu trong trường hợp trùng.']], [0], 'output', 'val result = listOf("aa", "bb").associateBy { "a" }\nprintln(result["a"])'),
    choice('trade-cost', 'Tạo một `HashSet` từ danh sách để kiểm tra phần tử nhiều lần. Việc tạo tập hợp làm phát sinh những chi phí nào?', 'Chi phí xây và thêm bộ nhớ đã được trả trước.', [['Duyệt danh sách để tạo tập hợp', 'Thêm O(n) kỳ vọng.'], ['Dùng thêm bộ nhớ để lưu các phần tử phân biệt', 'Cần thêm bộ nhớ.'], ['Sắp xếp danh sách theo comparator', 'HashSet không cần sort.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-group', 'Bạn cần gom các bản ghi theo mã SKU và giữ tất cả bản ghi cùng mã. Dùng hàm nào?', 'groupBy giữ nhiều item theo key.', [['groupBy', 'Trả Map<K,List<T>>.'], ['associateBy', 'Trùng key ghi đè.']], [0], 'single', undefined, true),
    truth('retry-map', 'Hai khóa khác nhau trong `Map` có thể được ánh xạ đến hai giá trị bằng nhau.', true, 'Uniqueness áp dụng cho key.', 'Map không yêu cầu value duy nhất.'),
    fill('retry-sequence', 'Interface Kotlin nào giữ thứ tự phần tử và cho phép lấy phần tử theo chỉ số?', 'List', 'List giữ thứ tự, có thể lặp phần tử.'),
    choice('retry-output', 'Dòng cuối in gì?', 'Set chỉ chứa x và y.', [['2', 'x bị hợp nhất.'], ['3', 'Đếm ba lần xuất hiện như list.']], [0], 'output', 'println(setOf("x", "y", "x").size)'),
    choice('retry-runtime', 'Bạn đã có một danh sách 5 phần tử và chỉ cần kiểm tra một lần xem một giá trị có trong danh sách không. Cách nào đơn giản hơn?', 'Linear search nhỏ, tránh dựng cấu trúc phụ chưa cần.', [['contains trực tiếp', 'Không xây chỉ mục mới.'], ['Tạo HashSet cho mỗi phần tử rồi tra', 'Dựng lặp tăng chi phí.']], [0]),
  ],
  cards: [['choose', 'List, Set và Map được chọn theo câu hỏi nào?', 'Thứ tự/duplicate: List. Membership: Set. Key → value: Map.'], ['cost', 'Đổi nhiều contains List sang HashSet cần tính chi phí nào?', 'Chi phí xây và bộ nhớ bổ sung; tra cứu kỳ vọng nhanh khi hash phân phối tốt.']],
})
