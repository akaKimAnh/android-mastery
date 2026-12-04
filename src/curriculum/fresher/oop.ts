import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const oop = kotlinLesson({
  id: 'kotlin-oop', topic: 'oop', title: 'Encapsulation, abstraction và polymorphism',
  level: 1, module: 'Kotlin Core', prerequisites: ['kotlin-references'], minutes: 55,
  overview: 'Bảo vệ các điều kiện mà đối tượng phải luôn duy trì. Chọn ghép đối tượng (composition) hoặc kế thừa (inheritance) theo hành vi cần chia sẻ.',
  objectives: ['Thiết kế một class giữ invariant qua mọi public method.', 'Theo dõi dynamic dispatch qua kiểu abstract.', 'Chọn composition hoặc inheritance và phát hiện contract bị phá.'],
  definitions: [
    ['Encapsulation', 'Bao trạng thái và thao tác cập nhật trong một biên. Client sử dụng API công khai, lớp giữ khả năng bảo vệ invariant.'],
    ['Invariant', 'Điều luôn đúng sau khi tạo đối tượng và sau mỗi thao tác công khai thành công.'],
    ['Abstraction và polymorphism', 'Abstraction nêu những gì client cần mà giấu chi tiết bên dưới. Polymorphism cho phép cùng contract chạy các implementation tương ứng với object thực tế.'],
  ],
  mechanism: [
    'Bắt đầu từ điều phải đúng, ví dụ tồn kho không âm. Đưa giá trị ban đầu qua require. Sau đó tìm mọi đường thay đổi. private setter chỉ hữu ích khi các public method còn lại kiểm tra đủ trước khi ghi và dữ liệu trả ra không lộ alias sửa được.',
    'Kiểu tham chiếu quyết định thành viên nào gọi được ở compile time. Với open/override, object runtime quyết định implementation. Kotlin class và member mặc định final; mở đúng điểm mở rộng giúp giữ invariant còn lại.',
    'Trong quá trình constructor lớp cha chạy, lớp con có thể chưa khởi tạo xong. Gọi open member từ init hoặc initializer có thể đi vào override đang đọc state chưa sẵn sàng. Giữ đoạn khởi tạo chỉ dùng dữ liệu đã có.',
    'Inheritance gắn subclass vào contract của base. Nếu subclass phải cấm hành vi mà caller được phép dựa vào ở base, abstraction cần tách lại. Composition giao việc cho collaborator khi chỉ muốn tái sử dụng hoặc thay policy.',
  ],
  examples: [
    ['Tồn kho có ranh giới quyền sửa dữ liệu hẹp', 'giao diện đọc quantity nhưng chỉ reserve được quyền trừ.',
      `class Stock(initial: Int) {
    init { require(initial >= 0) }

    var quantity: Int = initial
        private set

    fun reserve(count: Int): Boolean {
        require(count > 0)
        if (count > quantity) return false
        quantity -= count
        return true
    }
}

fun main() {
    val stock = Stock(4)
    println(stock.reserve(6))
    println(stock.reserve(3))
    println(stock.quantity)
}`, 'false\ntrue\n1', 'Từ chối đặt quá stock trước khi ghi. Private setter ngăn UI bỏ qua contract. Ví dụ single-thread; đa luồng cần đồng bộ read-check-write.'],
    ['Gọi qua kiểu abstraction', 'Consumer hiển thị chi phí với cùng contract Fee.',
      `interface Fee {
    fun cents(units: Int): Int
}

class Fixed : Fee {
    override fun cents(units: Int) = 300
}

class PerUnit : Fee {
    override fun cents(units: Int) = units * 120
}

fun main() {
    val policies: List<Fee> = listOf(Fixed(), PerUnit())
    println(policies.map { it.cents(4) })
}`, '[300, 480]', 'map gọi cùng signature ở compile time và dispatch theo mỗi object. Hợp đồng ví dụ giới hạn units nhỏ và dương.'],
  ],
  applications: [
    ['Đổi cách tính phí theo tenant', 'Inject Fee hoặc truyền (Int) -> Int nếu chỉ có một thao tác.', 'Interface giúp đặt tên contract và có thể thêm hành vi với kế hoạch tương thích. Hàm gọn khi chỉ cần policy đơn.'],
    ['Dùng cùng skeleton xử lý đã ổn định', 'Dùng abstract base khi các implementation thực sự tuân theo cam kết của API chung và phải chia sẻ cơ chế khởi tạo.', 'Lớp con phụ thuộc vào cách lớp cha hoạt động. Ghép hai đối tượng giúp mỗi phần dễ thay đổi hơn khi chúng có trách nhiệm độc lập.'],
  ],
  mistakes: [
    ['Class báo invariant nhưng exposes MutableList nội bộ.', 'Caller ghi qua alias.', 'Trả snapshot hoặc API truy vấn; tách cả phần tử nếu chúng mutable.'],
    ['Override chạy trước khi lớp con sẵn sàng.', 'Lớp cha gọi virtual method trong init.', 'Trì hoãn hook đến sau khởi tạo hoặc dùng hàm final với dữ liệu constructor.'],
    ['Subclass chỉ tái sử dụng code và đổi ý nghĩa kết quả.', 'Client dựa vào contract chung mà override phá.', 'Tách abstraction hoặc delegate qua composition.'],
  ],
  practices: ['Viết bài kiểm thử invariant trước và sau thao tác bị từ chối.', 'Ưu tiên kiểu phụ thuộc hẹp tại consumer.', 'Mở class/member khi cần extension point có quy ước rõ ràng.'],
  summary: ['Encapsulation bảo vệ invariant bằng kiểm soát mọi đường ghi.', 'Dispatch chọn implementation nhưng không thay contract.', 'Composition phù hợp khi thay collaborator mà không cần quan hệ subtype.'],
  glossary: [['Dynamic dispatch', 'Chọn implementation của member overridable dựa trên object lúc chạy.'], ['Substitutability', 'Subtype có thể dùng ở vị trí base mà không phá các giả định đã ghi trong contract.']],
  references: [['Kotlin Inheritance', 'https://kotlinlang.org/docs/inheritance.html'], ['Kotlin Interfaces', 'https://kotlinlang.org/docs/interfaces.html'], ['Kotlin Visibility modifiers', 'https://kotlinlang.org/docs/visibility-modifiers.html']],
  exercises: [
    ['Bộ đếm điểm có giới hạn', 'Định nghĩa Score theo constructor ban đầu không âm. spend trả false nếu vượt points, từ chối n <= 0, bên ngoài chỉ đọc points.',
      'fun main() {\n    val score = Score(10)\n    println(score.spend(11))\n    println(score.spend(3))\n    println(score.points)\n}', 'false\ntrue\n7',
      'class Score(initial: Int) {\n    init { require(initial >= 0) }\n    var points = initial\n        private set\n    fun spend(n: Int): Boolean {\n        require(n > 0)\n        if (n > points) return false\n        points -= n\n        return true\n    }\n}',
      'Đầu vào không hợp lệ là lỗi contract, thiếu điểm là một kết quả dự kiến. Kiểm tra trước khi cập nhật.', ['Giữ points không âm.', 'Không sửa points ở ca thất bại.', 'Private setter.']],
    ['Trình định dạng nhãn', 'Định nghĩa Formatter và hai policy Normal, Bracket để caller chỉ gọi format qua interface.',
      'fun display(formatter: Formatter, text: String) = formatter.format(text)\n\nfun main() {\n    println(display(Normal(), "B7"))\n    println(display(Bracket(), "B7"))\n}', 'B7\n[B7]',
      'interface Formatter { fun format(text: String): String }\nclass Normal : Formatter { override fun format(text: String) = text }\nclass Bracket : Formatter { override fun format(text: String) = "[" + text + "]" }',
      'display phụ thuộc contract Formatter. Policy mới có thể thêm mà không đổi display.', ['Không dùng when theo kiểu con.', 'Cả hai policy bảo toàn nội dung input bên trong format.']],
  ],
  interviews: [
    ['Private setter có đủ để làm model bất biến?', 'Nó giới hạn phép gán thuộc tính từ bên ngoài. Class vẫn có thể ghi nội bộ và alias của dữ liệu lồng vẫn có thể sửa.'],
    ['Tại sao tránh gọi open trong constructor?', 'Dispatcher có thể gọi override lớp con trước khi thuộc tính lớp con được khởi tạo.'],
    ['Hai lớp có cùng helper thì nên kế thừa không?', 'Xem chúng có cùng contract và substitutability không. Nếu chỉ dùng chung cơ chế, tách helper hoặc collaborator composition.'],
  ],
  quiz: [
    choice('invariant', 'Thiết kế nào giúp duy trì điều kiện `stock >= 0` sau mọi lần cập nhật tồn kho?', 'Mọi public đường ghi cần kiểm tra trước khi ghi.', [['Private setter và reserve có kiểm tra', 'Client không bỏ qua kiểm tra.'], ['Public var với comment nhắc caller', 'Bên gọi có thể gán số âm.']], [0], 'single', undefined, true),
    truth('final', 'Lớp Kotlin thông thường có thể được kế thừa mà không cần khai báo thêm.', false, 'Class mặc định final.', 'Cần open hoặc kiểu vốn được thiết kế để kế thừa.'),
    fill('keyword', 'Từ khóa nào dùng để định nghĩa lại một thành viên có thể ghi đè của lớp cha?', 'override', 'override nêu rõ member đang thực hiện/ghi đè contract từ supertype.'),
    choice('dispatch', 'Đoạn sau in gì?', 'Runtime gọi implementation của B.', [['B', 'Object thực là B.'], ['A', 'Kiểu biến A không chặn dynamic dispatch.']], [0], 'output', 'open class A { open fun label() = "A" }\nclass B : A() { override fun label() = "B" }\nval item: A = B()\nprintln(item.label())'),
    choice('composition', 'Truyền đối tượng đảm nhiệm một phần công việc từ bên ngoài vào lớp sử dụng mang lại những lợi ích nào?', 'Consumer phụ thuộc contract hợp tác.', [['Đổi policy mà không tạo subclass của bên sử dụng', 'Thay collaborator.'], ['Có thể đưa fake để test', 'Fake thực hiện cùng interface.'], ['Tự động bảo đảm thread safety', 'Contract cần xử lý riêng concurrency.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-owner', 'Bạn muốn bên gọi xem lịch sử nhưng không thể thêm vào danh sách nội bộ. Nên trả về gì nếu phần tử đều bất biến?', 'Snapshot tách container nếu không muốn lộ alias.', [['Trả toList khi phần tử bất biến', 'Sao chép container và giữ phần tử bất biến.'], ['Công khai MutableList từ getter', 'Getter trả trực tiếp quyền ghi.']], [0], 'single', undefined, true),
    truth('retry-init', 'Nếu lớp cha gọi một hàm `open` trong `init`, phần triển khai do lớp con ghi đè vẫn có thể chạy.', true, 'Virtual dispatch vẫn xảy ra lúc khởi tạo.', 'Trạng thái lớp con có thể chưa sẵn sàng.'),
    fill('retry-visible', 'Từ khóa Kotlin nào cho phép lớp khai báo và các lớp con truy cập thành viên?', 'protected', 'protected mở cho subclass, đồng thời giới hạn caller khác.'),
    choice('retry-dispatch', 'Dòng cuối in gì?', 'interface tham chiếu object có quy ước rõ ràng thực thi bởi H.', [['12', 'H.apply nhân đôi 6.'], ['6', 'Chữ ký interface không chỉ định giữ nguyên.']], [0], 'output', 'interface Rule { fun apply(x: Int): Int }\nclass H : Rule { override fun apply(x: Int) = x * 2 }\nval r: Rule = H()\nprintln(r.apply(6))'),
    choice('retry-contract', 'Lớp con từ chối một đầu vào mà lớp cha cam kết chấp nhận. Nên thiết kế lại thế nào để bên gọi dựa được vào cam kết của kiểu?', 'Sửa abstraction để contract trung thực.', [['Tách interface cho loại input phù hợp', 'Giữ kỳ vọng của bên gọi.'], ['Ép caller luôn kiểm tra subtype', 'Caller mất khả năng dùng abstraction ổn định.']], [0]),
  ],
  cards: [['invariant', 'Invariant được bảo vệ ở đâu?', 'Validate constructor và mọi public đường ghi; kiểm tra alias đi qua API.'], ['dispatch', 'Kiểu tĩnh và kiểu runtime làm gì khi gọi member override?', 'Kiểu tĩnh cho biết member gọi được; object runtime chọn implementation.']],
})
