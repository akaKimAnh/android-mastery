import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const types = kotlinLesson({
  id: 'kotlin-types', topic: 'types', title: 'Kiểu dữ liệu, val, var và khi nào dữ liệu thay đổi được',
  level: 0, module: 'Nền tảng Kotlin', prerequisites: ['kotlin-control-flow'], minutes: 40,
  overview: 'Chọn kiểu theo các giá trị dữ liệu có thể nhận. Phân biệt việc gán lại biến với việc sửa đối tượng mà biến đang trỏ tới.',
  objectives: ['Đọc kiểu tĩnh và phép suy luận.', 'Tránh tràn số và chia nguyên ngoài ý muốn.', 'Giải thích val, var và mutable object bằng ví dụ.'],
  definitions: [
    ['Kiểu tĩnh', 'Kiểu mà trình biên dịch suy ra từ khai báo và các nhánh. Kiểu này quyết định phép toán và thành viên nào dùng được.'],
    ['Type inference', 'Compiler suy kiểu từ initializer và ngữ cảnh thay vì yêu cầu annotation ở mọi biến.'],
    ['Mutability', 'Khả năng thay đổi trạng thái. var cho phép gán lại binding; val không cho gán lại binding sau khi khởi tạo.'],
  ],
  mechanism: [
    'Kotlin dùng kiểu như Int, Long, Double, Boolean, Char và String để mô tả dữ liệu. val total = 2 suy Int; val total: Long = 2 dùng ngữ cảnh cho literal. Sau khi một biến đã có kiểu Int, cần toLong khi truyền đến API nhận Long.',
    'Phép toán diễn ra theo kiểu toán hạng. (a * b).toLong() không cứu overflow đã xảy ra trong phép nhân Int. Đưa một toán hạng sang Long trước khi nhân. Long cũng có cận; validate giới hạn thực tế hoặc dùng BigInteger trên JVM khi cần vượt cận.',
    'Chia hai Int bỏ phần thập phân theo hướng 0. Chuyển trước phép chia nếu cần tỉ lệ. Biểu diễn tiền bằng số nguyên đơn vị nhỏ nhất hoặc decimal có rounding được nêu rõ; binary floating point không biểu diễn chính xác mọi số thập phân.',
    'val names = mutableListOf(...) vẫn cho phép names.add. Tham chiếu ổn định và container mutable cùng tồn tại. Khai báo List ở biên thu hẹp quyền gọi thao tác, còn snapshot/bất biến cần kiểm tra backing item.',
  ],
  examples: [
    ['Mở rộng trước khi nhân', 'Một báo cáo tính 1,500,000 tế bào trên 2,000 khay.',
      `fun main() {
    val perTray = 1_500_000
    val trays = 2_000
    val wrapped = perTray * trays
    println(wrapped.toLong())
    println(perTray.toLong() * trays)
}`, '-1294967296\n3000000000', 'Tích 3,000,000,000 vượt Int trên JVM. toLong sau phép nhân chỉ mở rộng giá trị đã overflow.'],
    ['Tính tỉ lệ và quan sát val', 'Đếm lượt hoàn thành qua list giữ bằng val.',
      `fun main() {
    val completed = mutableListOf("A")
    completed.add("B")
    val total = 4
    println(completed.size / total)
    println(completed.size.toDouble() / total)
}`, '0\n0.5', 'add sửa object chứ không gán biến completed. Phép chia Int và Double có mục đích khác nhau.'],
  ],
  applications: [
    ['Trạng thái cập nhật qua giá trị mới', 'Dùng val cho state cục bộ và model có thuộc tính phù hợp contract.', 'Immutable update tăng số giá trị mới, nhưng giảm thay đổi ẩn qua alias.'],
    ['Tính tiền và phần trăm', 'Dùng Long theo đơn vị nhỏ nhất hoặc kiểu decimal khi rounding cần rõ.', 'Long có tràn số và cần quy ước scale. Decimal tốn hơn nhưng không có sai số binary như Double.'],
  ],
  mistakes: [
    ['Tỉ lệ âm hoặc nhỏ lạ sau nhân.', 'Phép nhân Int đã tràn.', 'Mở rộng trước phép tính và kiểm cận đầu vào.'],
    ['val tạo cảm giác collection không đổi.', 'val khóa tham chiếu, đối tượng vẫn mutable.', 'Thu hẹp API ghi và tách dữ liệu nếu bên gọi cần snapshot.'],
  ],
  practices: ['Chọn val mặc định; dùng var khi thực sự cần gán lại.', 'Đặt tên theo đơn vị như amountCents hoặc timeoutMillis.', 'Test cận overflow và mẫu số 0 trong xử lý nghiệp vụ.'],
  summary: ['Chuyển kiểu trước toán tử nếu cần miền tính khác.', 'val, read-only interface và immutability là ba contract khác nhau.'],
  glossary: [['Overflow', 'Kết quả vượt miền biểu diễn kiểu số nguyên.'], ['Binding', 'Liên kết tên biến với giá trị hiện tại.']],
  references: [['Kotlin Numbers', 'https://kotlinlang.org/docs/numbers.html'], ['Kotlin Types overview', 'https://kotlinlang.org/docs/types-overview.html'], ['Kotlin Basic syntax', 'https://kotlinlang.org/docs/basic-syntax.html']],
  exercises: [
    ['Ước lượng dung lượng', 'Viết storageBytes nhân hai Int dương hoặc bằng 0 và trả kết quả Long.',
      'fun main() {\n    println(storageBytes(2_000_000, 2_000))\n    println(storageBytes(0, 300))\n}', '4000000000\n0',
      'fun storageBytes(count: Int, bytesEach: Int): Long {\n    require(count >= 0 && bytesEach >= 0)\n    return count.toLong() * bytesEach\n}',
      'Tích hai Int không âm vừa Long. Mở rộng trước phép nhân và kiểm miền không âm.', ['Đúng cả ca vượt Int.', 'Không chấp nhận số lượng âm.', 'Kết quả có kiểu Long.']],
    ['Tỉ lệ tham dự', 'Viết ratio nhận số người đến và số đăng ký, trả Double. Khi cả hai là 0, tỉ lệ quy ước 0.0. Từ chối số người đến ngoài miền.',
      'fun main() {\n    println(ratio(2, 5))\n    println(ratio(0, 0))\n}', '0.4\n0.0',
      'fun ratio(present: Int, total: Int): Double {\n    require(total >= 0 && present in 0..total)\n    if (total == 0) return 0.0\n    return present.toDouble() / total\n}',
      'Xử lý total = 0 trước phép chia theo cam kết của API. Kết quả Double để không mất phần lẻ.', ['Không chia 0.', 'Tỉ lệ 2/5 bằng 0.4.', 'Kiểm present vượt total.']],
  ],
  interviews: [
    ['val khác đối tượng bất biến thế nào?', 'val khóa binding. Object còn có quyền sửa nếu API hoặc alias cho phép.'],
    ['Tại sao toLong sau phép nhân không đủ?', 'Toán tử chọn kiểu từ toán hạng. Kết quả Int đã vượt cận trước lúc chuyển.'],
    ['Khi nào dùng annotation kiểu dù compiler suy được?', 'Ở API công khai hoặc nơi muốn bảo toàn kiểu, kể cả initializer sau này đổi. Có thể bỏ ở local rõ ràng.'],
  ],
  quiz: [
    choice('widen', 'Hai biến `a` và `b` có kiểu `Int`. Biểu thức nào thực hiện phép nhân ở kiểu `Long` ngay từ đầu?', 'Thay kiểu ít nhất một toán hạng trước khi nhân.', [['a.toLong() * b', 'Chọn phép nhân Long.'], ['(a * b).toLong()', 'Phép nhân vẫn là Int.']], [0], 'single', undefined, true),
    truth('val-list', 'Khai báo `val items = mutableListOf(1)` khiến bạn không thể gọi `items.add(2)`.', false, '`val` ngăn gán lại biến `items`. Bản thân danh sách vẫn cho phép thêm phần tử.', '`add(2)` thay đổi nội dung danh sách; thao tác này không gán lại biến `items`.'),
    fill('convert', 'Hàm Kotlin nào chuyển `Int` thành `Double`? Chỉ nhập tên hàm.', ['toDouble', 'toDouble()'], 'Gọi `toDouble()` trước phép chia nếu bạn muốn giữ phần thập phân.'),
    choice('integer', 'Chương trình in gì?', 'Chia nguyên cắt phần lẻ.', [['1', 'Kết quả Int.'], ['1.5', 'Cần một toán hạng thực.']], [0], 'output', 'println(3 / 2)'),
    choice('boundary', 'Khi tính tỉ lệ bằng phép chia, bạn nên kiểm tra những trường hợp nào để phát hiện lỗi mẫu số bằng 0 hoặc mất phần lẻ?', 'Mẫu số 0 và phép chia có phần lẻ đều liên quan.', [['Tử số 0, mẫu số 0', 'Kiểm quy tắc khi không có dữ liệu.'], ['Tử số 1, mẫu số 3', 'Lộ lỗi chia nguyên.'], ['Chỉ cần kiểm tra 100 chia 100', 'Ca bằng nhau không bắt được mất phần lẻ.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-val', 'Dùng từ khóa nào để biến chỉ nhận giá trị một lần?', 'Khai báo binding read-only bằng val.', [['val', 'Compiler chặn phép gán lại.'], ['var', 'Cho phép gán lại.']], [0], 'single', undefined, true),
    truth('retry-convert', 'Kotlin tự chuyển `Int` thành `Long` khi chạy `val n: Int = 4; val x: Long = n`.', false, 'Phép gán không tự chuyển kiểu cho biến `n`. Hãy viết `val x: Long = n.toLong()`.', 'Literal `4` có thể được hiểu là `Long` theo ngữ cảnh. Biến `n` đã có kiểu `Int`.'),
    fill('retry-long', 'Hàm Kotlin nào chuyển một số nguyên sang `Long`? Chỉ nhập tên hàm.', ['toLong', 'toLong()'], 'Nếu cần phép tính 64 bit, gọi `toLong()` trước khi tính.'),
    choice('retry-minus', 'Dòng sau in gì?', 'Chia nguyên cắt về 0.', [['-1', 'Không làm tròn xuống -2.'], ['-2', 'Đây là floor, khác chia nguyên của Kotlin.']], [0], 'output', 'println(-3 / 2)'),
    choice('retry-money', 'Máy chủ lưu tiền bằng số nguyên theo đơn vị xu. Số tiền có thể vượt giới hạn của `Int` nhưng vẫn nằm trong giới hạn 64 bit. Kiểu nào phù hợp hơn?', 'Cents có thể lưu bằng số nguyên có giới hạn được kiểm.', [['Long', 'Giữ số xu nguyên và tránh tác động binary floating point.'], ['Float', 'Nhiều giá trị tiền không biểu diễn chính xác.']], [0]),
  ],
  cards: [['conversion', 'Phiên bản nào tránh overflow Int: (a*b).toLong hay a.toLong()*b?', 'a.toLong()*b mở rộng trước phép nhân.'], ['read-only', 'val bảo đảm điều gì?', 'Tên biến không được gán lại; nó không bảo đảm đối tượng bất biến.']],
})
