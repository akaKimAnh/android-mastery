import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const offlineFirst = kotlinLesson({
  id: 'android-offline-first-sync', topic: 'offline', title: 'Offline-first: source of truth, outbox và conflict',
  level: 3, module: 'Dữ liệu bền vững', prerequisites: ['android-room-and-storage', 'android-http-retrofit', 'android-flow-hot-lifecycle'], minutes: 75,
  overview: 'Giữ UI đọc từ nguồn cục bộ, đồng bộ lại sau gián đoạn và xử lý đúng khi server đã ghi nhưng client chưa nhận phản hồi.',
  objectives: ['Thiết kế local source of truth và outbox transaction.', 'Phân biệt retry idempotent với conflict resolution.', 'Xác định cache validity, remote keys và trạng thái Paging offline.'],
  definitions: [
    ['Local source of truth', 'Nguồn cục bộ observable mà UI đọc nhất quán; mạng cập nhật nó theo chính sách sync thay vì cạnh tranh ghi vào UI.'],
    ['Outbox', 'Bảng lưu operation ID, payload, trạng thái và thông tin retry để khôi phục công việc đã cam kết cục bộ khi process bị kết thúc.'],
    ['Conflict', 'Hai cập nhật xuất phát từ dữ liệu không cùng version; việc hai request có cùng operation ID là vấn đề retry trùng, khác conflict.'],
  ],
  mechanism: [
    'Đọc database cục bộ trước và biểu diễn fresh/stale/pending riêng. Khi refresh thành công, ghi dữ liệu và metadata vào local transaction. Khi lỗi mạng, giữ bản cũ và trạng thái stale theo hợp đồng. TTL chỉ nói khi cần kiểm lại; không tự định nghĩa xóa dữ liệu.',
    'Khi cho phép ghi offline, insert/update bản local và enqueue outbox trong cùng transaction. Worker lấy pending theo policy, gửi ID ổn định qua retry, ghi ack khi xác nhận server. Nếu process chết sau server commit nhưng trước local ack, lần retry dùng cùng operation ID. Backend phải deduplicate để bảo toàn hiệu ứng.',
    'Cập nhật cạnh tranh dùng base version/ETag và kiểm conflict. Tùy nghiệp vụ, dùng merge theo field, hiển thị hai phiên bản hoặc ưu tiên một bên với quy tắc đã công bố. Last-write-wins dựa đồng hồ client lệch có thể làm mất chỉnh sửa; ưu tiên version hoặc timestamp server khi contract cho phép.',
    'Paging offline thường đọc PagingSource từ Room; RemoteMediator fetch và ghi kết quả + remote keys cùng transaction theo filter/thứ tự. Tách remote refresh error khỏi dữ liệu local đang hiển thị. Nếu filter đổi, keys/cache phải được namespace hoặc bỏ đúng tập, tránh ghép cursor của truy vấn khác.',
  ],
  diagram: {
    caption: 'Retry cùng operation ID khi phản hồi đầu tiên bị mất',
    headers: ['Diễn biến', 'Database cục bộ', 'Server'],
    rows: [
      { state: 'Ghi offline', first: 'Đổi bản ghi và thêm outbox X trong cùng transaction', second: 'Chưa nhận X' },
      { state: 'Server xử lý X, phản hồi bị mất', first: 'Outbox X vẫn pending', second: 'Đã ghi hiệu ứng và kết quả của X' },
      { state: 'Worker gửi lại X', first: 'Nhận xác nhận và ghi ack cho X', second: 'Trả kết quả đã lưu của X' },
    ],
  },
  examples: [
    ['Retry sau khi mất ack', 'Mô phỏng contract backend deduplicate ID. Ví dụ dùng map nhớ trong tiến trình để minh họa; production cần lưu durable atomically cùng side effect.',
      `class Server {
    private val applied = mutableSetOf<String>()
    var value = 0
        private set
    fun add(id: String, points: Int): Boolean {
        if (!applied.add(id)) return false
        value += points
        return true
    }
}

fun main() {
    val server = Server()
    println(server.add("op-1", 4))
    println(server.add("op-1", 4))
    println(server.value)
}`, 'true\nfalse\n4',
      'Sau lần ghi đầu, retry với cùng ID không tăng thêm. Kiểm request dùng lại ID mà payload khác và xử lý theo contract server.'],
    ['Optimistic version check', 'Hai client đọc version 1. Giả lập server nhận một lần cập nhật trước.',
      `data class Note(val text: String, val version: Int)
fun update(current: Note, base: Int, text: String): Note? =
    if (current.version == base) Note(text, base + 1) else null

fun main() {
    val initial = Note("Old", 1)
    val first = requireNotNull(update(initial, 1, "A"))
    println(first)
    println(update(first, 1, "B"))
}`, 'Note(text=A, version=2)\nnull',
      'Request thứ hai có base cũ nên bị từ chối. Null ở ví dụ thể hiện conflict, không được coi là retry transport.'],
  ],
  applications: [
    ['Ghi chú có thể chỉnh offline', 'Lưu local và outbox cùng transaction; UI cho biết pending và conflict.', 'Phản hồi nhanh, đổi lại cần retry, merge và xử lý pending lâu.'],
    ['Lệnh có hiệu ứng tài chính cần xác nhận ngay', 'Chỉ công bố trạng thái confirmed sau ack có nghĩa và dùng ID idempotent.', 'Tốc độ UI và độ chắc chắn đánh đổi. Có thể hiển thị pending minh bạch thay vì giả thành công.'],
  ],
  mistakes: [
    ['Lưu nội dung local nhưng enqueue ngoài transaction.', 'Crash có thể làm nội dung không bao giờ đồng bộ.', 'Lưu operation và local ROW trong cùng transaction.'],
    ['Refresh lỗi xóa toàn bộ cache ngay.', 'UI mất dữ liệu usable do transport failure.', 'Giữ local snapshot và ghi stale/error riêng, áp TTL theo policy.'],
  ],
  practices: ['Mô phỏng timeout sau server commit, process death và trùng operation ID.', 'Test conflict giữa hai thiết bị bằng version xác định.', 'Giữ remote keys theo từng bộ lọc và ghi atomically với page.'],
  summary: ['Một nguồn local dẫn UI. Outbox durable giữ ý định ghi.', 'Retry giống ID khác với conflict khác version.', 'Paging cần keys nhất quán với dữ liệu và truy vấn.'],
  glossary: [['Idempotency key', 'Operation identifier ổn định qua retries để server có thể deduplicate.'], ['Stale', 'Snapshot có thể hiển thị được nhưng cần refresh hoặc đang lỗi làm mới.']],
  references: [['Android Build an offline-first app', 'https://developer.android.com/topic/architecture/data-layer/offline-first'], ['Android Paging with network and database', 'https://developer.android.com/topic/libraries/architecture/paging/v3-network-db']],
  exercises: [
    ['Gửi một thao tác đúng một hiệu ứng trong fixture', 'Viết Inventory.apply. Một ID mới tăng stock một lần. ID lặp không tăng. Phạm vi bài là kiểm sequential behavior, không dùng làm backend thật.',
      'fun main() {\n    val items = Inventory()\n    items.apply("x", 3)\n    items.apply("x", 3)\n    items.apply("y", 4)\n    println(items.count)\n}', '7',
      'class Inventory {\n    private val seen = mutableSetOf<String>()\n    var count = 0\n        private set\n    fun apply(id: String, delta: Int) {\n        require(delta > 0)\n        if (seen.add(id)) count += delta\n    }\n}',
      'Set mô phỏng dedup. Hệ thống thật cần atomic write gồm record dedup và domain effect.', ['Giữ x một lần.', 'y là operation độc lập.', 'Không tạo ID mới cho retry.']],
    ['UI giữ cache khi refresh lỗi', 'Viết render nhận local data và refresh failure; nếu có dữ liệu thì hiện data dù mạng lỗi, nếu không thì hiện lỗi hoặc Empty.',
      'fun main() {\n    println(render(listOf("A"), true))\n    println(render(emptyList(), true))\n    println(render(emptyList(), false))\n}', 'A\nOffline\nEmpty',
      'fun render(local: List<String>, failed: Boolean): String = when {\n    local.isNotEmpty() -> local.joinToString(",")\n    failed -> "Offline"\n    else -> "Empty"\n}',
      'Trong app thật trạng thái stale có thể đi cùng danh sách; bài này kiểm thứ tự ưu tiên khi chọn thông tin chính.', ['Không bỏ A trên transport error.', 'Lỗi chỉ fallback khi không có dữ liệu.', 'Empty được phân biệt.']],
  ],
  interviews: [
    ['Vì sao dùng outbox chung transaction với local write?', 'Tránh crash giữa hai việc khiến dữ liệu user đã sửa nhưng không có ý định sync đã lưu.'],
    ['Timeout của request với side effect có nghĩa server rollback?', 'Không. Response có thể mất sau commit; cần query trạng thái hoặc retry cùng ID có contract dedup.'],
    ['Remote keys nên lưu lúc nào?', 'Cùng transaction với dữ liệu page mà keys mô tả. Namespace theo query/filter.'],
  ],
  quiz: [
    choice('atomic', 'Offline edit cần local update và tạo operation. Làm sao tránh mất một nửa?', 'Cùng transaction ở local store phù hợp.', [['Ghi cả hai trong transaction', 'Hoặc cùng commit, hoặc lỗi.'], ['Cập nhật local rồi enqueue sau ở callback riêng', 'Có cửa sổ crash.']], [0], 'single', undefined, true),
    truth('retry-id', 'Sau timeout, tạo ID operation mới giúp server nhận dạng cùng thao tác retry.', false, 'Dedup cần giữ cùng ID.', 'ID mới biểu thị operation mới.'),
    fill('local', 'Điền tên pattern lưu operation cần gửi bền vững tại client, viết chữ thường.', 'outbox', 'Outbox có thể được phục hồi sau process death.'),
    choice('conflict', 'Nếu baseVersion của bản ghi cũ hơn server, phân loại gì?', 'Cần policy merge/conflict riêng.', [['Conflict', 'Client không ghi đè mù.'], ['Transport timeout', 'Đã có thông tin version khác.']], [0]),
    choice('paging', 'Cần nhất quán page và cursor, nên làm gì?', 'Keys mô tả đúng dataset cùng transaction.', [['Ghi page + keys cùng transaction', 'Không mất đồng bộ khi crash.'], ['Namespace keys theo filter', 'Không ghép cursor khác query.'], ['Dùng một key toàn cục bất kể query', 'Có thể lấy sai page.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-cache', 'Refresh lỗi nhưng local snapshot còn dùng được. Hành vi hợp lý?', 'Giữ nguồn local và báo stale nếu cần.', [['Hiển thị snapshot cùng trạng thái lỗi làm mới', 'User vẫn đọc được.'], ['Xóa dữ liệu chỉ vì timeout', 'Mất source usable.']], [0], 'single', undefined, true),
    truth('retry-ack', 'Client có thể chết sau server commit nhưng trước khi ghi ack.', true, 'Đây là một biên thất bại quan trọng.', 'Cần ID ổn định và retry safe.'),
    fill('retry-version', 'Điền thuật ngữ tiếng Anh cho xung đột khi hai bên sửa từ version khác nhau.', 'conflict', 'Không giống lỗi đường truyền.'),
    choice('retry-clock', 'Last-write-wins dùng timestamp client có rủi ro gì?', 'Đồng hồ lệch có thể đảo thứ tự intent.', [['Mất thay đổi của thiết bị đúng giờ', 'Client clock không đảm bảo thứ tự.'], ['Luôn giữ mọi sửa đồng thời', 'Một bản ghi có thể ghi đè bản khác.']], [0]),
    choice('retry-delivery', 'Có thể coi cache là xác nhận nghiệp vụ đã đồng bộ không?', 'Local pending và server confirmed là state khác.', [['Không, cần ack theo contract', 'Lỗi và retry có thể xảy ra.'], ['Có, local write luôn đồng nghĩa server đã commit', 'Sai khi offline.']], [0]),
  ],
  cards: [['outbox', 'Outbox ghi ở thời điểm nào?', 'Cùng local edit trong transaction, trước khi gửi mạng.'], ['conflict', 'Retry trùng operation khác conflict?', 'Retry phải giữ ID; conflict do version cạnh tranh cần policy riêng.']],
})
