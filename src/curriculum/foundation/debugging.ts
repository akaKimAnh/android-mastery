import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const debugging = kotlinLesson({
  id: 'kotlin-debug-and-git', topic: 'debug-git', title: 'Debugging có giả thuyết và Git cơ bản',
  level: 0, module: 'Nền tảng Kotlin', prerequisites: ['kotlin-control-flow', 'kotlin-functions'], minutes: 55,
  overview: 'Biến lỗi thành ca tái hiện nhỏ và lưu bản sửa có thể review hoặc xác định lại bằng lịch sử Git.',
  objectives: ['Viết ca tái hiện và đọc frame hữu ích.', 'Dùng breakpoint, locals và test để bác bỏ giả thuyết.', 'Phân biệt working tree, index và commit.'],
  definitions: [
    ['Reproducer', 'Input, môi trường và thao tác đủ để lỗi xảy ra lặp lại, có observed và expected result.'],
    ['Breakpoint', 'Điểm tạm dừng thực thi giúp đọc locals, frame và luồng trước/sau dòng nghi vấn.'],
    ['Git index', 'Ảnh chụp staged cho commit kế tiếp. Working tree là file đang chỉnh; HEAD thường chỉ commit hiện hành.'],
  ],
  mechanism: [
    'Lấy input nhỏ còn lỗi. Chọn một biến cần quan sát và dự đoán giá trị ở một dòng trước khi chạy debugger. Step over tiến qua lời gọi ở frame hiện tại; step into đi vào lời gọi có thể debug. Với đo hiệu năng, debugger có thể làm sai timing; dùng trace chuyên dụng.',
    'Khi có exception, đọc loại lỗi và message. Tìm frame do ứng dụng sở hữu gần nguyên nhân đầu tiên, đọc cause chain, đối chiếu input. Tránh thay nhiều việc khi chưa làm rõ giả thuyết vì test không chỉ ra đổi nào sửa đúng.',
    'Git workflow cục bộ: git status để xem trạng thái, git diff để đọc thay đổi chưa stage, git add <tệp> để chọn nội dung, git diff --cached để xem patch sắp commit, git commit để tạo snapshot, git log --oneline để đọc lịch sử.',
    'Nếu có lịch sử gồm phiên bản tốt và lỗi, git bisect thu hẹp mốc xuất hiện bằng kiểm lặp một điều kiện trên các revision. Điều kiện ổn định giúp tránh đánh dấu nhầm. Kết thúc bằng git bisect reset để trở lại trạng thái ban đầu. Dùng repo luyện tập riêng khi thử thao tác lịch sử.',
  ],
  examples: [
    ['Tái hiện lỗi nhánh biên', 'Phí phải bằng 0 từ 100 đơn vị; ca 99 và 101 qua, ca 100 sai.',
      `fun fee(total: Int) = if (total > 100) 0 else 10

fun main() {
    for (total in listOf(99, 100, 101)) println(total.toString() + " => " + fee(total))
}`, '99 => 10\n100 => 10\n101 => 0', 'Đây là output của lỗi minh họa. Breakpoint trong fee với total 100 cho thấy điều kiện > bỏ cận. Bản sửa >= cần test quanh cận.'],
    ['Lỗi do toán hạng Int', 'Có báo cáo tỉ lệ luôn 0 với 2/5 dù output được convert sang Double.',
      `fun ratio(used: Int, total: Int) = (used / total).toDouble()

fun main() {
    println(ratio(2, 5))
    println(2.toDouble() / 5)
}`, '0.0\n0.4', 'Step qua biểu thức cho thấy mất phần lẻ trước convert. Gắn test cho 2/5 và xác định chính sách mẫu số 0.'],
  ],
  applications: [
    ['Có lỗi xác định ở một input', 'Viết ca test tái hiện trước, quan sát giá trị tại nhánh đầu sai, rồi sửa nhỏ.', 'Breakpoint hữu ích với luồng đồng bộ. Sự cố concurrency có thể biến mất khi debugger làm đổi timing.'],
    ['Tìm commit bắt đầu regression', 'Dùng bisect khi có good/bad và phép thử có thể chạy trên các mốc.', 'Chi phí checkout và build có thể lớn. Nếu lịch sử ngắn, diff hoặc đọc log có thể nhanh hơn.'],
  ],
  mistakes: [
    ['Sửa nhánh 100 làm ca 101 sai nhưng không phát hiện.', 'Test chỉ kiểm một mẫu đã báo lỗi.', 'Dùng nhóm ranh giới 99, 100, 101 và giá trị xa cận.'],
    ['Commit chứa cả tệp ngoài thay đổi cần sửa.', 'Không xem index trước commit.', 'Đọc status, stage tệp chính xác và xem git diff --cached.'],
  ],
  practices: ['Ghi expected/actual và phiên bản trước khi thử sửa.', 'Dùng test làm điều kiện good/bad xác định.', 'Giữ commit một mục đích và thông điệp mô tả thay đổi hành vi.'],
  summary: ['Debug theo giả thuyết kiểm được, dùng ca hồi quy giữ bằng chứng.', 'Git commit lấy index đã stage, không tự lấy tất cả working tree.'],
  glossary: [['Regression', 'Hành vi trước đây đúng, nay lỗi sau thay đổi.'], ['Frame', 'Một lần gọi trong stack trace, chứa điểm thực thi và biến cục bộ khi debug được.'], ['Bisect', 'Tìm revision đầu có lỗi bằng chia đôi đoạn lịch sử đã thu hẹp.']],
  references: [['Android Studio · Debug your app', 'https://developer.android.com/studio/debug'], ['Git · git-diff', 'https://git-scm.com/docs/git-diff'], ['Git · git-bisect', 'https://git-scm.com/docs/git-bisect']],
  exercises: [
    ['Sửa lỗi đủ điều kiện', 'Viết eligible. Đạt khi score từ 80, score hợp lệ từ 0 tới 100. Chạy ca 79/80/81. Trong repository luyện tập riêng, kiểm git diff rồi stage tệp bài và xem lại git diff --cached trước commit.',
      'fun main() { println(listOf(79, 80, 81).map { eligible(it) }) }', '[false, true, true]',
      'fun eligible(score: Int): Boolean {\n    require(score in 0..100)\n    return score >= 80\n}',
      'Cận 80 phải được nhận. Git diff thường phản ánh unstaged, diff --cached phản ánh patch đã stage.', ['Ca 80 đúng.', 'Thử score ngoài miền.', 'Staged diff chỉ có tệp đúng phạm vi.']],
    ['Đọc exception và chốt output hợp lệ', 'Trong mã cũ, samples[0] làm rỗng bị IndexOutOfBoundsException. Viết firstSample trả -1 khi rỗng; còn lại trả phần tử đầu. Viết commit message nêu trường hợp đã sửa trong repo luyện tập.',
      'fun main() {\n    println(firstSample(emptyList()))\n    println(firstSample(listOf(5, 9)))\n}', '-1\n5',
      'fun firstSample(samples: List<Int>): Int = samples.firstOrNull() ?: -1',
      'firstOrNull biểu diễn rỗng, Elvis áp quy ước. Nếu -1 có thể là dữ liệu mang ý nghĩa khác, cân nhắc trả Int?.', ['Fall back chỉ khi input rỗng.', 'Phần tử đầu đúng với list nhiều phần tử.', 'Thông điệp commit nói về ca input rỗng.']],
  ],
  interviews: [
    ['Tại sao test tái hiện nên có trước khi sửa?', 'Xác minh lỗi thật sự quan sát được và giúp phân biệt bản sửa với giả thuyết sai.'],
    ['git diff khác git diff --cached?', 'Mặc định git diff so working tree với index. --cached so index với HEAD.'],
    ['Điều gì làm git bisect kém tin cậy?', 'Test flaky, revision trung gian không build hoặc điều kiện good/bad thay đổi. Có thể cần skip mốc không thể xác định.'],
  ],
  quiz: [
    choice('stage', 'Tập nội dung đưa vào commit mặc định đến từ đâu?', 'Git tạo tree từ index đã stage.', [['Index', 'Staged snapshot.'], ['Mọi file đang mở', 'Editor không quyết định Git commit.']], [0], 'single', undefined, true),
    truth('breakpoint', 'Breakpoint cho phép kiểm tra giá trị local khi tạm dừng ở frame phù hợp.', true, 'Debugger trình bày state quan sát tại frame.', 'Cần build và symbols phù hợp để đọc chính xác.'),
    fill('staged-diff', 'Điền cờ của git diff để xem staged patch theo cú pháp đã học.', '--cached', 'git diff --cached so index với HEAD.'),
    choice('minimal', 'Chọn ca bắt lỗi > 100 thay vì >= 100.', 'Đầu vào đúng cận là nơi hai toán tử khác.', [['100', 'Bằng cận.'], ['101', 'Cả hai cùng true.']], [0]),
    choice('bisect', 'Để bisect đáng tin cần điều gì?', 'Cần biên good/bad và tiêu chí ổn định.', [['Một commit known good và known bad', 'Đặt khoảng tìm.'], ['Ca test tái hiện ổn định', 'Đánh dấu chính xác từng revision.'], ['Phải force push sau mỗi bước', 'Bisect là thao tác chẩn đoán cục bộ.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-index', 'Tệp đã sửa nhưng chưa git add xuất hiện ở đâu?', 'Sửa file thuộc working tree, chưa vào index.', [['Unstaged changes', 'git diff mặc định cho thấy patch.'], ['Commit mới ngay lập tức', 'Chưa có snapshot commit.']], [0], 'single', undefined, true),
    truth('retry-debug-timing', 'Tạm dừng ở breakpoint có thể làm đổi timing của lỗi concurrency.', true, 'Debugger tác động lịch chạy.', 'Tái hiện không thấy lỗi với debugger chưa chứng minh lỗi biến mất.'),
    fill('retry-lifecycle', 'Điền subcommand git để quay lại nơi bắt đầu sau bisect, gồm hai từ sau git.', 'bisect reset', 'Kết thúc trạng thái bisect và quay lại mốc ban đầu.'),
    choice('retry-observe', 'Chọn bước đầu khi lỗi null chỉ xảy ra ở một payload.', 'Ghi payload tối thiểu và trạng thái expected/actual.', [['Tạo reproducer dùng dữ liệu thử tương đương', 'Giữ điều kiện lỗi và hạn chế dữ liệu nhạy cảm.'], ['Đổi nhiều tầng rồi xem còn crash không', 'Không phân biệt được giả thuyết.']], [0]),
    choice('retry-stack', 'Sau exception, frame nào nên xem sớm?', 'Tìm frame ứng dụng ở gần nguyên nhân.', [['Frame ứng dụng liên quan và cause chain', 'Chỉ ra input và đường gọi.'], ['Luôn một frame cuối cùng bất kể nguyên nhân', 'Có thể chỉ là hạ tầng gọi hoặc runtime.']], [0]),
  ],
  cards: [['git-index', 'Xem staged patch với lệnh nào?', 'git diff --cached.'], ['reproduce', 'Ca tái hiện tối thiểu cần gì?', 'Input, thao tác, môi trường, observed và expected result.']],
})
