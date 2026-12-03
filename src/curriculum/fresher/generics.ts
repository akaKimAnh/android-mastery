import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const generics = kotlinLesson({
  id: 'kotlin-generics', topic: 'generics', title: 'Generics: bounds, in/out và star projection',
  level: 1, module: 'Kotlin Core', prerequisites: ['kotlin-oop'], minutes: 65,
  overview: 'Suy luận variance bằng thao tác đọc và ghi được phép, từ List cho đến API chuyển dữ liệu.',
  objectives: ['Đọc upper bound và phân biệt invariant, covariant, contravariant.', 'Chọn declaration-site variance hoặc use-site projection.', 'Dùng star projection an toàn và hiểu giới hạn type erasure.'],
  definitions: [
    ['Generic type parameter', 'Chỗ đặt kiểu như T được compiler suy luận hoặc truyền vào, giúp giữ liên hệ giữa input và output.'],
    ['Upper bound', 'Ràng buộc các kiểu hợp lệ cho T. T : Comparable<T> cho phép gọi compareTo với kiểu phù hợp. Bound mặc định là Any?.'],
    ['Variance', 'Quy tắc chuyển quan hệ subtype của type argument thành subtype của kiểu generic bao ngoài. Invariant không cho suy subtype từ type argument.'],
    ['Type projection', 'Hạn chế thao tác khi nhìn cùng một instance qua tham chiếu projected như Array<out Number> hoặc List<*>.'],
  ],
  mechanism: [
    'Giả sử Dog là Animal. Nếu MutableList<Dog> dùng được như MutableList<Animal>, caller có thể add Cat. Khi đọc list dưới kiểu Dog, kiểu sẽ sai. Vì thế MutableList<T> invariant. List<out T> chỉ công bố T như dữ liệu đọc, nên List<Dog> dùng được ở nơi cần List<Animal>.',
    'Với Consumer<in T>, một Consumer<Animal> nhận được Dog, nên dùng được ở nơi cần Consumer<Dog>. Chiều subtype đảo ngược. Đọc hợp đồng API: producer đưa giá trị ra cho client, consumer nhận giá trị từ client.',
    'Declaration-site variance mô tả khả năng của toàn bộ API. Use-site projection hẹp theo tham số cụ thể. Array<T> cần cả get và set; Array<out Number> vẫn đọc Number nhưng không cho ghi Number tùy ý vì mảng thật có thể là Array<Int>.',
    'Star projection nói rằng type argument chưa biết tại điểm sử dụng. Với List<*>, phần tử đọc dưới Any?, phù hợp cho thống kê hoặc logging. Với MutableList<*>, thêm giá trị tùy ý không hợp lệ vì không biết kiểu đầu vào. Các thao tác không phụ thuộc type argument như clear vẫn có thể tồn tại.',
    'Kotlin/JVM triển khai generic bằng erasure ở nhiều vị trí. is List<*> kiểm được kiểu ngoài, không chứng minh mọi phần tử là String. Hãy parse hoặc kiểm từng phần tử khi nhận dữ liệu không tin cậy. Upper bounds giúp compiler chấp nhận phương thức trong thân generic, không biến dữ liệu sai thành đúng.',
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
    ['Đưa dữ liệu ra khỏi repository', 'Expose interface producer hoặc List thay vì cho consumer ghi qua MutableList.', 'Variance tạo API linh hoạt. Quyền đọc ở interface vẫn cần contract riêng về snapshot.'],
    ['Thư viện ghi log nhiều loại', 'Nhận Consumer<in EventSubtype> tại API cần gửi event cụ thể, hoặc khai báo in tại producer interface chuyên nhận.', 'Variance giảm cast; projection phổ biến khi không sở hữu định nghĩa kiểu thư viện.'],
  ],
  mistakes: [
    ['Ép Any thành List<String> rồi đọc phần tử bị ClassCastException.', 'Erasure không chứng minh element type runtime.', 'Dùng List<*> và kiểm/parse mỗi phần tử; chọn reject toàn bộ hay bỏ phần tử lỗi theo contract.'],
    ['Không truyền Array<Int> vào hàm chỉ đọc Array<Number>.', 'Array invariant theo API ghi.', 'Dùng Array<out Number> tại biên chỉ cần đọc.'],
    ['Thêm Any? vào MutableList<*> thất bại.', 'Không biết type argument thực tế.', 'Giữ kiểu generic T từ caller nếu cần thêm đúng T.'],
  ],
  practices: ['Dùng bound yếu nhất đủ để thực hiện công việc.', 'Kiểm tra hướng variance bằng ví dụ Dog/Cat thay vì thuộc công thức.', 'Chỉ ra runtime validation khi chuyển từ Any sang dữ liệu có kiểu.'],
  summary: ['out hỗ trợ vai trò producer, in hỗ trợ vai trò consumer.', 'Projection giới hạn thao tác qua tham chiếu; không cần clone instance.', 'Star projection khác với tự khẳng định type argument là Any?.'],
  glossary: [['Covariance', 'Giữ chiều subtype của type argument.'], ['Contravariance', 'Đảo chiều subtype của type argument.'], ['Type erasure', 'Runtime representation không giữ đầy đủ generic type argument để kiểm trực tiếp.']],
  references: [['Kotlin Generics', 'https://kotlinlang.org/docs/generics.html'], ['Kotlin Collections overview', 'https://kotlinlang.org/docs/collections-overview.html']],
  exercises: [
    ['Chọn điểm thấp nhất theo contract Comparable', 'Viết minOfPair generic cho hai đối tượng cùng kiểu có compareTo. Nếu bằng, trả phần tử đầu.',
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
    choice('invariance', 'Điều gì cấm MutableList<Dog> dùng như MutableList<Animal>?', 'Phải bảo toàn kiểu phần tử ở cả hướng ghi lẫn đọc.', [['Caller có thể thêm Cat', 'Một Animal khác Dog phá contract gốc.'], ['Dog không phải Animal', 'Dog là subtype, vấn đề nằm ở mutable container.']], [0], 'single', undefined, true),
    truth('out-direction', 'Một List<String> có thể gán cho biến List<Any>.', true, 'List dùng covariance.', 'Kiểu danh sách giữ chiều subtype của element.'),
    fill('in-keyword', 'Điền từ khóa declaration-site variance cho Consumer nhận T và không trả T.', 'in', 'in là contravariance.'),
    choice('erasure', 'Chọn các thao tác an toàn với dữ liệu x: Any khi muốn lấy chuỗi từ một list.', 'Kiểm kiểu ngoài, rồi kiểm kiểu từng phần tử.', [['Kiểm x is List<*>', 'Kiểm kiểu ngoài khả dụng runtime.'], ['Kiểm element is String', 'Mỗi phần tử được kiểm độc lập.'], ['Suy mọi element là String sau khi check List<*>', 'Star không mô tả đúng type argument.']], [0, 1], 'multiple'),
    choice('bound', 'Với fun <T : Number> timesTwo(n: T) = n.toInt() * 2, timesTwo(4.8) trả gì?', 'toInt cắt phần thập phân với dữ liệu này.', [['8', '4 nhân 2.'], ['9.6', 'Kết quả dùng Int sau chuyển kiểu.']], [0]),
  ],
  retry: [
    choice('retry-write', 'Vì sao Array<out Number> không cho gán 2.5 vào phần tử?', 'Kiểu cụ thể có thể là Array<Int>.', [['Projection chỉ cho đọc Number', 'Tham chiếu projected không biết kiểu ghi.'], ['Số Double không phải Number', 'Double là Number; điều đó chưa đủ để ghi.']], [0], 'single', undefined, true),
    truth('retry-empty', 'MutableList<*> có thể gọi clear() vì không cần truyền phần tử.', true, 'clear không yêu cầu biết type argument.', 'Star projection hạn chế thao tác phụ thuộc T.'),
    fill('retry-out', 'Điền từ khóa declaration-site variance cho Producer chỉ trả T.', 'out', 'out là covariance.'),
    choice('retry-sink', 'Sink<Any> có thể dùng ở nơi cần Sink<String> khi Sink khai báo thế nào?', 'Contravariance đảo hướng tương thích.', [['Sink<in T>', 'Sink nhận Any cũng nhận String.'], ['Sink<out T>', 'out dành cho vai trò xuất giá trị.']], [0]),
    choice('retry-bound', 'Chọn điều đúng về T : CharSequence.', 'Bound cho phép thao tác của CharSequence.', [['Dùng n.length trong thân hàm', 'T có API CharSequence.'], ['String là type argument hợp lệ', 'String thực hiện CharSequence.'], ['Int tự hợp lệ', 'Int không thực hiện CharSequence.']], [0, 1], 'multiple'),
  ],
  cards: [['variance', 'Phân biệt producer out và consumer in?', 'Producer đưa T ra nên giữ chiều subtype. Consumer nhận T vào nên đảo chiều subtype.'], ['star', 'Đọc List<*> ra kiểu nào?', 'Any? theo bound mặc định. Cần kiểm từng giá trị để lấy kiểu hẹp hơn.']],
})
