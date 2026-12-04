import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const flowOperators = kotlinLesson({
  id: 'android-flow-operators', topic: 'flow', title: 'Cold Flow, context, buffering, combine và zip',
  level: 2, module: 'Coroutines và Flow', prerequisites: ['android-coroutines-cancel-mutex'], minutes: 60,
  overview: 'Theo dõi giá trị từ phía phát đến phía thu thập. Xem thời điểm phát và toán tử sử dụng ảnh hưởng thế nào đến những giá trị được nhận.',
  assumptions: 'Kotlin/JVM với org.jetbrains.kotlinx:kotlinx-coroutines-core:1.10.2.',
  objectives: ['Dự đoán cold flow khi collect nhiều lần.', 'Đổi context với flowOn đúng hướng.', 'Chọn buffer, conflate, combine hoặc zip theo cam kết của API.'],
  definitions: [
    ['Cold Flow', 'Một flow có builder như flow { … } khởi động producer riêng cho mỗi collect.'],
    ['Upstream và downstream', 'Upstream đứng trước operator đang xét; downstream đứng sau, gồm collector.'],
    ['Backpressure', 'Cách hệ thống điều tiết khi upstream phát nhanh hơn downstream xử lý.'],
  ],
  mechanism: [
    'Flow thông thường tuần tự: producer emit, operator transform, collector xử lý ở các điểm có thể suspend. Một collect mới trên cold builder chạy lại nguồn; nếu nguồn đồng nhất tốn tài nguyên và nhiều màn hình cùng cần, xem xét shareIn/stateIn với owner scope rõ.',
    'flowOn thay đổi context upstream phía trước nó, không đổi context của collect phía sau. Không tự withContext sang dispatcher khác trong flow builder rồi emit từ context đó. Nếu producer phải phát đồng thời từ nhiều coroutine, chọn channelFlow và contract buffer phù hợp.',
    'buffer tạo tách pipeline và khả năng xếp hàng giới hạn. conflate cho collector chậm nhận giá trị mới nhất thay vì xử lý mọi giá trị. collectLatest hủy body xử lý cũ khi có giá trị mới. Không dùng hai cơ chế bỏ/hủy khi từng giá trị là lệnh nghiệp vụ phải thực hiện.',
    'zip ghép từng cặp tương ứng theo thứ tự và dừng khi không còn cặp. combine cần mỗi nguồn có ít nhất một giá trị, rồi cập nhật dựa trên giá trị mới nhất của từng nguồn. Không viết bài kiểm thử assume mọi intermediate của combine ở scheduling bất định; cố định nhịp phát nếu test cần một chuỗi cụ thể.',
  ],
  examples: [
    ['Cold builder chạy lại', 'Dùng hai collect với nguồn có side effect quan sát được.',
      `import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun main() = runBlocking {
    val source = flow {
        println("start")
        emit(2)
    }
    println(source.map { it * 2 }.single())
    println(source.single())
}`, 'start\n4\nstart\n2',
      'Mỗi terminal tạo một collection. map thực hiện theo từng collect, không thay nguồn.'],
    ['Ghép theo lượt với zip', 'Ba số lượng, hai nhãn. Kết quả không chứa phần dư.',
      `import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun main() = runBlocking {
    val numbers = flowOf(2, 4, 8)
    val labels = flowOf("A", "B")
    println(labels.zip(numbers) { tag, quantity -> tag + quantity }.toList())
}`, '[A2, B4]', 'zip ghép theo chỉ số emission giữa hai nguồn, dừng khi không còn cặp. combine không có quy ước rõ ràng cặp 1:1.'],
  ],
  applications: [
    ['Hiển thị tổng hợp bộ lọc và danh sách', 'Dùng combine để tính từ cả hai trạng thái mới nhất. Đảm bảo có initial value hoặc chấp nhận đợi.', 'Recompute có thể tốn tài nguyên. Dùng equality và xử lý upstream hợp lý.'],
    ['Hiển thị trạng thái cảm biến liên tục', 'Dùng conflate/collectLatest khi giá trị cũ được phép bỏ qua.', 'Mất emissions trung gian. Với mọi bản ghi phải ghi bền vững, dùng lưu trữ và queue có quy ước rõ ràng phù hợp.'],
  ],
  mistakes: [
    ['flowOn đặt sau collector vì muốn đổi nơi UI nhận.', 'flowOn chỉ có tác động lên upstream của nó.', 'Chọn context collector từ owner scope và đổi upstream ở đúng vị trí.'],
    ['Dùng zip cho hai state cập nhật tần suất khác nhau.', 'zip chờ phần tử tương ứng.', 'Dùng combine nếu muốn cập nhật từ bản chụp mới nhất.'],
  ],
  practices: ['Định nghĩa emission nào phải giữ, có thể bỏ hoặc có thể hủy.', 'Kiểm trường hợp nguồn không emit và nguồn lỗi.', 'Ghi context boundaries rõ và đo nếu buffer tăng bộ nhớ.'],
  summary: ['Cold builder chạy mỗi lần collect.', 'flowOn chỉ điều chỉnh upstream.', 'zip ghép theo lượt; combine ghép trạng thái mới nhất.'],
  glossary: [['Conflation', 'Giữ giá trị mới nhất khi consumer không theo kịp.'], ['Terminal', 'Thao tác bắt đầu tiêu thụ stream, ví dụ collect/toList.']],
  references: [['Android · Kotlin flows', 'https://developer.android.com/kotlin/flow'], ['Kotlin Coroutines · Flow', 'https://kotlinlang.org/docs/flow.html']],
  exercises: [
    ['Đọc hai mã hiệu lực', 'Viết selected nhận Flow<Int>, chỉ lấy số dương, nhân 2 và giữ tối đa hai emissions.',
      'import kotlinx.coroutines.*\nimport kotlinx.coroutines.flow.*\n\nfun main() = runBlocking { println(selected(flowOf(-1, 2, 7, 9)).toList()) }', '[4, 14]',
      'fun selected(source: Flow<Int>): Flow<Int> = source.filter { it > 0 }.map { it * 2 }.take(2)',
      'Đặt take sau filter để giá trị bị loại không chiếm quota.', ['Nguồn còn cold.', 'Không ưu tiên xử lý số âm.', 'Hai kết quả đầu theo thứ tự.']],
    ['Ghép tín hiệu cặp cảm biến', 'Viết differences trả chênh lệch giá trị từng cặp từ hai flow. Không dùng giá trị dư.',
      'import kotlinx.coroutines.*\nimport kotlinx.coroutines.flow.*\n\nfun main() = runBlocking {\n    println(differences(flowOf(7, 9, 10), flowOf(5, 4)).toList())\n}', '[2, 5]',
      'fun differences(left: Flow<Int>, right: Flow<Int>): Flow<Int> = left.zip(right) { a, b -> a - b }',
      'zip khớp mỗi emission một lần và dừng khi một flow không còn cặp.', ['Không đổi thành combine.', 'Bỏ phần dư 10 đúng cam kết.']],
  ],
  interviews: [
    ['Cold Flow hai collect chạy producer mấy lần?', 'Hai lần đối với cold flow builder thông thường, một lần mỗi collection.'],
    ['flowOn ảnh hưởng collector không?', 'Không đổi context downstream. Nó xây ranh giới context cho upstream phía trước.'],
    ['conflate khác collectLatest?', 'Conflate có thể bỏ các giá trị chờ; collectLatest hủy action collector đã bắt đầu khi có giá trị mới.'],
  ],
  quiz: [
    choice('context', '`flowOn(Dispatchers.IO)` đổi ngữ cảnh chạy của phần nào trong chuỗi Flow?', 'flowOn tác động upstream.', [['Các thao tác đứng trước `flowOn` trong chuỗi', 'Collector không đổi.'], ['Mọi thao tác sau `flowOn`, kể cả khối `collect`', 'Không thuộc ranh giới này.']], [0], 'single', undefined, true),
    truth('cold', 'Với cold Flow tạo bằng `flow { ... }`, khối tạo dữ liệu chạy lại cho mỗi lần `collect`.', true, 'Producer tạo theo lượt đến.', 'Muốn dùng chung, xem shareIn/stateIn.'),
    fill('pair', 'Toán tử Flow nào ghép phần tử thứ nhất của hai luồng, rồi ghép phần tử thứ hai, cứ thế tiếp tục? Nhập tên hàm.', ['zip', 'zip()'], '`zip()` ghép theo thứ tự phát và kết thúc khi không thể ghép thêm cặp.'),
    choice('latest', 'Sau khi cả hai Flow đã phát giá trị, bạn muốn tính lại kết quả khi một trong hai Flow phát giá trị mới, dùng giá trị mới nhất của mỗi bên. Chọn toán tử nào?', 'combine dùng latest.', [['combine', 'Đợi giá trị ban đầu rồi cập nhật.'], ['zip', 'Yêu cầu cặp tuần tự.']], [0]),
    choice('pressure', 'Những thao tác nào có thể bỏ qua một giá trị đang chờ hoặc hủy phần xử lý của một giá trị cũ?', 'Conflate và collectLatest có trade-off khác nhau.', [['conflate', 'Bỏ emission trung gian khi chậm.'], ['collectLatest', 'Hủy action trước khi giá trị mới tới.'], ['zip chỉ vì hai luồng', 'zip ghép lượt, không có semantics latest.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-durability', 'Mọi sự kiện đều phải được ghi lại vào sổ cái. Dùng `conflate()` cho luồng sự kiện này có phù hợp không?', 'Không bỏ event bắt buộc.', [['Không, thiết kế hàng đợi/lưu trữ', 'Mỗi event phải được ghi.'], ['Có, chỉ cần state cuối', 'Mất nghiệp vụ từng event.']], [0], 'single', undefined, true),
    truth('retry-context', 'Bên trong `flow { ... }`, bạn có thể dùng `withContext` để đổi ngữ cảnh rồi gọi `emit()` ở ngữ cảnh mới.', false, 'Flow có context preservation contract.', 'Dùng flowOn hoặc channelFlow theo nhu cầu.'),
    fill('retry-combine', 'Toán tử nào dùng giá trị gần nhất của hai Flow để tính kết quả mới mỗi khi một bên phát thêm? Nhập tên hàm.', ['combine', 'combine()'], '`combine()` cần mỗi Flow phát ít nhất một giá trị trước khi có thể tính kết quả đầu tiên.'),
    choice('retry-buffer', 'Khi thêm `buffer` giữa bên phát và bên thu thập Flow, bạn cần cân nhắc điều gì?', 'Queue tốn bộ nhớ và có policy overflow.', [['Tăng khả năng tách upstream/downstream nhưng phải chặn dung lượng', 'Bộ đệm có giá.'], ['Bảo đảm bộ nhớ bằng 0', 'Sai nếu lưu item chờ.']], [0]),
    choice('retry-terminal', 'Ngay sau khi khai báo `flowOf(1, 2).map { it * 2 }` và chưa gọi `collect`, lambda của `map` đã chạy chưa?', 'Chưa có terminal.', [['Chưa', 'Operator intermediate.'], ['Rồi, giống Iterable eager', 'Flow cần collector.']], [0]),
  ],
  cards: [['context', 'flowOn đổi upstream hay downstream?', 'Upstream trước operator.'], ['pair-latest', 'zip khác combine?', 'zip ghép lượt, combine tính từ latest sau khi mỗi nguồn đã có giá trị.']],
})
