import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const logic = kotlinLesson({
  id: 'kotlin-control-flow', topic: 'logic', title: 'Viết điều kiện và vòng lặp theo yêu cầu',
  level: 0, module: 'Nền tảng Kotlin', prerequisites: [], minutes: 40,
  overview: 'Biến một quy tắc thành các nhánh có thứ tự rõ ràng. Khi viết vòng lặp, hãy xác định trước lúc bắt đầu, lúc dừng và cách xử lý đầu vào rỗng.',
  objectives: ['Lập bảng ca đầu vào và ranh giới.', 'Dự đoán nhánh if/when được chọn.', 'Theo dõi accumulator và điều kiện dừng qua các lần lặp.'],
  definitions: [
    ['Branch', 'Một nhánh xử lý theo điều kiện Boolean. Trong chuỗi if/else if hoặc when, nhánh khớp đầu tiên được thực thi.'],
    ['Expression', 'Cấu trúc sinh giá trị. if cần else khi dùng làm expression. when trả giá trị phải có bao phủ đầy đủ theo quy tắc compiler.'],
    ['Accumulator', 'Biến giữ kết quả tích lũy sau mỗi lượt, ví dụ tổng tiền của các mục đã xử lý.'],
  ],
  mechanism: [
    'Viết rõ miền hợp lệ trước. Nếu giảm giá từ 100 đơn vị, thử 99, 100, 101. Nếu có hai mốc 100 và 500, kiểm điều kiện đặc hiệu hơn trước hoặc dùng khoảng không chồng lấn. Khi chuẩn bị nhánh, ghi mỗi kết quả vào một hàng để phát hiện khoảng trống và nhập nhằng.',
    'Kotlin bỏ qua các nhánh còn lại sau khi một nhánh khớp. && và || có short-circuit: vế phải được gọi khi cần để quyết định kết quả. Đặt kiểm tra an toàn trước thao tác phụ thuộc, như kiểm tra không rỗng trước lấy phần tử đầu.',
    'Đọc vòng lặp bằng trạng thái trước và sau mỗi lượt. 0 until size sinh chỉ số từ 0 đến size - 1; 0..size bao gồm size và vượt biên. Khi không cần index, duyệt phần tử trực tiếp để bỏ bớt phép tính.',
    'Trong vòng while, chứng minh tiến triển về điểm dừng. continue bỏ phần còn lại của lượt hiện tại, break rời vòng lặp. Với vòng lặp rỗng, accumulator phải chính là kết quả của ca input không có dữ liệu.',
  ],
  examples: [
    ['Các mốc chi phí vận chuyển', 'Phí bằng 0 từ 500, 15 từ 100 và 30 cho giá trị còn lại.',
      `fun fee(total: Int): Int {
    require(total >= 0)
    return when {
        total >= 500 -> 0
        total >= 100 -> 15
        else -> 30
    }
}

fun main() {
    println(listOf(99, 100, 499, 500).map { fee(it) })
}`, '[30, 15, 15, 0]', 'Nhánh 500 phải đứng trước điều kiện 100 bao quát hơn. Ca 100 và 500 kiểm tra chính xác dấu >=.'],
    ['Duyệt tới dấu kết thúc', 'Máy đo dùng -1 để đánh dấu kết thúc và 0 cho mẫu bị bỏ qua.',
      `fun totalBeforeEnd(readings: List<Int>): Int {
    var total = 0
    for (reading in readings) {
        if (reading == -1) break
        if (reading == 0) continue
        total += reading
    }
    return total
}

fun main() {
    println(totalBeforeEnd(listOf(3, 0, 4, -1, 20)))
    println(totalBeforeEnd(emptyList()))
}`, '7\n0', 'Chỉ 3 và 4 đi đến phép cộng. Không có lượt lặp thì total giữ 0.'],
  ],
  applications: [
    ['Quy tắc loại trừ với nhiều nhánh', 'Dùng when để các điều kiện và kết quả cùng hàng, đặt ca đặc hiệu trước.', 'Nhiều case có chính sách độc lập có thể dễ sửa hơn khi tách hàm và bảng dữ liệu.'],
    ['Duyệt đến kết quả đầu tiên', 'Dùng for và return/break để thể hiện dừng sớm.', 'Một pipeline map rồi first có thể tính quá nhiều; firstOrNull(predicate) có thể ngắn hơn vòng for đơn giản.'],
  ],
  mistakes: [
    ['Chỉ số cuối bằng size.', 'Dùng range bao gồm cận trên.', 'Dùng indices hoặc 0 until size.'],
    ['Nhánh ưu đãi cao bị nhánh thường chặn.', 'Hai điều kiện chồng lấn và nhánh rộng đứng trước.', 'Dùng ca kiểm thử tại mọi ngưỡng và sắp xếp theo đặc hiệu.'],
    ['while lặp mãi khi gặp dòng lỗi.', 'continue chạy trước phép tăng con trỏ.', 'Đặt bước tiến vào đầu lượt hoặc dùng for khi số lần duyệt đã định.'],
  ],
  practices: ['Kiểm thử rỗng, một phần tử, cận dưới/cận trên và ca lỗi.', 'Đặt tên biến Boolean nói về ý nghĩa nghiệp vụ.', 'Tách I/O khỏi hàm quyết định để kiểm thử với input xác định.'],
  summary: ['Kiểm tra thứ tự trong tập điều kiện chồng lấn.', 'Viết invariant của accumulator và dùng dữ liệu nhỏ để đối chiếu từng bước.'],
  glossary: [['Short-circuit', 'Bỏ vế phải của biểu thức logic khi vế trái đã đủ quyết định.'], ['Sentinel', 'Giá trị quy ước báo kết thúc hoặc sự kiện đặc biệt, cần tách khỏi dữ liệu hợp lệ.']],
  references: [['Kotlin Conditions and loops', 'https://kotlinlang.org/docs/control-flow.html'], ['Kotlin Returns and jumps', 'https://kotlinlang.org/docs/returns.html']],
  exercises: [
    ['Xếp mức ưu tiên pin', 'Viết alert. 0..10 là urgent, 11..25 low, 26..100 normal. Từ chối ngoài 0..100.',
      'fun main() { println(listOf(0, 10, 11, 25, 26, 100).map { alert(it) }) }',
      '[urgent, urgent, low, low, normal, normal]',
      'fun alert(percent: Int): String {\n    require(percent in 0..100)\n    return when {\n        percent <= 10 -> "urgent"\n        percent <= 25 -> "low"\n        else -> "normal"\n    }\n}',
      'Bảo đảm miền hợp lệ trước rồi dùng các cận trên theo thứ tự tăng.', ['Kết quả đúng ở cả sáu giá trị.', 'Ca -1 và 101 bị từ chối.']],
    ['Đếm kiện hợp lệ', 'Duyệt khối lượng. Khối lượng âm báo dừng; 0 bỏ qua; mỗi số dương là một kiện. Trả số kiện đã đếm.',
      'fun main() {\n    println(countPackages(listOf(2, 0, 1, -1, 5)))\n    println(countPackages(emptyList()))\n}', '2\n0',
      'fun countPackages(weights: List<Int>): Int {\n    var count = 0\n    for (weight in weights) {\n        if (weight < 0) break\n        if (weight > 0) count++\n    }\n    return count\n}',
      'Mỗi lượt giữ count là số mục dương đã đi qua. Sentinel bị loại khỏi phép đếm.', ['Không đếm phần tử sau sentinel.', 'Không đếm 0.', 'List rỗng trả 0.']],
  ],
  interviews: [
    ['Tại sao kiểm mốc >= 500 trước >= 100?', 'Khi dùng when dạng chuỗi nhánh đầu khớp được chọn. Mốc rộng trước sẽ ăn cả >= 500.'],
    ['0..size khác 0 until size thế nào?', '.. bao gồm size; until loại size. Chỉ số collection size phần tử kết thúc ở size - 1.'],
    ['Khi nào chọn vòng for thay while?', 'Khi duyệt phần tử hoặc số lần biết qua range. while phù hợp khi điều kiện dừng phụ thuộc trạng thái biến đổi.'],
  ],
  quiz: [
    choice('range', 'Danh sách có 3 phần tử, đánh số từ 0. Khoảng nào duyệt đúng các chỉ số của danh sách?', 'Các chỉ số hợp lệ là 0, 1 và 2. `until` bỏ cận trên.', [['0 until 3', 'Không lấy 3.'], ['0..3', 'Bao gồm 3.']], [0], 'single', undefined, true),
    truth('order', 'Nếu hai điều kiện trong `when` cùng đúng, Kotlin sẽ chạy cả hai nhánh.', false, 'Kotlin chạy nhánh khớp đầu tiên, theo thứ tự từ trên xuống.', 'Các nhánh phía sau không được chạy, kể cả khi điều kiện của chúng đúng.'),
    fill('stop', 'Từ khóa Kotlin nào kết thúc ngay vòng lặp hiện tại?', 'break', 'break kết thúc vòng lặp, continue chỉ sang lượt tiếp.'),
    choice('sum', 'Dòng cuối in gì?', 'Chỉ 1 và 2 được cộng.', [['3', 'break dừng khi gặp 3.'], ['6', '3 không được cộng.']], [0], 'output', 'var total = 0\nfor (n in 1..4) {\n    if (n == 3) break\n    total += n\n}\nprintln(total)'),
    choice('threshold', 'Điều kiện cần kiểm tra là `percent >= 25`. Chọn giá trị ngay dưới 25 và giá trị đúng bằng 25 để thử ranh giới.', '24 và 25 nằm hai phía trực tiếp của cận.', [['24', 'Ca sát cận bị loại.'], ['25', 'Ca bằng cận được nhận.'], ['70', 'Có thể là ca điển hình nhưng không sát cận.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-range', 'Vòng lặp `for (i in 1 until 4)` chạy bao nhiêu lần?', 'Các i là 1, 2, 3.', [['3', '4 bị loại.'], ['4', 'Nhầm với 1..4.']], [0], 'single', undefined, true),
    truth('retry-short', 'Trong biểu thức `false && expensive()`, Kotlin gọi hàm `expensive()`.', false, 'Vế trái đã là `false`, nên toán tử `&&` bỏ qua vế phải.', 'Hàm `expensive()` không được gọi vì vế phải không thể làm kết quả trở thành `true`.'),
    fill('retry-skip', 'Điền từ khóa bỏ phần còn lại của lượt hiện tại nhưng vẫn tiếp tục vòng lặp.', 'continue', 'continue tiến sang lượt tiếp theo.'),
    choice('retry-output', 'Đoạn sau in gì?', 'Nhánh đầu khớp là > 5.', [['A', '8 lớn hơn 5.'], ['B', 'Nhánh thứ hai cũng đúng nhưng đứng sau.']], [0], 'output', 'val n = 8\nprintln(when {\n    n > 5 -> "A"\n    n > 7 -> "B"\n    else -> "C"\n})'),
    choice('retry-empty', 'Nếu cần tính tổng các số trong một danh sách rỗng, kết quả nên là bao nhiêu?', 'Tổng của danh sách rỗng là 0. Không có phần tử nào để cộng vào.', [['0', '0 là phần tử trung hòa của phép cộng.'], ['1', '1 phù hợp làm khởi tạo cho tích, không phải tổng.']], [0]),
  ],
  cards: [['ranges', 'Cận trên của until có được lấy không?', 'Không. 0 until size vừa với các index từ 0 tới size - 1.'], ['branch-order', 'Khi điều kiện chồng lấn, quyết định thứ tự thế nào?', 'Đặt ca đặc hiệu trước hoặc biến các khoảng thành không chồng lấn; kiểm thử đúng cận.']],
})
