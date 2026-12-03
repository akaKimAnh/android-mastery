import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const functions = kotlinLesson({
  id: 'kotlin-functions', topic: 'functions', title: 'Function, tham số và contract',
  level: 0, module: 'Nền tảng Kotlin', prerequisites: ['kotlin-types'], minutes: 45,
  overview: 'Tách tính toán khỏi side effect và thiết kế chữ ký mà caller có thể hiểu, dùng và kiểm thử.',
  objectives: ['Phân biệt tham số và đối số.', 'Dùng default, named argument và vararg đúng contract.', 'Chọn cách trả kết quả và xử lý đầu vào lỗi.'],
  definitions: [
    ['Parameter', 'Tên và kiểu ở khai báo hàm. Argument là giá trị caller truyền tại điểm gọi.'],
    ['Contract', 'Điều kiện chấp nhận, kiểu/kết quả, invariant và hành vi lỗi mà caller được phép dựa vào.'],
    ['Side effect', 'Thay đổi quan sát được ngoài kết quả hàm, như ghi dữ liệu, cập nhật biến ngoài hoặc in log.'],
  ],
  mechanism: [
    'Ở điểm gọi, các đối số được đánh giá rồi truyền vào hàm. vararg cho phép số lượng đối số linh hoạt; gọi với một array dùng spread *. Hãy dùng List parameter nếu dữ liệu vốn là một batch cần kiểm soát, thay vì ép caller chuyển qua array.',
    'Default value dùng khi caller bỏ một tham số. Named arguments hữu ích với nhiều tham số cùng kiểu, nhất là Boolean hoặc số có đơn vị khác nhau. Đổi tên parameter public có thể phá code Kotlin dùng named argument dù tên hàm và kiểu giữ nguyên.',
    'Expression body dấu = suy kiểu từ biểu thức; block body dùng return để trả giá trị và cần khai báo kiểu nếu trả non-Unit. Dùng Unit cho thao tác hiệu ứng. Tách hàm tính thuần để test nhiều ca rồi gọi hiệu ứng sau.',
    'require bảo vệ điều kiện đầu vào; check bảo vệ trạng thái nội tại. Với lỗi dữ liệu dự kiến trong UI, trả kết quả biểu diễn lỗi thay vì ném exception làm đường đi mặc định. Viết ca test phân biệt hai loại thất bại.',
  ],
  examples: [
    ['Mặc định và named argument', 'Cấu hình báo giá có đơn vị rõ ràng.',
      `fun quote(subtotalCents: Long, shippingCents: Long = 0L, discountCents: Long = 0L): Long {
    require(subtotalCents in 0L..1_000_000_000L)
    require(discountCents in 0L..subtotalCents && shippingCents in 0L..1_000_000_000L)
    return subtotalCents - discountCents + shippingCents
}

fun main() {
    println(quote(1_500))
    println(quote(1_500, discountCents = 200, shippingCents = 350))
}`, '1500\n1650', 'Default làm ca phổ biến gọn. Named argument phân biệt phí và giảm giá, cận công bố tránh overflow ở miền ví dụ.'],
    ['Hàm vararg gọi từ array', 'Gom nhiều chặng quãng đường đơn vị mét.',
      `fun meters(vararg legs: Int): Long {
    require(legs.all { it >= 0 })
    return legs.sumOf { it.toLong() }
}

fun main() {
    val route = intArrayOf(120, 40)
    println(meters(15, 20))
    println(meters(*route))
    println(meters())
}`, '35\n160\n0', 'Spread đưa các phần tử của route vào vararg. Không có chặng thì tổng bằng 0.'],
  ],
  applications: [
    ['Tính giá trị phục vụ hiển thị và lưu trữ', 'Tách hàm tính thuần rồi để tầng caller quyết định side effect.', 'Thêm một biên lời gọi nhưng dễ test và đổi nơi lưu.'],
    ['Cấu hình API có nhiều cờ', 'Dùng named argument hoặc nhóm vào kiểu config nếu số chiều tăng.', 'Config trung gian tốn một type, đổi lại validation và defaults có một nơi.'],
  ],
  mistakes: [
    ['Đảo tham số cùng kiểu mà compiler không báo.', 'Chữ ký positional không mã hóa ý nghĩa tác vụ.', 'Đặt tên rõ đơn vị, gọi named hoặc tạo kiểu domain.'],
    ['Hàm query bất ngờ cập nhật trạng thái.', 'Caller dựa vào tên và không mong side effect.', 'Tách command/query hoặc mô tả contract hiệu ứng trong tên/tham số.'],
  ],
  practices: ['Khai báo kiểu trả về ở API công khai.', 'Test behavior khi bỏ đối số và khi chỉ định đối số rõ tên.', 'Giữ giá trị mặc định ổn định hoặc xem thay mặc định là thay đổi hành vi.'],
  summary: ['Default và named argument cải thiện khả năng dùng khi contract rõ.', 'Kết quả hàm, lỗi input và side effect cần được mô tả tách bạch.'],
  glossary: [['Vararg', 'Tham số nhận số lượng đối số biến thiên.'], ['Spread', 'Toán tử * chuyển phần tử array thành đối số vararg tại điểm gọi.']],
  references: [['Kotlin Functions', 'https://kotlinlang.org/docs/functions.html'], ['Kotlin Coding conventions', 'https://kotlinlang.org/docs/coding-conventions.html']],
  exercises: [
    ['Phí vào cửa', 'Viết admission trả tổng cents. Mặc định phí mỗi lượt 900. Input visits từ 0..100 và perVisitCents từ 0..100_000.',
      'fun main() {\n    println(admission(3))\n    println(admission(2, perVisitCents = 500))\n}', '2700\n1000',
      'fun admission(visits: Int, perVisitCents: Int = 900): Int {\n    require(visits in 0..100 && perVisitCents in 0..100_000)\n    return visits * perVisitCents\n}',
      'Hai giá trị cùng Int được phân biệt bằng named argument. Bound bảo đảm tích vừa Int.', ['Mặc định đúng 900.', 'Từ chối ngoài miền.', 'Không ghi log hay sửa biến ngoài.']],
    ['Chọn nhãn đầu tiên có nội dung', 'Viết label nhận vararg, trả nhãn trim đầu tiên còn nội dung; không có thì trả "Unknown".',
      'fun main() {\n    val names = arrayOf(" ", " Lab ", "Else")\n    println(label(*names))\n    println(label())\n}', 'Lab\nUnknown',
      'fun label(vararg candidates: String): String {\n    for (candidate in candidates) {\n        val clean = candidate.trim()\n        if (clean.isNotEmpty()) return clean\n    }\n    return "Unknown"\n}',
      'Chọn ca đầu tiên theo thứ tự đã truyền. Không cần map toàn bộ vì có thể dừng sớm.', ['Array dùng được qua spread.', 'Đúng input rỗng.', 'Chọn phần tử hợp lệ đầu tiên.']],
  ],
  interviews: [
    ['Parameter khác argument thế nào?', 'Parameter ở khai báo hàm, argument là giá trị cụ thể truyền ở call site.'],
    ['Đổi tên tham số public có ảnh hưởng gì?', 'Người dùng named argument có thể không còn compile. Cần coi tên public parameter là một phần source contract.'],
    ['require khác check thế nào?', 'require kiểm điều kiện caller truyền vào. check phản ánh trạng thái không phù hợp bên trong. Lỗi nghiệp vụ thường nên biểu diễn trong kiểu kết quả.'],
  ],
  quiz: [
    choice('default', 'fun price(base: Int, fee: Int = 3) = base + fee. price(8) trả gì?', 'fee bị bỏ nên lấy 3.', [['11', 'Cộng default.'], ['8', 'Không đặt fee thành 0.']], [0], 'single', undefined, true),
    truth('name', 'Đổi tên tham số có thể làm hỏng call site dùng named argument.', true, 'Named argument được kiểm theo tên khai báo.', 'Giữ kiểu không bảo toàn source compatibility cho named argument.'),
    fill('spread', 'Điền toán tử trước array khi truyền array đó vào vararg.', '*', 'Spread truyền từng phần tử theo vararg.'),
    choice('order', 'Đoạn sau in gì?', 'Named arguments nối giá trị đúng với từng tham số.', [['2', '10 - 8.'], ['-2', 'Thứ tự viết tên không đảo vai trò tham số.']], [0], 'output', 'fun gap(a: Int, b: Int) = a - b\nprintln(gap(b = 8, a = 10))'),
    choice('pure', 'Chọn dấu hiệu của hàm tính thuần.', 'Tính thuần hữu ích để lập ca test xác định.', [['Cùng input cho cùng kết quả', 'Một phần của contract.'], ['Không thay đổi biến hoặc I/O bên ngoài', 'Không có side effect quan sát được.'], ['Bắt buộc dùng expression body', 'Cú pháp không quyết định purity.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-default', 'func tính total có hai tham số phí và giảm cùng kiểu. Chọn điểm gọi dễ audit.', 'Named argument giúp thấy ý nghĩa thứ tự.', [['total(subtotal, fee = 200, discount = 50)', 'Phân biệt hai giá trị.'], ['total(subtotal, 200, 50)', 'Caller phải tra thứ tự.']], [0], 'single', undefined, true),
    truth('retry-vararg', 'Hàm chỉ có một tham số vararg có thể gọi với 0 đối số.', true, 'Vararg chấp nhận 0 phần tử.', 'Không yêu cầu tối thiểu một phần tử trừ logic validate.'),
    fill('retry-unit', 'Điền tên kiểu Kotlin dùng khi hàm chỉ thực hiện thao tác và không trả kết quả có ý nghĩa.', 'Unit', 'Unit là một kiểu giá trị với một giá trị Unit.'),
    choice('retry-output', 'Dòng sau in gì?', 'Biểu thức dùng tham số b mặc định.', [['20', '5 nhân 4.'], ['5', 'b không bằng 1.']], [0], 'output', 'fun product(a: Int, b: Int = 4) = a * b\nprintln(product(5))'),
    choice('retry-contract', 'Dữ liệu form nhập tuổi có thể sai. API parse nên báo lỗi dự kiến thế nào?', 'Kiểu kết quả giúp caller hiển thị lỗi.', [['Trả null hoặc kết quả invalid có kiểu', 'UI có đường xử lý rõ.'], ['Dùng !! rồi bỏ qua NullPointerException', 'Lỗi runtime mơ hồ và mất lý do.']], [0]),
  ],
  cards: [['named', 'Đổi tên public parameter có thể phá code nào?', 'Kotlin code dùng named arguments.'], ['vararg', 'Truyền array vào vararg thế nào?', 'Dùng toán tử spread *, chọn array đúng kiểu phần tử.']],
})
