import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const cleanArchitecture = kotlinLesson({
  id: 'android-clean-boundaries', topic: 'clean', title: 'Clean Architecture: ranh giới và chiều phụ thuộc',
  level: 3, module: 'Kiến trúc và kiểm thử', prerequisites: ['android-solid-counterexamples', 'android-udf-di'], minutes: 55,
  overview: 'Tách quy tắc nghiệp vụ khỏi cách đọc dữ liệu và cách hiển thị. Thêm tầng khi tầng đó có trách nhiệm riêng và đem lại lợi ích rõ ràng.',
  objectives: ['Vẽ chiều phụ thuộc source qua các tầng.', 'Chọn repository và use case theo trách nhiệm.', 'Tách DTO/entity/domain/UI khi các contract tiến hóa khác nhau.'],
  definitions: [
    ['Boundary', 'Điểm hai mô hình hoặc phạm vi thay đổi giao tiếp bằng kiểu và hợp đồng cụ thể.'],
    ['Dependency direction', 'Chiều module biết code/kiểu của module khác. Khác với hướng dữ liệu chạy lúc runtime.'],
    ['Use case', 'Một hành vi nghiệp vụ có giá trị rõ, có thể điều phối nhiều policy hoặc repository.'],
  ],
  mechanism: [
    'Đọc import trước khi xem diagram. Domain policy độc lập với Retrofit/Room/View. Data adapter có thể import domain contract để cung cấp implementation. Runtime vẫn có thể gọi từ domain tới adapter qua interface; không mâu thuẫn chiều source dependency.',
    'Repository đưa ra contract theo nhu cầu feature/domain, như tìm order, lưu note hoặc observe filtered data. Không nhất thiết mỗi bảng cần một repository. Tách sync adapter, database hoặc network bên dưới khi chính sách cache và xung đột thuộc data layer.',
    'Use case hữu ích nếu logic cần tái dùng, gồm nhiều bước nghiệp vụ, có kiểm quyền hoặc quản transaction. Use case chỉ chuyển tiếp một method không thêm policy có thể làm khó theo dõi. Đưa nó vào khi xuất hiện trách nhiệm thực và giữ tên theo hành động.',
    'Phân biệt serialization DTO với entity lưu cục bộ, domain và UI display model. Có thể dùng chung khi thực sự cùng miền/version và chỉ một owner. Tách ở nơi định dạng server, schema hoặc localization dễ thay đổi riêng. Kiểm mapping cho null, giá trị lạ và input đã cũ.',
  ],
  examples: [
    ['Policy nghiệp vụ không phụ thuộc nguồn dữ liệu', 'Kiểm điều kiện giữ hàng bằng chính contract đọc của domain.',
      `interface Stock { fun remaining(sku: String): Int? }
class CanReserve(private val stock: Stock) {
    fun check(sku: String, quantity: Int): Boolean {
        require(quantity > 0)
        return (stock.remaining(sku) ?: 0) >= quantity
    }
}

fun main() {
    val fake = object : Stock {
        override fun remaining(sku: String) = if (sku == "A") 3 else null
    }
    println(CanReserve(fake).check("A", 2))
    println(CanReserve(fake).check("B", 1))
}`, 'true\nfalse',
      'Fake không cần DB/Android. CanReserve chỉ là kiểm dự kiến; check rồi write ở hệ thống cạnh tranh phải có transaction/atomic contract riêng.'],
    ['Boundary chuyển DTO sang domain', 'Wire giá nullable theo xu, miền yêu cầu số non-negative.',
      `data class QuoteDto(val priceCents: Long?)
data class Quote(val priceCents: Long)

fun map(dto: QuoteDto): Quote? {
    val cents = dto.priceCents ?: return null
    return if (cents >= 0) Quote(cents) else null
}
fun main() {
    println(map(QuoteDto(400))?.priceCents)
    println(map(QuoteDto(-1)))
}`, '400\nnull',
      'Không dùng số 0 thay cho thiếu giá. Khi cần phản hồi cụ thể, trả lỗi phân loại thay cho null duy nhất.'],
  ],
  applications: [
    ['Ứng dụng có nghiệp vụ được chia sẻ ở nhiều màn hình', 'Đưa business rule vào module truyền được fake repository.', 'Tăng số module/mapping, đổi lại hợp đồng kiểm được độc lập.'],
    ['Màn hình CRUD đơn giản', 'Có thể inject repository trực tiếp vào ViewModel và map state đơn giản.', 'Thêm use case sau nếu có policy dùng lại hoặc orchestration thực.'],
  ],
  mistakes: [
    ['Domain API nhận Android Context hoặc Response<Dto>.', 'Rò chi tiết framework/transport vào policy.', 'Đưa kiểu nghiệp vụ vào contract và chuyển tại adapter.'],
    ['Có nhiều tầng mỗi tầng chỉ chuyển tiếp.', 'Thiếu trách nhiệm riêng, tăng indirection.', 'Gộp lớp nếu đáp ứng boundary và không làm mất test quan trọng.'],
  ],
  practices: ['Vẽ dependency graph và audit imports.', 'Test mapping qua giá trị thiếu và conflict.', 'Đặt contract theo use case, tránh CRUD tự động cho mọi model.'],
  summary: ['Chiều dependency source có thể ngược với flow runtime qua abstraction.', 'Thêm tầng theo lý do thay đổi và policy, không theo số lớp.'],
  glossary: [['DTO', 'Kiểu dữ liệu vận chuyển qua biên.'], ['Adapter', 'Implementation chuyển giữa hợp đồng policy và API/format cụ thể.']],
  references: [['Android Guide to app architecture', 'https://developer.android.com/topic/architecture'], ['Android Domain layer', 'https://developer.android.com/topic/architecture/domain-layer']],
  exercises: [
    ['Tách nghiệp vụ xác minh vé', 'Viết ValidTicket nhận TicketReader, trả true khi số lượt dương và mã còn số lượt đủ. Mã không tồn tại trả false.',
      'interface TicketReader { fun balance(code: String): Int? }\n\nfun main() {\n    val reader = object : TicketReader { override fun balance(code: String) = if (code == "A") 2 else null }\n    println(ValidTicket(reader).accept("A", 2))\n    println(ValidTicket(reader).accept("B", 1))\n}', 'true\nfalse',
      'class ValidTicket(private val reader: TicketReader) {\n    fun accept(code: String, requested: Int): Boolean =\n        requested > 0 && (reader.balance(code) ?: 0) >= requested\n}',
      'Không import Android, Room hoặc Retrofit, và fake điều khiển dữ liệu ổn định.', ['Miền requested > 0.', 'Mã thiếu trả false.', 'Không sửa state.']],
    ['Mapping dữ liệu cũ', 'Viết decode cho mã số thứ tự bao gồm raw nullable. Mã hợp lệ là số dương, domain không có null bên trong.',
      'data class Raw(val order: Int?)\ndata class Order(val position: Int)\n\nfun main() {\n    println(decode(Raw(7))?.position)\n    println(decode(Raw(null)))\n    println(decode(Raw(-1)))\n}', '7\nnull\nnull',
      'fun decode(raw: Raw): Order? = raw.order?.takeIf { it > 0 }?.let { Order(it) }',
      'Chặn invalid boundary trước khi tạo domain object.', ['Không dùng giá trị giả.', 'Domain giữ invariant kiểu.', 'Không gộp Raw và Order.']],
  ],
  interviews: [
    ['Source dependency và runtime call khác thế nào?', 'Compile phụ thuộc kiểu/import. Call runtime có thể đi qua interface tới adapter đã inject.'],
    ['Khi nào không nên thêm use case?', 'Khi nó chỉ forward method mà không tạo policy hoặc đóng biên hữu ích.'],
    ['Repository khác DAO?', 'DAO là API database cụ thể; repository biểu diễn data contract có thể ghép cache, network và policy.'],
  ],
  quiz: [
    choice('direction', 'Mô-đun domain đang import `Response<StationDto>` của Retrofit. Nên chuyển phần xử lý kiểu dữ liệu mạng sang đâu?', 'Transport thuộc adapter data layer.', [['Đưa mapping vào adapter, domain nhận kiểu nghiệp vụ', 'Chiều phụ thuộc layer sạch hơn.'], ['Nhân đôi Retrofit import trong mọi use case', 'Vẫn lộ chi tiết transport.']], [0], 'single', undefined, true),
    truth('runtime', 'Domain có thể gọi adapter lúc chạy qua một interface do domain định nghĩa mà vẫn giữ đúng chiều phụ thuộc trong mã nguồn.', true, 'Dynamic dispatch không tạo import tới concrete class.', 'Composition root lắp adapter.'),
    fill('dto', 'Data Transfer Object được viết tắt thế nào?', 'DTO', 'DTO biểu diễn dữ liệu trao đổi qua một ranh giới, chẳng hạn dữ liệu từ API.', true),
    choice('usecase', 'Tình huống nào đáng tách thành một use case riêng để chứa chính sách nghiệp vụ?', 'Một transaction cần điều phối rule cụ thể.', [['Kiểm quyền rồi ghi, audit và áp policy', 'Có responsibility nghiệp vụ.'], ['Chỉ gọi getter unchanged', 'Có thể thêm indirection vô ích.']], [0]),
    choice('snapshot', 'Những lý do nào có thể khiến bạn tách model API, model nghiệp vụ và model hiển thị?', 'Các mối quan tâm tiến hóa khác nhau.', [['Wire field có thể null nhưng domain cấm null', 'Boundary validation.'], ['UI format theo locale khác lưu trữ', 'UI contract độc lập.'], ['Mọi class bắt buộc có 4 bản sao', 'Không phải rule độc lập.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-scope', 'ViewModel đang gọi một phương thức đọc đơn giản của repository. Có bắt buộc thêm use case nếu nó chỉ chuyển tiếp lời gọi không?', 'Thêm vì policy hoặc boundary cụ thể.', [['Có thể giữ như hiện tại', 'Chưa có lý do thay đổi.'], ['Bắt buộc thêm một class', 'Không tự mang lại test hoặc contract mới.']], [0], 'single', undefined, true),
    truth('retry-platform', 'Domain chỉ dùng Kotlin và không phụ thuộc `Context` dễ kiểm thử với fake trên JVM hơn.', true, 'Không coupling tới runtime UI.', 'Test contract bằng fixture đơn giản.'),
    fill('retry-mapping', 'Tầng nào chứa quy tắc nghiệp vụ độc lập với giao diện và cách truyền dữ liệu? Nhập tên tiếng Anh.', 'domain', 'Tầng domain mô tả quy tắc nghiệp vụ.', true),
    choice('retry-legacy', 'Bạn thay API cũ bằng API mới nhưng muốn giữ nguyên use case. Nên chuyển đổi dữ liệu giữa kiểu API và kiểu nghiệp vụ ở đâu?', 'Adapter đổi wire format theo version.', [['Data boundary', 'Giữ domain contract.'], ['Mọi Composable tự parse', 'Nhân bản policy và rò transport.']], [0]),
    choice('retry-di', 'Nơi nào phù hợp để tạo repository thật và cung cấp nó cho các lớp cần dùng?', 'Composition root biết concrete dependencies.', [['Factory hoặc DI graph', 'Nối contract và adapter.'], ['Domain entity tự new client HTTP', 'Đảo chiều dependency.']], [0]),
  ],
  cards: [['imports', 'Dấu hiệu dependency direction sai?', 'Domain import cụ thể transport, database hoặc UI runtimes dù chỉ cần contract nghiệp vụ.'], ['layer', 'Use case có giá trị ở đâu?', 'Khi có policy hoặc orchestration cụ thể và test độc lập.']],
})
