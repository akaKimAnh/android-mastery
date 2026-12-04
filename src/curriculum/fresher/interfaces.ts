import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const interfaces = kotlinLesson({
  id: 'kotlin-interface-abstract', topic: 'interfaces', title: 'Interface, abstract class và default methods',
  level: 1, module: 'Kotlin Core', prerequisites: ['kotlin-oop', 'kotlin-constructors'], minutes: 45,
  overview: 'Dùng interface để mô tả những gì bên gọi có thể làm. Cân nhắc abstract class khi các lớp con thực sự cần dùng chung phần triển khai hoặc trạng thái.',
  objectives: ['Phân biệt default implementation và lưu backing state.', 'Xử lý xung đột default implementation.', 'Chọn interface, abstract class hoặc composition cho test và mở rộng.'],
  definitions: [
    ['Interface', 'Vai trò có phương thức, property contract và có thể có implementation mặc định. Interface không sở hữu backing field của instance.'],
    ['Abstract class', 'Class không khởi tạo trực tiếp, có constructor, state, concrete và abstract members. Lớp con chỉ có một class cha trực tiếp.'],
    ['Default implementation', 'Body hiện có trên interface; lớp triển khai có thể dùng hoặc override theo cam kết của API.'],
  ],
  mechanism: [
    'Interface thiết kế khả năng mà các class khác nhau có thể cùng cung cấp. Property abstract yêu cầu implementation cung cấp giá trị, property computed có getter có thể dùng các member khác. Interface không chứa vùng lưu backing property.',
    'Abstract class giữ một phần quy trình và state chung. Template method final có thể gọi hook abstract khi instance đã khởi tạo. Tránh gọi hook overridable trong init vì lớp con có thể chưa hoàn thành setup.',
    'Khi kế thừa nhiều default body cùng signature, lớp con override để xác định hành vi. Dùng super<Source>.name() để chọn rõ implementation. Nếu hai interface dùng cùng tên nhưng contract khác bản chất, kết hợp có thể sai ngay cả khi compiler chấp nhận body.',
    'Ở consumer, inject interface hẹp khi cần nhiều nguồn hoặc fake. Một class concrete đơn giản không cần interface riêng cho mọi nơi. Khi chỉ muốn dùng chung thuật toán, helper hoặc composition giữ các class độc lập hơn.',
  ],
  examples: [
    ['Giải quyết xung đột default body', 'Thiết bị có hai vai trò dùng cùng tên label.',
      `interface Printed { fun label() = "paper" }
interface Displayed { fun label() = "screen" }
class Item : Printed, Displayed {
    override fun label(): String = super<Printed>.label() + "/" + super<Displayed>.label()
}

fun main() { println(Item().label()) }`, 'paper/screen', 'Class nêu rõ cách kết hợp hai quy ước để tránh xung đột implementation ngầm.'],
    ['Abstract host giữ trạng thái quy trình', 'Lớp cha sở hữu count, policy con chỉ biến đổi input.',
      `abstract class Recorder {
    var saved = 0
        private set
    fun record(input: Int): Int {
        require(input >= 0)
        val result = convert(input)
        saved++
        return result
    }
    protected abstract fun convert(input: Int): Int
}
class Doubler : Recorder() {
    override fun convert(input: Int) = input * 2
}

fun main() {
    val recorder = Doubler()
    println(recorder.record(3))
    println(recorder.saved)
}`, '6\n1', 'record là template chung và chạy sau khi tạo object. Hook không điều khiển quyền ghi saved.'],
  ],
  applications: [
    ['Repository có implementation thật và fake', 'Chọn interface hẹp mô tả hành vi consumer cần.', 'Chi phí thêm abstraction hợp lý khi có biên thay thế hoặc module độc lập.'],
    ['Quy trình bắt buộc chia sẻ state và lifecycle', 'Dùng abstract class khi subclasses cùng contract và cần cùng state.', 'Kế thừa tạo ràng buộc một class cha. Composition dễ gắn vào loại khác nhưng cần thiết kế quyền gọi collaborator.'],
  ],
  mistakes: [
    ['Đặt backing var trong interface.', 'Interface không giữ backing state instance.', 'Đưa state vào implementer hoặc abstract class; computed getter chỉ đọc thông tin sẵn.'],
    ['Lớp con phụ thuộc thứ tự hook trong init.', 'Virtual call sớm khi state chưa khởi tạo.', 'Gọi hook trong method sau constructor hoặc truyền dữ liệu cần dùng qua constructor.'],
  ],
  practices: ['Diễn tả pre/post-condition trong contract chung.', 'Giữ protected API nhỏ.', 'Kiểm thử với nhiều implementation thay vì chỉ gọi trực tiếp subclass.'],
  summary: ['Interface đặt vai trò và contract. Abstract class có thể chia sẻ state và implementation.', 'Xung đột default cần override rõ.'],
  glossary: [['Backing field', 'Vùng lưu giá trị của property trong instance khi có cơ chế lưu.'], ['Template method', 'Phương thức kiểm soát trình tự chung và gọi hook cung cấp bởi subclass.']],
  references: [['Kotlin Interfaces', 'https://kotlinlang.org/docs/interfaces.html'], ['Kotlin Inheritance', 'https://kotlinlang.org/docs/inheritance.html']],
  exercises: [
    ['Bộ đọc đơn vị', 'Định nghĩa interface Reading có val value và default text biểu diễn value cộng hậu tố C. Tạo Meter nhận value.',
      'fun main() {\n    val reading: Reading = Meter(18)\n    println(reading.text())\n}', '18C',
      'interface Reading {\n    val value: Int\n    fun text(): String = value.toString() + "C"\n}\nclass Meter(override val value: Int) : Reading',
      'Backing state ở Meter; default dùng getter theo cam kết của API.', ['Interface không cần backing field.', 'Truy cập qua Reading hoạt động.']],
    ['Đóng gói mã công việc', 'Viết interface Red và Blue cùng fun code trả R/B. Chọn cả hai với thứ tự B rồi R ở Combo.',
      'fun main() { println(Combo().code()) }', 'BR',
      'interface Red { fun code() = "R" }\ninterface Blue { fun code() = "B" }\nclass Combo : Red, Blue {\n    override fun code() = super<Blue>.code() + super<Red>.code()\n}',
      'Override xác định rõ cách xử lý nhiều body.', ['Gọi hai super có qualifier.', 'Đúng thứ tự.']],
  ],
  interviews: [
    ['Interface có property không?', 'Có abstract hoặc computed property. Interface không tự lưu backing field.'],
    ['Khi interface mặc định trùng nhau cần gì?', 'Override và chọn contract rõ; super<Interface> gọi body từ interface cụ thể.'],
    ['Khi nào abstract class đáng chọn?', 'Cần state/chính sách khởi tạo chung và subtype thực sự cùng contract. Cân nhắc composition nếu chỉ muốn tái sử dụng cơ chế.'],
  ],
  quiz: [
    choice('state', 'Kiểu khai báo nào có thể lưu trạng thái của đối tượng trực tiếp trong thuộc tính có backing field?', 'Interface không lưu backing field.', [['Abstract class', 'Có constructor và property initializer.'], ['Interface', 'Getter computed thì được, field thì không.']], [0], 'single', undefined, true),
    truth('multi', 'Một lớp Kotlin có thể triển khai nhiều interface.', true, 'Có thể liệt kê nhiều vai trò.', 'Chỉ class cha trực tiếp bị giới hạn một.'),
    fill('conflict', 'Hai interface cùng cung cấp cách triển khai mặc định cho một thành viên. Lớp kế thừa cả hai cần từ khóa nào để tự khai báo cách triển khai?', 'override', 'Lớp phải xác định implementation.'),
    choice('concrete', 'Muốn thay nguồn dữ liệu thật bằng nguồn giả trong unit test, nên truyền dependency vào lớp dùng dữ liệu theo cách nào?', 'Consumer phụ thuộc vào contract hẹp.', [['Truyền interface vào consumer', 'Thay fake tương thích.'], ['Khởi tạo concrete toàn cục trong mọi hàm', 'Khó thay trong test.']], [0]),
    choice('super', 'Trong phần ghi đè `label()`, cú pháp nào gọi phần triển khai mặc định của interface `A`?', 'Qualifier nêu interface được chọn.', [['super<A>.label()', 'Rõ nguồn body.'], ['A.super.label()', 'Không phải cú pháp Kotlin.']], [0]),
  ],
  retry: [
    choice('retry-getter', 'Nếu `names` là một thành viên của interface, interface đó có thể khai báo `val size get() = names.size` không?', 'Getter tính từ property đã khai báo.', [['Được', 'Getter không cần backing field.'], ['Không, interface không có getter body', 'Computed getter được hỗ trợ.']], [0], 'single', undefined, true),
    truth('retry-init', 'Khi tạo một đối tượng thuộc lớp con, constructor của lớp cha trừu tượng vẫn có thể chạy.', true, 'Base được khởi tạo theo đường constructor.', 'Không khởi tạo abstract class trực tiếp, nhưng subclass vẫn chạy base.'),
    fill('retry-keyword', 'Từ khóa nào dùng cho lớp không thể khởi tạo trực tiếp và có thể chứa phương thức chưa có phần triển khai?', 'abstract', 'Subclass cung cấp implementation còn thiếu.'),
    choice('retry-early', 'Lớp cha muốn gọi một hàm trừu tượng có sử dụng dữ liệu của lớp con. Khi nào nên gọi để hạn chế lỗi do dữ liệu chưa khởi tạo?', 'Chờ khởi tạo xong.', [['Trong API gọi sau khi instance sẵn sàng', 'Tránh trạng thái subclass chưa khởi tạo.'], ['Trong init của base', 'Dispatch có thể chạy sớm.']], [0]),
    choice('retry-policy', 'Hai lớp có hợp đồng khác nhau nhưng cần dùng chung một thuật toán. Cách nào phù hợp hơn?', 'Tách reuse khỏi subtype.', [['Composition hoặc helper', 'Dùng chung không tạo quan hệ kế thừa.'], ['Buộc subclass của cùng abstract base', 'Tạo coupling không cần thiết.']], [0]),
  ],
  cards: [['state', 'Interface có backing field không?', 'Không. Có property abstract hoặc getter tự tính.'], ['super', 'Chọn default body của interface cụ thể thế nào?', 'Override rồi gọi super<T>.member().']],
})
