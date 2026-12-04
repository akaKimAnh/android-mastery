import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const functions = kotlinLesson({
  id: 'kotlin-functions', topic: 'functions', title: 'Hàm Kotlin, tham số và giá trị trả về',
  level: 0, module: 'Nền tảng Kotlin', prerequisites: ['kotlin-types'], minutes: 45,
  overview: 'Tách phần tính toán khỏi thao tác như ghi tệp hoặc gọi mạng. Đặt tên tham số và kiểu trả về để người gọi hiểu nên truyền gì và sẽ nhận lại gì.',
  objectives: ['Phân biệt tham số và đối số.', 'Dùng default, named argument và vararg đúng cam kết.', 'Chọn cách trả kết quả và xử lý đầu vào lỗi.'],
  definitions: [
    ['Parameter', 'Tên và kiểu ở khai báo hàm. Argument là giá trị caller truyền tại điểm gọi.'],
    ['Contract', 'Điều kiện chấp nhận, kiểu/kết quả, invariant và hành vi lỗi mà caller được phép dựa vào.'],
    ['Side effect', 'Thay đổi quan sát được ngoài kết quả hàm, như ghi dữ liệu, cập nhật biến ngoài hoặc in log.'],
  ],
  mechanism: [
    'Ở điểm gọi, các đối số được đánh giá rồi truyền vào hàm. vararg cho phép số lượng đối số linh hoạt; gọi với một array dùng spread *. Hãy dùng List parameter nếu dữ liệu vốn là một batch cần kiểm soát, thay vì ép caller chuyển qua array.',
    'Default value dùng khi caller bỏ một tham số. Named arguments hữu ích với nhiều tham số cùng kiểu, nhất là Boolean hoặc số có đơn vị khác nhau. Đổi tên parameter public có thể phá code Kotlin dùng named argument dù tên hàm và kiểu giữ nguyên.',
    'Expression body dấu = suy kiểu từ biểu thức; block body dùng return để trả giá trị và cần khai báo kiểu nếu trả non-Unit. Dùng Unit cho thao tác hiệu ứng. Tách hàm tính thuần để kiểm thử nhiều ca rồi gọi hiệu ứng sau.',
    'require bảo vệ điều kiện đầu vào; check bảo vệ trạng thái nội tại. Với lỗi dữ liệu dự kiến trong UI, trả kết quả biểu diễn lỗi thay vì ném exception làm cách xử lý mặc định. Viết trường hợp kiểm thử phân biệt hai loại thất bại.',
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
    ['Tính giá trị phục vụ hiển thị và lưu trữ', 'Tách hàm tính thuần rồi để tầng caller quyết định side effect.', 'Thêm một biên lời gọi nhưng dễ kiểm thử và đổi nơi lưu.'],
    ['Cấu hình API có nhiều cờ', 'Dùng named argument hoặc nhóm vào kiểu config nếu số chiều tăng.', 'Bạn thêm một kiểu dữ liệu để có chỗ chung kiểm tra cấu hình và đặt giá trị mặc định.'],
  ],
  mistakes: [
    ['Đảo tham số cùng kiểu mà trình biên dịch không báo.', 'Chữ ký positional không mã hóa ý nghĩa tác vụ.', 'Đặt tên rõ đơn vị, gọi named hoặc tạo kiểu domain.'],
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
    ['Parameter khác argument thế nào?', 'Parameter ở khai báo hàm, argument là giá trị cụ thể truyền ở nơi gọi hàm.'],
    ['Đổi tên tham số public có ảnh hưởng gì?', 'Người dùng named argument có thể không còn compile. Cần coi tên public parameter là một phần source contract.'],
    ['require khác check thế nào?', 'require kiểm điều kiện caller truyền vào. check phản ánh trạng thái không phù hợp bên trong. Lỗi nghiệp vụ thường nên biểu diễn trong kiểu kết quả.'],
  ],
  quiz: [
    choice('default', 'Cho hàm `fun price(base: Int, fee: Int = 3) = base + fee`. `price(8)` trả về bao nhiêu?', 'fee bị bỏ nên lấy 3.', [['11', 'Cộng default.'], ['8', 'Không đặt fee thành 0.']], [0], 'single', undefined, true),
    truth('name', 'Đổi tên tham số trong khai báo hàm có thể khiến lời gọi dùng đối số có tên (named argument) không còn biên dịch được.', true, 'Kotlin đối chiếu tên tại chỗ gọi với tên trong khai báo hàm.', 'Việc giữ nguyên kiểu tham số không giúp lời gọi dùng tên cũ tiếp tục biên dịch.'),
    fill('spread', 'Khi truyền các phần tử của một mảng vào tham số `vararg`, cần đặt ký hiệu nào ngay trước tên mảng?', '*', 'Toán tử `*` trải các phần tử của mảng thành các đối số cho `vararg`.'),
    choice('order', 'Đoạn sau in gì?', 'Named arguments nối giá trị đúng với từng tham số.', [['2', '10 - 8.'], ['-2', 'Thứ tự viết tên không đảo vai trò tham số.']], [0], 'output', 'fun gap(a: Int, b: Int) = a - b\nprintln(gap(b = 8, a = 10))'),
    choice('pure', 'Một hàm thuần (pure function) có những đặc điểm nào?', 'Tính thuần hữu ích để lập trường hợp kiểm thử xác định.', [['Cùng đầu vào thì cho cùng kết quả', 'Một phần của contract.'], ['Không thay đổi trạng thái bên ngoài hoặc thực hiện I/O', 'Không có side effect quan sát được.'], ['Bắt buộc viết thân hàm dưới dạng biểu thức', 'Cú pháp không quyết định purity.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-default', 'Hàm `total` nhận số tiền gốc, phí và mức giảm. Các tham số có cùng kiểu. Cách gọi nào giúp người đọc phân biệt phí với mức giảm rõ hơn?', 'Named argument giúp thấy ý nghĩa thứ tự.', [['total(subtotal, fee = 200, discount = 50)', 'Phân biệt hai giá trị.'], ['total(subtotal, 200, 50)', 'Bên gọi phải tra thứ tự.']], [0], 'single', undefined, true),
    truth('retry-vararg', 'Có thể gọi một hàm chỉ có một tham số `vararg` mà không truyền đối số nào.', true, 'Vararg chấp nhận 0 phần tử.', 'Không yêu cầu tối thiểu một phần tử trừ logic validate.'),
    fill('retry-unit', 'Trong Kotlin, một hàm thực hiện thao tác nhưng không trả về kết quả có ý nghĩa thường có kiểu trả về nào?', 'Unit', 'Kiểu `Unit` chỉ có một giá trị, cũng viết là `Unit`.'),
    choice('retry-output', 'Dòng sau in gì?', 'Biểu thức dùng tham số b mặc định.', [['20', '5 nhân 4.'], ['5', 'b không bằng 1.']], [0], 'output', 'fun product(a: Int, b: Int = 4) = a * b\nprintln(product(5))'),
    choice('retry-contract', 'Người dùng có thể nhập tuổi sai định dạng. Hàm chuyển chuỗi thành số nên xử lý lỗi nhập liệu dự kiến như thế nào?', 'Kiểu kết quả giúp caller hiển thị lỗi.', [['Trả `null` hoặc dùng một kiểu kết quả biểu thị dữ liệu không hợp lệ', 'UI có đường xử lý rõ.'], ['Dùng `!!` rồi bỏ qua `NullPointerException`', 'Lỗi khi chạy mơ hồ và mất lý do.']], [0]),
  ],
  cards: [['named', 'Đổi tên public parameter có thể phá code nào?', 'Kotlin code dùng named arguments.'], ['vararg', 'Truyền array vào vararg thế nào?', 'Dùng toán tử spread *, chọn array đúng kiểu phần tử.']],
})
