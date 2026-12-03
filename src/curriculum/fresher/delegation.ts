import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const delegation = kotlinLesson({
  id: 'kotlin-properties-delegation', topic: 'language-tools', title: 'Property, delegation và exception',
  level: 1, module: 'Kotlin Core', prerequisites: ['kotlin-interface-abstract', 'kotlin-lambdas'], minutes: 55,
  overview: 'Chọn rõ storage, thời điểm tính, quyền cập nhật và contract lỗi ở lớp Kotlin.',
  objectives: ['Theo dõi getter, backing field và delegate.', 'Phân biệt interface delegation với delegated property.', 'Chọn validate, kết quả có kiểu hoặc exception.'],
  definitions: [
    ['Accessor', 'Getter đọc property; setter của var cập nhật giá trị. field chỉ trỏ backing field bên trong accessor khi có field.'],
    ['Delegated property', 'Cú pháp property by delegate để chuyển đọc/ghi tới getValue/setValue.'],
    ['Interface delegation', 'Khai báo C : I by backing để compiler sinh phần triển khai I chuyển tiếp tới backing, ngoại trừ member C override.'],
    ['Exception', 'Đường điều khiển bất thường đi đến catch tương ứng. finally thường chạy khi rời try/catch, phù hợp cleanup.'],
  ],
  mechanism: [
    'Computed val với getter có thể tính lại mỗi lần và không cần backing storage. Property var có setter dùng field để tránh gọi lại chính setter. Delegated property dùng cơ chế riêng: object delegate nhận thisRef và metadata của property, storage có thể ở ngay delegate hoặc một nguồn ngoài.',
    'by lazy tính giá trị ở lần đọc đầu tiên thành công rồi giữ kết quả. Chế độ mặc định JVM đồng bộ hóa việc khởi tạo; nếu dùng LazyThreadSafetyMode.NONE thì cần bảo đảm truy cập từ một thread. lazy không đưa tính toán sang background.',
    'Interface delegation tạo forwarders. Nếu backing gọi member khác trên chính backing, nó không tự quay lại override của wrapper. Nếu cần interception mọi lời gọi nội bộ, thiết kế lại biên collaborator thay vì kỳ vọng thay receiver trong backing.',
    'require kiểm tiền điều kiện đối số; check kiểm trạng thái. try/catch theo lỗi có thể xử lý, finally hoặc use để giải phóng tài nguyên. Không bắt rộng rồi trả giá trị giả; trong coroutine, xử lý rộng cần bảo toàn CancellationException để không nuốt tín hiệu hủy.',
  ],
  examples: [
    ['lazy tính một lần', 'Trì hoãn tạo nhãn đến lượt đọc đầu tiên.',
      `class Config {
    val label: String by lazy {
        println("init")
        "zone"
    }
}

fun main() {
    val config = Config()
    println("ready")
    println(config.label)
    println(config.label)
}`, 'ready\ninit\nzone\nzone', 'Tạo Config chưa chạy lambda lazy. Getter thứ hai dùng giá trị đã lưu.'],
    ['Override ở wrapper', 'Tách lời gọi trực tiếp lên wrapper với lời gọi nội bộ bên backing.',
      `interface Notice {
    fun label(): String
    fun render(): String
}
class Core : Notice {
    override fun label() = "core"
    override fun render() = "render:" + label()
}
class Decorated(source: Notice) : Notice by source {
    override fun label() = "decorated"
}

fun main() {
    val notice = Decorated(Core())
    println(notice.label())
    println(notice.render())
}`, 'decorated\nrender:core', 'render chạy trên Core. Lời gọi label từ receiver Core không tới Decorated.'],
    ['Cleanup sau lỗi điều kiện', 'Thử giới hạn đầu vào rồi ghi nhận cleanup trong finally.',
      `fun main() {
    try {
        require(4 < 2)
        println("written")
    } catch (_: IllegalArgumentException) {
        println("invalid")
    } finally {
        println("close")
    }
}`, 'invalid\nclose', 'require ném IllegalArgumentException. Không qua action thành công; finally chạy sau catch.'],
  ],
  applications: [
    ['Dữ liệu đọc ít và tính đủ rẻ trên thread caller', 'Dùng lazy để tránh tính trước, hoặc computed getter khi phải phản ánh dữ liệu nguồn luôn mới.', 'Cache lazy có thể stale nếu nguồn cập nhật, và lần đọc đầu vẫn trả chi phí ngay trên thread đó.'],
    ['Reuse implementation của interface', 'Dùng delegation khi wrapper chỉ cần thay rõ một số member công khai.', 'Luồng gọi nội bộ backing không bị intercept. Composition tường minh dễ theo dõi khi policy phức tạp.'],
  ],
  mistakes: [
    ['Setter gọi chính property khi gán giá trị.', 'Callback setter lặp vô hạn.', 'Sử dụng field nếu property dùng backing state hoặc cập nhật storage tách riêng.'],
    ['Bắt Exception rồi trả 0 cho mọi vấn đề.', 'Mất loại hoặc ngữ cảnh lỗi; có thể nuốt cancellation.', 'Xử lý lỗi dự kiến hẹp, dùng kiểu kết quả rõ và rethrow lỗi ngoài contract.'],
  ],
  practices: ['Nêu rõ property có tính lại, cache hay I/O.', 'Không truy cập delegate tốn thời gian lần đầu ở main thread.', 'Test đường lỗi và cleanup, không chỉ output thành công.'],
  summary: ['Property truy cập qua accessor, có thể có field hoặc delegate.', 'Delegation interface dùng receiver của backing cho lời gọi đã chuyển tiếp.', 'Lỗi dự kiến và cleanup cần contract riêng.'],
  glossary: [['Delegate', 'Đối tượng nhận thao tác đọc/ghi property hoặc triển khai thay một interface.'], ['Cleanup', 'Đóng tài nguyên hoặc hoàn nguyên state đã lấy trong thao tác trước khi thoát.']],
  references: [['Kotlin Delegated properties', 'https://kotlinlang.org/docs/delegated-properties.html'], ['Kotlin Delegation', 'https://kotlinlang.org/docs/delegation.html'], ['Kotlin Exceptions', 'https://kotlinlang.org/docs/exceptions.html']],
  exercises: [
    ['Property có chuẩn hóa', 'Viết Nickname với var text dùng setter cập nhật backing field theo trim, fallback Guest cho chuỗi rỗng.',
      'fun main() {\n    val name = Nickname()\n    name.text = " Bo "\n    println(name.text)\n    name.text = " "\n    println(name.text)\n}', 'Bo\nGuest',
      'class Nickname {\n    var text: String = "Guest"\n        set(value) { field = value.trim().ifEmpty { "Guest" } }\n}',
      'field cập nhật backing storage mà không đệ quy gọi setter.', ['Trim trước fallback.', 'Không tự gán text trong setter.']],
    ['Phân biệt lỗi điều kiện', 'Viết remain kiểm capacity >= 0 và requested in 0..capacity bằng require; trả phần còn lại.',
      'fun main() {\n    println(remain(7, 3))\n    try { remain(2, 5) } catch (_: IllegalArgumentException) { println("invalid") }\n}', '4\ninvalid',
      'fun remain(capacity: Int, requested: Int): Int {\n    require(capacity >= 0 && requested in 0..capacity)\n    return capacity - requested\n}',
      'Đây là utility có precondition rõ. Nếu input là form thường xuyên sai, tầng UI trả validation state có kiểu trước khi gọi.', ['Kiểm miền ở biên.', 'Không trả số âm.', 'Ca lỗi cho IllegalArgumentException.']],
  ],
  interviews: [
    ['lazy có chạy trên background không?', 'Không. Tính toán diễn ra ở lần đọc đầu tiên trên thread caller.'],
    ['Interface delegation có chuyển receiver của lời gọi nội bộ không?', 'Không. Forwarded call sang backing; các member được backing gọi tiếp theo dùng receiver backing.'],
    ['Khi nào require khác check?', 'require kiểm precondition input. check kiểm internal state. Hai loại lỗi giúp đọc contract từ call site.'],
  ],
  quiz: [
    choice('recursive', 'Setter dùng gì để cập nhật trực tiếp backing field?', 'field tránh gọi chính setter.', [['field', 'Cập nhật storage.'], ['Gán chính tên property', 'Có thể gọi lại setter.']], [0], 'single', undefined, true),
    truth('lazy-thread', 'lazy chuyển lambda sang background tự động.', false, 'Lần đọc kích hoạt trên thread caller.', 'Đồng bộ khởi tạo không thay loại thread.'),
    fill('delegate-keyword', 'Điền từ khóa sau property hoặc interface để dùng delegation.', 'by', 'by đưa thao tác sang delegate.'),
    choice('require-kind', 'require(false) báo lỗi kiểu nào?', 'require dùng lỗi đối số.', [['IllegalArgumentException', 'Đối số ngoài contract.'], ['IllegalStateException', 'Thường dùng bởi check.']], [0]),
    choice('cleanup', 'Đoạn này in gì?', 'finally chạy khi rời catch.', [['caught rồi done', 'Catch xử lý rồi cleanup.'], ['done rồi caught', 'finally không đứng trước catch trong luồng này.']], [0], 'output',
      'try { require(false) }\ncatch (_: IllegalArgumentException) { println("caught") }\nfinally { println("done") }'),
  ],
  retry: [
    choice('retry-receiver', 'Wrapper override label nhưng delegate render sang backing. render của backing gọi label của ai?', 'Forward giữ receiver của backing.', [['Backing', 'Lời gọi nội bộ không đi qua wrapper.'], ['Wrapper luôn luôn', 'Compiler không đổi this của backing.']], [0], 'single', undefined, true),
    truth('retry-computed', 'val với getter tính toán có thể không có backing field.', true, 'Getter tự tính có thể không lưu state.', 'Không phải property nào cũng là field.'),
    fill('retry-check', 'Điền hàm Kotlin standard library dùng kiểm trạng thái nội bộ.', 'check', 'check thất bại báo IllegalStateException.'),
    choice('retry-first', 'Đọc property by lazy hai lần, đã khởi tạo lần đầu thành công. Lambda chạy mấy lần?', 'Giữ kết quả khởi tạo.', [['Một lần', 'Getter sau đọc cache.'], ['Hai lần', 'Đó có thể là computed getter, không phải lazy đã cache.']], [0]),
    choice('retry-err', 'Dữ liệu nhập thường sai. Kiểu kết quả nào hỗ trợ caller?', 'Biểu diễn failure dự kiến tách success.', [['Kết quả có kiểu hoặc nullable có contract', 'Dùng để hiển thị vấn đề.'], ['catch tất cả lỗi rồi giả lập dữ liệu hợp lệ', 'Che nguồn thất bại.']], [0]),
  ],
  cards: [['delegation', 'by Interface và val by delegate khác điểm nào?', 'Interface by sinh forwarding methods; property by gọi getValue/setValue.'], ['finally', 'Dùng finally cho việc gì?', 'Cleanup tài nguyên khi control flow rời try/catch.']],
})
