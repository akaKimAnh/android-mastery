import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const network = kotlinLesson({
  id: 'android-http-retrofit', topic: 'network', title: 'HTTP, REST, Retrofit, OkHttp và phân loại lỗi',
  level: 2, module: 'Dữ liệu và mạng', prerequisites: ['android-coroutines-structured', 'kotlin-properties-delegation'], minutes: 65,
  overview: 'Giữ ranh giới transport, HTTP, serialization và domain để UI có quyết định retry hoặc thông báo phù hợp.',
  assumptions: 'Ví dụ adapter Android/JVM dùng Retrofit 3.0.0, OkHttp 4.12.0 và converter kotlinx.serialization cấu hình riêng trong Gradle. Ví dụ mapping và bài tập chỉ dùng Kotlin/JVM với dữ liệu giả.',
  objectives: ['Đọc method, path, status và payload theo contract.', 'Hiểu Retrofit mô tả call, OkHttp vận chuyển, converter đọc body.', 'Phân loại timeout, HTTP error, dữ liệu sai và cancellation.'],
  definitions: [
    ['HTTP và REST', 'HTTP quy định request/response gồm method, headers, status và body. Tài nguyên REST có contract URI và semantics thao tác; JSON chỉ là một cách biểu diễn.'],
    ['Transport failure', 'Không nhận được response hợp lệ do các lỗi như DNS, I/O, TLS hoặc timeout.'],
    ['Serialization và DTO', 'Chuyển dữ liệu giữa wire representation và kiểu dữ liệu. DTO phản ánh contract server; domain model phản ánh invariant của app.'],
  ],
  mechanism: [
    'GET đọc tài nguyên, POST thường tạo hoặc thực hiện lệnh. Status 2xx là HTTP success nhưng body vẫn có thể vắng hoặc invalid theo contract. 401/403/404/429/5xx cần xử lý khác nhau. Một timeout không chứng minh server chưa thực hiện POST.',
    'Retrofit khai @GET, @Path, @Query và tạo implementation. OkHttp quản lý kết nối, interceptors và timeout. Converter map body sang DTO; configure Json { ignoreUnknownKeys = true } nếu muốn cho phép server thêm field nhưng vẫn yêu cầu key cần thiết. Chuyển DTO → domain có kiểm invariant riêng.',
    'suspend endpoint trả Response<T> cho phép kiểm isSuccessful, code và body; endpoint trả T trực tiếp thường truyền HTTP error dưới dạng HttpException. IOException có thể xuất hiện trước khi có response; lỗi parser phụ thuộc converter. Giữ CancellationException tách khỏi lỗi người dùng.',
    'Đặt deadline hợp lý cho connect/read/write và toàn bộ call theo mục tiêu trải nghiệm. Retry có giới hạn, backoff/jitter và tôn trọng Retry-After khi hợp contract. Chỉ tự retry thao tác an toàn hoặc có idempotency key được server hỗ trợ.',
  ],
  examples: [
    ['Hợp đồng endpoint và timeout', 'Trong module luyện tập, tạo Retrofit qua Retrofit.Builder với base URL HTTPS kết thúc bằng /. Đăng ký converter kotlinx.serialization cho DTO, rồi cài client này. Không cần gọi dịch vụ thật để đọc contract.',
      `import java.util.concurrent.TimeUnit
import kotlinx.serialization.Serializable
import okhttp3.OkHttpClient
import retrofit2.Response
import retrofit2.http.GET
import retrofit2.http.Path

@Serializable
data class StationDto(val name: String, val active: Boolean)

interface StationApi {
    @GET("stations/{id}")
    suspend fun byId(@Path("id") id: String): Response<StationDto>
}

fun stationClient(): OkHttpClient = OkHttpClient.Builder()
    .connectTimeout(3, TimeUnit.SECONDS)
    .readTimeout(5, TimeUnit.SECONDS)
    .callTimeout(10, TimeUnit.SECONDS)
    .build()`, 'Gọi byId("A7") tạo GET stations/A7. Trong mock server, response 200 có JSON {"name":"North","active":true} cho body StationDto; 404 giữ status để adapter xử lý.',
      'Time budget minh họa, cần điều chỉnh bằng dữ liệu thực. @Path thay tham số của resource path. DTO serialization cần plugin/generated serializer.', 'android'],
    ['Phân loại response được kiểm thuần', 'Dùng dữ liệu giả để kiểm lỗi HTTP và body vắng.',
      `fun mapStatus(code: Int, title: String?): String = when {
    code == 404 -> "missing"
    code == 429 -> "rate-limited"
    code !in 200..299 -> "http-" + code
    title.isNullOrBlank() -> "invalid-body"
    else -> title
}

fun main() {
    println(mapStatus(200, "Station A"))
    println(mapStatus(204, null))
    println(mapStatus(404, null))
}`, 'Station A\ninvalid-body\nmissing',
      'Endpoint trong ví dụ yêu cầu title khi thành công. 204 có thể là thành công hợp lệ cho endpoint khác như DELETE.'],
  ],
  applications: [
    ['Danh mục hiển thị offline', 'Phân loại stale cache riêng khỏi lỗi fetch; cho phép đọc local khi transport lỗi.', 'Cache cần timestamp, invalidation và UI phân biệt dữ liệu cũ.'],
    ['Retry một thao tác ghi', 'Dùng idempotency key hoặc xác nhận trạng thái trước khi gửi lại nếu server hỗ trợ.', 'Cần thiết kế cả client/server. Retry mù có thể tạo hai thao tác khi response đầu bị mất.'],
  ],
  mistakes: [
    ['Coi status 200 đủ để phát UI Success.', 'Body có thể thiếu field hoặc vi phạm miền.', 'Kiểm schema DTO và mapping domain; test null, malformed và unknown field.'],
    ['Retry mọi 4xx và timeout như nhau.', 'Lỗi client/authorization hoặc request có side effect.', 'Phân loại status, tôn trọng contract retry, giới hạn số lần và kiểm idempotency.'],
  ],
  practices: ['Test qua fake hoặc MockWebServer thay server công cộng.', 'Không log token và payload nhạy cảm.', 'Cấu hình timeout rõ ràng, kiểm cả đường cancellation.'],
  summary: ['Transport, HTTP, parser và domain failures có ý nghĩa riêng.', 'Retrofit mô tả endpoint, OkHttp vận chuyển, converter đọc dữ liệu.', 'Retry phụ thuộc method, idempotency và lỗi.'],
  glossary: [['Idempotency', 'Lặp lại thao tác có cùng hiệu ứng nghiệp vụ như thực hiện một lần theo contract.'], ['Retry-After', 'Header server có thể dùng để chỉ thời điểm hoặc khoảng chờ trước lần thử tiếp.']],
  references: [['Square Retrofit', 'https://github.com/square/retrofit'], ['Square OkHttp', 'https://github.com/square/okhttp'], ['Kotlin JSON configuration', 'https://kotlinlang.org/docs/serialization-json-configuration.html']],
  exercises: [
    ['Quy tắc retry cho truy vấn', 'Viết shouldRetry với GET only. Retry 429 và 5xx nếu attempt < 2. Các response khác hoặc method khác trả false.',
      'fun main() {\n    println(shouldRetry("GET", 503, 0))\n    println(shouldRetry("GET", 404, 0))\n    println(shouldRetry("POST", 503, 0))\n    println(shouldRetry("GET", 429, 2))\n}', 'true\nfalse\nfalse\nfalse',
      'fun shouldRetry(method: String, code: Int, attempt: Int): Boolean =\n    method == "GET" && attempt in 0..1 && (code == 429 || code in 500..599)',
      'Đây là policy bài tập, khi áp dụng còn cần backoff, Retry-After và kiểm hợp đồng API. Không tự retry POST ở đây.', ['Hai lần retry tối đa theo attempt đã nêu.', 'Không retry 404.', 'Không retry POST.']],
    ['DTO sang mã kho có invariant', 'Viết mapCode nhận String? từ DTO. Sau trim, chấp nhận mã 2 ký tự chữ/số, viết hoa; invalid trả null.',
      'fun main() {\n    println(mapCode(" a7 "))\n    println(mapCode("abc"))\n    println(mapCode(null))\n}', 'A7\nnull\nnull',
      'fun mapCode(raw: String?): String? {\n    val value = raw?.trim()?.uppercase() ?: return null\n    return value.takeIf { it.matches(Regex("[A-Z0-9]{2}")) }\n}',
      'DTO nullable, domain chỉ nhận chuỗi nằm trong miền. Mẫu kiểm mã ASCII rõ thay vì giả định payload đã đúng.', ['Tách null, trim và miền.', 'Chấp nhận a7.', 'Từ chối mã ngoài ASCII hai ký tự.']],
  ],
  interviews: [
    ['HTTP error và transport failure khác gì?', 'HTTP error có status response. Transport failure có thể không có response. Timeout không xác nhận server chưa ghi.'],
    ['OkHttp và Retrofit phụ trách gì?', 'Retrofit mô tả endpoint và mapping; OkHttp thực hiện HTTP transport. Converter đọc/ghi wire format.'],
    ['Có nên ignoreUnknownKeys cho mọi API?', 'Giúp tương thích field bổ sung nếu contract cho phép. Nó không thay validation trường bắt buộc và domain.'],
  ],
  quiz: [
    choice('timeout', 'POST timeout. Có thể kết luận server chưa xử lý không?', 'Mất response không chứng minh không có side effect.', [['Không', 'Server có thể đã commit.'], ['Có, luôn chưa commit', 'Client không có bằng chứng.']], [0], 'single', undefined, true),
    truth('body-check', '2xx vẫn có thể cho body thiếu hoặc sai schema.', true, 'HTTP success và domain validity là hai lớp.', 'Cần kiểm contract body.'),
    fill('annot', 'Điền annotation Retrofit không kèm @ dùng cho phương thức đọc tài nguyên qua GET.', 'GET', '@GET khai báo method HTTP.'),
    choice('serializer', 'ignoreUnknownKeys xử lý trường hợp nào?', 'Cho phép property không có trong DTO.', [['Server thêm trường không dùng', 'Parser có thể bỏ trường lạ.'], ['Chấp nhận mọi trường bắt buộc bị thiếu', 'Không thay contract thuộc tính bắt buộc.']], [0]),
    choice('statuses', 'Chọn tín hiệu có HTTP response status.', 'HTTP status là phần response.', [['404', 'Có response not found.'], ['503', 'Có response service unavailable.'], ['Không phân giải DNS', 'Lỗi transport, không status.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-post', 'Muốn tự retry một request có thể tạo giao dịch. Cần điều kiện gì?', 'Backend phải hỗ trợ contract idempotency phù hợp hoặc bước xác nhận.', [['Idempotency key được server đảm bảo', 'Giảm nguy cơ ghi lặp.'], ['Tăng số lần retry không giới hạn', 'Có thể nhân giao dịch.']], [0], 'single', undefined, true),
    truth('retry-cancel', 'Cancellation nên được tách khỏi lỗi nghiệp vụ mạng.', true, 'Owner có thể hủy do rời UI.', 'Không ép thành lỗi hiển thị chung.'),
    fill('retry-io', 'Điền tên JVM exception thường gặp với lỗi I/O mạng.', 'IOException', 'Transport có thể fail bằng IOException.'),
    choice('retry-mapping', 'Response 200 nhưng giá âm, coi kết quả nào?', 'Map domain cần kiểm contract.', [['Dữ liệu không hợp lệ nếu miền cấm số âm', 'Không bịa mặc định hợp lệ.'], ['Success chỉ vì 200', 'Thiếu validation.']], [0]),
    choice('retry-timeout', 'Connect và read timeout cùng một ý nghĩa?', 'Chúng áp dụng các biên riêng của call.', [['Khác nhau', 'Kết nối và đọc data là hai giai đoạn.'], ['Giống nhau và luôn bao toàn bộ call', 'Tổng deadline cần call timeout hoặc owner deadline.']], [0]),
  ],
  cards: [['http-transport', 'HTTP error khác timeout thế nào?', 'HTTP error có status; timeout có thể không có response và không chứng minh request chưa tạo side effect.'], ['layers', 'Retrofit, OkHttp và converter làm gì?', 'Retrofit mô tả endpoint, OkHttp transport, converter đọc/ghi wire data.']],
})
