import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const generics = kotlinLesson({
  id: 'kotlin-generics', topic: 'generics', title: 'Generics: bounds, in/out và star projection',
  level: 1, module: 'Kotlin Core', prerequisites: ['kotlin-oop'], minutes: 65,
  overview: 'Nếu Dog là Animal, khi nào bạn có thể dùng List<Dog> ở nơi cần List<Animal>? Hãy xét bên sử dụng chỉ đọc hay còn có thể thêm phần tử.',
  objectives: ['Đọc được ràng buộc kiểu và phân biệt invariance, covariance, contravariance.', 'Chọn nơi dùng in hoặc out: tại chỗ khai báo kiểu hay tại chỗ nhận đối số.', 'Dùng star projection khi chưa biết kiểu phần tử và hiểu thông tin kiểu nào còn lại lúc chạy.'],
  definitions: [
    ['Generic type parameter', 'Tham số kiểu như T cho phép cùng một hàm hoặc lớp làm việc với nhiều kiểu. Ví dụ hàm nhận List<T> và trả T giữ được quan hệ giữa kiểu phần tử của danh sách và kết quả.'],
    ['Upper bound', 'Giới hạn các kiểu có thể truyền thay T. Với T : Comparable<T>, bạn có thể gọi compareTo trên giá trị thuộc T. Nếu không nêu ràng buộc, giới hạn mặc định là Any?.'],
    ['Variance', 'Quy tắc xác định quan hệ kiểu giữa các kiểu generic. Ví dụ quan hệ Dog là kiểu con của Animal có dẫn tới List<Dog> là kiểu con của List<Animal> hay không.'],
    ['Type projection', 'Giới hạn thao tác được phép qua một tham chiếu, chẳng hạn Array<out Number> cho đọc Number nhưng không cho gán một Number bất kỳ vào mảng.'],
  ],
  mechanism: [
    'Giả sử Dog và Cat đều là Animal. Nếu cho dùng MutableList<Dog> ở nơi cần MutableList<Animal>, đoạn mã ở đó có thể thêm một Cat. Lúc đọc từ danh sách chó, ta có thể gặp một con mèo. Kotlin ngăn điều này bằng cách khai báo MutableList<T> invariant. Với List<out T>, bên dùng chỉ có các thao tác đọc qua interface đó, nên List<Dog> dùng được ở nơi cần List<Animal>.',
    'Consumer<in T> đi theo chiều ngược lại. Một Consumer<Animal> nhận được mọi Animal, bao gồm Dog. Vì thế bạn có thể truyền nó vào nơi chỉ cần Consumer<Dog>. Khi đọc chữ ký, hãy xem bên gọi nhận T từ API hay truyền T vào API.',
    'Khai báo in hoặc out ngay trên tham số kiểu đặt quy tắc cho các nơi dùng kiểu đó. Projection giới hạn thao tác tại một nơi dùng cụ thể. Ví dụ hàm nhận Array<out Number> có thể đọc Number, nhưng không được ghi một Double vì đối số thật có thể là Array<Int>.',
    'Ký hiệu * nói rằng bạn không biết kiểu đối số cụ thể. Với List<*>, một phần tử đọc được dưới kiểu Any?. Với MutableList<*>, không thể thêm phần tử tùy ý. Bạn vẫn có thể gọi clear() vì thao tác đó không nhận tham số kiểu phần tử.',
    'Trên JVM, thông tin kiểu generic thường bị xóa lúc biên dịch (type erasure). is List<*> xác nhận giá trị là danh sách, nhưng không xác nhận phần tử đều là String. Với dữ liệu bên ngoài, hãy kiểm tra từng phần tử hoặc chuyển đổi bằng bộ giải mã phù hợp.',
  ],
  examples: [
    ['Chuyển trạng thái giữa producer và consumer', 'Nơi nghe mọi Animal xử lý được một nguồn Dog.',
      `open class Animal(val name: String)
class Dog(name: String) : Animal(name)

interface Sink<in T> { fun send(value: T) }
class AnimalLog : Sink<Animal> {
    override fun send(value: Animal) { println(value.name) }
}

fun feedDogs(sink: Sink<Dog>, dogs: List<Dog>) {
    for (dog in dogs) sink.send(dog)
}

fun main() {
    val animals: List<Animal> = listOf(Dog("Milo"))
    println(animals.size)
    feedDogs(AnimalLog(), listOf(Dog("Nori")))
}`, '1\nNori', 'List dùng covariance. Sink dùng contravariance: một sink của Animal xử lý mọi Dog an toàn.'],
    ['Projection mảng và star projection', 'Hàm đọc từ mảng và không giả định kiểu phần tử từ input hỗn hợp.',
      `fun sumNumbers(values: Array<out Number>): Double {
    var sum = 0.0
    for (value in values) sum += value.toDouble()
    return sum
}

fun describe(value: Any): Int = if (value is List<*>) {
    value.count { it is String }
} else {
    0
}

fun main() {
    println(sumNumbers(arrayOf(2, 3)))
    println(describe(listOf("x", 1, "y")))
}`, '5.0\n2', 'Projection cho phép đọc Number từ Array<Int>. Check List<*> rồi kiểm từng phần tử. Kiểu Array<out Number> không áp dụng cho IntArray, vốn là kiểu khác.'],
  ],
  applications: [
    ['Đưa dữ liệu ra khỏi repository', 'Expose interface producer hoặc List thay vì cho bên sử dụng ghi qua MutableList.', 'Variance tạo API linh hoạt. Quyền đọc ở interface vẫn cần contract riêng về snapshot.'],
    ['Thư viện ghi log nhiều loại', 'Nhận Consumer<in EventSubtype> tại API cần gửi event cụ thể, hoặc khai báo in tại producer interface chuyên nhận.', 'Variance giảm cast; projection phổ biến khi không sở hữu định nghĩa kiểu thư viện.'],
  ],
  mistakes: [
    ['Ép Any thành List<String> rồi đọc phần tử bị ClassCastException.', 'Erasure không chứng minh element type runtime.', 'Dùng List<*> và kiểm/parse mỗi phần tử; chọn reject toàn bộ hay bỏ phần tử lỗi theo cam kết của API.'],
    ['Không truyền Array<Int> vào hàm chỉ đọc Array<Number>.', 'Array invariant theo API ghi.', 'Dùng Array<out Number> tại biên chỉ cần đọc.'],
    ['Thêm Any? vào MutableList<*> thất bại.', 'Không biết type argument thực tế.', 'Giữ kiểu generic T từ caller nếu cần thêm đúng T.'],
  ],
  practices: ['Dùng bound yếu nhất đủ để thực hiện công việc.', 'Kiểm tra hướng variance bằng ví dụ Dog/Cat thay vì thuộc công thức.', 'Chỉ ra runtime validation khi chuyển từ Any sang dữ liệu có kiểu.'],
  summary: ['out phù hợp khi kiểu chủ yếu trả giá trị kiểu T ra ngoài. in phù hợp khi kiểu nhận giá trị T vào.', 'Projection giới hạn những gì bên gọi được làm qua tham chiếu. Bản thân đối tượng vẫn là đối tượng cũ.', 'List<*> cho biết kiểu phần tử cụ thể chưa được biết. List<Any?> khai báo kiểu phần tử là Any?.'],
  glossary: [['Covariance', 'Giữ chiều subtype của type argument.'], ['Contravariance', 'Đảo chiều subtype của type argument.'], ['Type erasure', 'Runtime representation không giữ đầy đủ generic type argument để kiểm trực tiếp.']],
  references: [['Kotlin Generics', 'https://kotlinlang.org/docs/generics.html'], ['Kotlin Collections overview', 'https://kotlinlang.org/docs/collections-overview.html']],
  exercises: [
    ['Chọn điểm thấp nhất theo cam kết của API Comparable', 'Viết minOfPair generic cho hai đối tượng cùng kiểu có compareTo. Nếu bằng, trả phần tử đầu.',
      'fun main() {\n    println(minOfPair(7, 3))\n    println(minOfPair("dog", "cat"))\n}', '3\ncat',
      'fun <T : Comparable<T>> minOfPair(a: T, b: T): T = if (a <= b) a else b',
      'Compiler dùng bound để giải quyết compareTo. Kiểu trả về tiếp tục là T.', ['Xử lý đúng cho Int và String.', 'Không cast Any.', 'Giữ phần tử đầu nếu bằng.']],
    ['Chép kết quả đo vào nơi nhận tổng quát', 'Viết copyValues để giữ thứ tự, chép T từ mảng chỉ đọc vào mutable collection có thể tiêu thụ T.',
      'fun main() {\n    val dest = mutableListOf<Number>(1.5)\n    copyValues(arrayOf(2, 3), dest)\n    println(dest)\n}', '[1.5, 2, 3]',
      'fun <T> copyValues(source: Array<out T>, dest: MutableCollection<in T>) {\n    for (value in source) dest.add(value)\n}',
      'source đọc ra T, dest nhận được T ngay cả khi element type tổng quát hơn. Không ghi vào source.', ['Không copy ngược chiều.', 'Chấp nhận dest có kiểu Number.', 'Giữ thứ tự nguồn.']],
  ],
  interviews: [
    ['Vì sao List<Dog> làm List<Animal> được còn MutableList không?', 'List công bố phần tử ra, cho phép covariance. Với MutableList, thêm Cat qua tham chiếu Animal sẽ phá kiểu gốc Dog.'],
    ['Star projection có phải là Any? không?', 'Không. Nó biểu diễn type argument chưa biết. Bound đọc được có thể là Any?; quyền ghi không suy ra từ kiểu đọc.'],
    ['Khi nào dùng projection thay đổi interface?', 'Dùng projection khi chỉ một hàm cần vai trò đọc/ghi hoặc không sở hữu kiểu. Khai báo variance lúc API luôn có vai trò nhất quán.'],
  ],
  quiz: [
    choice('invariance', 'Vì sao không thể dùng `MutableList<Dog>` ở nơi nhận `MutableList<Animal>`?', 'Phải bảo toàn kiểu phần tử ở cả hướng ghi lẫn đọc.', [['Bên gọi có thể thêm Cat', 'Một Animal khác Dog phá vỡ cam kết của API gốc.'], ['Dog không phải Animal', 'Dog là subtype, vấn đề nằm ở mutable container.']], [0], 'single', undefined, true),
    truth('out-direction', 'Có thể gán một giá trị kiểu `List<String>` vào biến kiểu `List<Any>`.', true, 'List dùng covariance.', 'Kiểu danh sách giữ chiều subtype của element.'),
    fill('in-keyword', 'Khi khai báo `Consumer<T>` chỉ nhận giá trị kiểu `T`, từ khóa nào đứng trước `T` để cho phép dùng consumer của kiểu tổng quát hơn?', 'in', 'in là contravariance.'),
    choice('erasure', '`x` có kiểu `Any`. Trước khi lấy các chuỗi từ `x`, những cách kiểm tra nào an toàn?', 'Kiểm kiểu ngoài, rồi kiểm kiểu từng phần tử.', [['Kiểm x is List<*>', 'Kiểm kiểu ngoài khả dụng runtime.'], ['Kiểm element is String', 'Mỗi phần tử được kiểm độc lập.'], ['Suy mọi element là String sau khi check List<*>', 'Star không mô tả đúng type argument.']], [0, 1], 'multiple'),
    choice('bound', 'Cho `fun <T : Number> timesTwo(n: T) = n.toInt() * 2`. Lời gọi `timesTwo(4.8)` trả về gì?', 'toInt cắt phần thập phân với dữ liệu này.', [['8', '4 nhân 2.'], ['9.6', 'Kết quả dùng Int sau chuyển kiểu.']], [0]),
  ],
  retry: [
    choice('retry-write', 'Vì sao không thể gán `2.5` vào phần tử thông qua một biến kiểu `Array<out Number>`?', 'Kiểu cụ thể có thể là Array<Int>.', [['Projection chỉ cho đọc Number', 'Tham chiếu projected không biết kiểu ghi.'], ['Số Double không phải Number', 'Double là Number; điều đó chưa đủ để ghi.']], [0], 'single', undefined, true),
    truth('retry-empty', 'Kotlin cho phép gọi `clear()` trên `MutableList<*>` vì thao tác này không cần truyền phần tử có kiểu cụ thể.', true, 'clear không yêu cầu biết type argument.', 'Star projection hạn chế thao tác phụ thuộc T.'),
    fill('retry-out', 'Khi khai báo `Producer<T>` chỉ trả về giá trị kiểu `T`, từ khóa nào đứng trước `T` để cho phép dùng producer của kiểu cụ thể hơn?', 'out', 'out là covariance.'),
    choice('retry-sink', 'Khai báo `Sink` theo cách nào để có thể dùng `Sink<Any>` ở nơi cần `Sink<String>`?', 'Contravariance đảo hướng tương thích.', [['Sink<in T>', 'Sink nhận Any cũng nhận String.'], ['Sink<out T>', 'out dành cho vai trò xuất giá trị.']], [0]),
    choice('retry-bound', 'Nếu một hàm có kiểu tham số tổng quát `T : CharSequence` và nhận `n: T`, những nhận định nào đúng?', 'Bound cho phép thao tác của CharSequence.', [['Có thể đọc `n.length` trong thân hàm', 'T có API CharSequence.'], ['Có thể dùng `String` làm kiểu đối số', 'String thực hiện CharSequence.'], ['Có thể dùng `Int` làm kiểu đối số', 'Int không thực hiện CharSequence.']], [0, 1], 'multiple'),
  ],
  cards: [['variance', 'Phân biệt producer out và consumer in?', 'Producer đưa T ra nên giữ chiều subtype. Consumer nhận T vào nên đảo chiều subtype.'], ['star', 'Đọc List<*> ra kiểu nào?', 'Any? theo bound mặc định. Cần kiểm từng giá trị để lấy kiểu hẹp hơn.']],
})
