import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const types = kotlinLesson({
  id: 'kotlin-types', topic: 'types', title: 'Kiểu, val/var và tính khả biến',
  level: 0, module: 'Nền tảng Kotlin', prerequisites: ['kotlin-control-flow'], minutes: 40,
  overview: 'Chọn kiểu theo miền giá trị và tách quyền gán lại biến khỏi quyền cập nhật object.',
  objectives: ['Đọc kiểu tĩnh và phép suy luận.', 'Tránh tràn số và chia nguyên ngoài ý muốn.', 'Giải thích val, var và mutable object bằng ví dụ.'],
  definitions: [
    ['Kiểu tĩnh', 'Kiểu compiler thấy từ khai báo và control flow. Nó quyết định toán tử và member được phép gọi.'],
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
    ['val tạo cảm giác collection không đổi.', 'val khóa tham chiếu, object vẫn mutable.', 'Thu hẹp API ghi và tách dữ liệu nếu caller cần snapshot.'],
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
      'Xử lý total = 0 trước phép chia theo contract. Kết quả Double để không mất phần lẻ.', ['Không chia 0.', 'Tỉ lệ 2/5 bằng 0.4.', 'Kiểm present vượt total.']],
  ],
  interviews: [
    ['val khác object bất biến thế nào?', 'val khóa binding. Object còn có quyền sửa nếu API hoặc alias cho phép.'],
    ['Tại sao toLong sau phép nhân không đủ?', 'Toán tử chọn kiểu từ toán hạng. Kết quả Int đã vượt cận trước lúc chuyển.'],
    ['Khi nào dùng annotation kiểu dù compiler suy được?', 'Ở API công khai hoặc nơi muốn bảo toàn kiểu, kể cả initializer sau này đổi. Có thể bỏ ở local rõ ràng.'],
  ],
  quiz: [
    choice('widen', 'Cách nhân a và b kiểu Int để có kết quả Long ngay trong phép tính?', 'Thay kiểu ít nhất một toán hạng trước khi nhân.', [['a.toLong() * b', 'Chọn phép nhân Long.'], ['(a * b).toLong()', 'Phép nhân vẫn là Int.']], [0], 'single', undefined, true),
    truth('val-list', 'val items = mutableListOf(1) ngăn items.add(2).', false, 'val không khóa nội dung list.', 'add không gán lại items.'),
    fill('convert', 'Điền tên hàm chuyển Int sang Double.', 'toDouble', 'Chuyển rõ kiểu trước phép chia để giữ phần lẻ.'),
    choice('integer', 'Chương trình in gì?', 'Chia nguyên cắt phần lẻ.', [['1', 'Kết quả Int.'], ['1.5', 'Cần một toán hạng thực.']], [0], 'output', 'println(3 / 2)'),
    choice('boundary', 'Chọn các ca đáng thử khi tính tỉ lệ.', 'Mẫu số 0 và phép chia có phần lẻ đều liên quan.', [['0/0', 'Kiểm quy tắc khi không có dữ liệu.'], ['1/3', 'Lộ lỗi chia nguyên.'], ['100/100 là ca duy nhất đủ', 'Ca bằng nhau không bắt được mất phần lẻ.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-val', 'Muốn biến không được gán lại sau initializer, chọn từ khóa nào?', 'Khai báo binding read-only bằng val.', [['val', 'Compiler chặn phép gán lại.'], ['var', 'Cho phép gán lại.']], [0], 'single', undefined, true),
    truth('retry-convert', 'val n: Int = 4; val x: Long = n luôn compile nhờ mở rộng tự động.', false, 'Phép gán từ biến Int đến Long cần chuyển kiểu.', 'Literal có quy tắc theo ngữ cảnh khác biến đã có kiểu.'),
    fill('retry-long', 'Điền tên hàm mở rộng số nguyên sang Long.', 'toLong', 'Dùng trước toán tử khi cần phép tính 64-bit.'),
    choice('retry-minus', 'Dòng sau in gì?', 'Chia nguyên cắt về 0.', [['-1', 'Không làm tròn xuống -2.'], ['-2', 'Đây là floor, khác chia nguyên của Kotlin.']], [0], 'output', 'println(-3 / 2)'),
    choice('retry-money', 'Lưu tiền trên máy chủ ở đơn vị xu có giới hạn rõ. Chọn kiểu thường hợp lý.', 'Cents có thể lưu bằng số nguyên có giới hạn được kiểm.', [['Long', 'Giữ số xu nguyên và tránh tác động binary floating point.'], ['Float', 'Nhiều giá trị tiền không biểu diễn chính xác.']], [0]),
  ],
  cards: [['conversion', 'Phiên bản nào tránh overflow Int: (a*b).toLong hay a.toLong()*b?', 'a.toLong()*b mở rộng trước phép nhân.'], ['read-only', 'val bảo đảm điều gì?', 'Tên biến không được gán lại; nó không bảo đảm object bất biến.']],
})
