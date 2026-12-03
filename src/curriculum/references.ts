import type { Lesson } from './schema.ts'

export const references = {
  id: 'kotlin-references',
  track: 'android',
  topic: 'references',
  title: 'Tham chiếu và định danh đối tượng',
  level: 0,
  module: 'Nền tảng Kotlin',
  prerequisites: [],
  minutes: 40,
  overview: 'Hai biến có thể trỏ tới cùng một đối tượng. Khi màn hình sửa một bản nháp mà danh sách bên ngoài đổi theo, hãy xác định nơi các tham chiếu bắt đầu dùng chung dữ liệu.',
  assumptions: 'Ví dụ được kiểm tra với Kotlin/JVM 2.3.10 và thư viện chuẩn, không cần Android SDK. Dùng lớp và danh sách để quan sát định danh; không suy ra địa chỉ bộ nhớ từ kết quả của toán tử ===.',
  objectives: [
    'Vẽ được quan hệ giữa biến, thuộc tính và đối tượng sau phép gán hoặc gọi hàm.',
    'Dự đoán chỗ nào thay đổi khi ghi vào đối tượng so với gán lại biến.',
    'Chọn giữa chia sẻ tham chiếu, sao chép container và sao chép phần tử theo quyền sở hữu.',
  ],
  definitions: [
    { term: 'Reference', meaning: 'Giá trị cho phép truy cập một đối tượng. Nhiều biến hoặc thuộc tính có thể giữ giá trị tham chiếu tới cùng một đối tượng.' },
    { term: 'Object identity', meaning: 'Định danh của một đối tượng cụ thể trong quá trình chạy. So sánh hai tham chiếu đối tượng bằng === để kiểm tra chúng có trỏ đến cùng đối tượng hay không.' },
    { term: 'Aliasing', meaning: 'Nhiều đường truy cập cùng một đối tượng. Việc sửa trạng thái quan sát được qua các alias khác.' },
  ],
  mechanism: [
    'Hãy vẽ một ô cho mỗi biến và hộp cho mỗi đối tượng. Khi chạy val second = first, vẽ một mũi tên từ second tới hộp mà first đang trỏ tới. Phép gán sao chép giá trị tham chiếu chứ không gọi constructor của đối tượng.',
    'Với second.count += 1, trước hết đọc giá trị count qua second rồi ghi kết quả trở lại hộp. Với second = Counter(0), chỉ đổi mũi tên ở ô second. Điểm mà toán tử gán cập nhật quyết định tác động của câu lệnh.',
    'Tham số hàm nhận giá trị tham chiếu của đối số. Một hàm nhận MutableList có thể sửa list của caller qua tham chiếu đó. Hàm vẫn chỉ có các biến cục bộ của chính nó; gán một biến cục bộ sang list khác không đổi biến của caller.',
    'Khi hai wrapper có thuộc tính trỏ tới cùng container, tạo wrapper mới chỉ tách lớp ngoài. Nếu phần tử trong container cũng khả biến, sao chép container vẫn để lại alias ở tầng phần tử. Dừng sao chép ở ranh giới nơi trạng thái còn được phép chia sẻ.',
  ],
  diagram: {
    caption: 'Quan hệ tham chiếu trong ví dụ Counter',
    headers: ['Thao tác', 'original trỏ tới', 'alias trỏ tới'],
    rows: [
      { state: 'Sau khi gán alias = original', first: 'Counter A, count = 2', second: 'Counter A, count = 2' },
      { state: 'Sau khi tăng alias.count', first: 'Counter A, count = 5', second: 'Counter A, count = 5' },
      { state: 'Sau khi gán alias = Counter(10)', first: 'Counter A, count = 5', second: 'Counter B, count = 10' },
    ],
  },
  examples: [
    {
      title: 'Sửa đối tượng và gán lại biến',
      mode: 'kotlin-jvm',
      context: 'Chạy chương trình JVM này để phân biệt thay đổi thuộc tính và thay đổi tham chiếu. Dự đoán hai lần in trước khi chạy.',
      code: 'class Counter(var count: Int)\n\nfun main() {\n    val original = Counter(2)\n    var alias = original\n    alias.count += 3\n    println(original.count)\n\n    alias = Counter(10)\n    println(original === alias)\n    println(original.count)\n}',
      output: '5\nfalse\n5',
      explanation: 'Lần tăng cập nhật đối tượng mà cả hai biến nhìn thấy. Gán Counter(10) làm alias trỏ sang đối tượng mới. original giữ Counter đã có count bằng 5. val chỉ cố định tham chiếu ở biến original, nên original.count vẫn có thể thay đổi.',
    },
    {
      title: 'Tách list của màn hình chỉnh sửa',
      mode: 'kotlin-jvm',
      context: 'Màn hình tạo bản nháp từ giỏ hàng để người dùng có thể bỏ thay đổi. Mỗi dòng có số lượng khả biến.',
      code: 'data class Line(val sku: String, var quantity: Int)\n\nfun main() {\n    val saved = mutableListOf(Line("A", 1))\n    val draft = saved.toMutableList()\n    draft.add(Line("B", 1))\n    draft[0].quantity = 4\n    println(saved.size)\n    println(saved[0].quantity)\n\n    val isolated = saved.map { it.copy() }.toMutableList()\n    isolated[0].quantity = 7\n    println(saved[0].quantity)\n}',
      output: '1\n4\n4',
      explanation: 'toMutableList tạo container khác nhưng giữ các phần tử. Thêm B chỉ thay đổi draft, còn sửa dòng A tác động lên Line dùng chung. map và copy tách từng Line, đủ với kiểu này vì hai trường là String và Int. Nếu Line có nested MutableList, copy vẫn chia sẻ list lồng đó.',
    },
  ],
  applications: [
    { case: 'Bản nháp có thể hủy', choice: 'Cô lập phần có thể sửa, hoặc dùng model bất biến và tạo giá trị mới khi chỉnh sửa.', tradeoff: 'Tạo bản sao tốn bộ nhớ theo phần dữ liệu được sao chép; model bất biến buộc thay phần tử/upstream state khi cập nhật nhưng giúp kiểm soát quan sát thay đổi.' },
    { case: 'Giữ chung tài nguyên có vòng đời rõ ràng', choice: 'Chia sẻ tham chiếu tới cùng đối tượng khi caller và callee cùng cần tài nguyên đó và quyền ghi rõ ràng.', tradeoff: 'Ít cấp phát hơn. Nhiều writer tạo coupling, làm việc theo dõi thay đổi và kiểm thử khó hơn.' },
    { case: 'So sánh dữ liệu từ API với UI state', choice: 'So sánh nội dung theo contract bằng == nếu cần xác định dữ liệu có đổi. Dùng === trong test để xác minh bản nháp đã tách đúng đối tượng.', tradeoff: 'Structural equality có thể phụ thuộc số phần tử. === chỉ trả lời câu hỏi về định danh.' },
  ],
  mistakes: [
    { symptom: 'Bấm Hủy nhưng dữ liệu đã lưu đổi theo bản nháp.', cause: 'draft và saved chia sẻ list hoặc phần tử.', fix: 'Viết test sửa bản nháp, sau đó kiểm tra saved giữ nguyên. Dùng === tại từng tầng để xác định biên cần tách.' },
    { symptom: 'Đổi var thành val nhưng dữ liệu vẫn đổi từ nơi khác.', cause: 'val giới hạn gán lại biến. Đối tượng ở đầu tham chiếu vẫn có API ghi.', fix: 'Giới hạn quyền ghi ở chủ sở hữu và thiết kế cả phần tử lồng theo đúng yêu cầu bất biến.' },
    { symptom: 'Một List read-only đổi kích thước dù UI không gọi add.', cause: 'Một alias MutableList của cùng list sửa cấu trúc lúc UI đang giữ tham chiếu.', fix: 'Tạo snapshot container tại biên xuất bản state và kiểm tra quyền sửa các phần tử.' },
  ],
  practices: [
    'Ghi rõ ai sở hữu dữ liệu, ai được sửa và thời điểm công bố snapshot.',
    'Khi kiểm tra bản sao, vừa kiểm tra kết quả theo nội dung vừa thay đổi bản sao để thử khả năng cô lập.',
    'Đọc khai báo ở từng tầng trước khi chọn copy. Với data class, đọc cả kiểu của các thuộc tính trong primary constructor.',
  ],
  summary: [
    'Phép gán tham chiếu để lại alias. Sửa thuộc tính đi theo alias đến đối tượng.',
    'Gán lại biến làm biến đó trỏ sang nơi khác, trong khi các biến còn lại giữ tham chiếu cũ.',
    'Sao chép list chỉ tách container. Muốn cô lập toàn bộ đường ghi phải kiểm tra cả phần tử và thuộc tính lồng.',
  ],
  glossary: [
    { term: 'Snapshot', meaning: 'Dữ liệu thể hiện trạng thái tại một thời điểm, được bảo vệ khỏi các cập nhật sau thời điểm đó trong phạm vi contract.' },
    { term: 'Shallow copy', meaning: 'Sao chép lớp ngoài và giữ các tham chiếu lồng.' },
    { term: 'Read-only interface', meaning: 'Interface chỉ cung cấp thao tác đọc cho caller; trạng thái bên dưới vẫn có thể đổi qua alias có quyền ghi.' },
  ],
  references: [
    { title: 'Kotlin Documentation · Equality', url: 'https://kotlinlang.org/docs/equality.html' },
    { title: 'Kotlin Documentation · Data classes', url: 'https://kotlinlang.org/docs/data-classes.html' },
    { title: 'Kotlin Documentation · Collections overview', url: 'https://kotlinlang.org/docs/collections-overview.html' },
    { title: 'Kotlin Standard Library · toMutableList', url: 'https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/to-mutable-list.html' },
  ],
  exercises: [
    {
      title: 'Bản nháp lịch làm việc',
      mode: 'kotlin-jvm',
      task: 'Tạo hàm makeDraft sao cho thêm ca hoặc sửa số giờ trong bản nháp không thay đổi lịch gốc. Dùng đúng kiểu Shift trong đề.',
      starter: 'data class Shift(val day: String, var hours: Int)\n\nfun main() {\n    val saved = mutableListOf(Shift("Mon", 8))\n    val draft = makeDraft(saved)\n    draft[0].hours = 6\n    draft.add(Shift("Tue", 4))\n    println(saved.map { it.hours })\n    println(draft.map { it.hours })\n}',
      expected: '[8]\n[6, 4]',
      solution: 'fun makeDraft(saved: List<Shift>): MutableList<Shift> =\n    saved.map { it.copy() }.toMutableList()',
      explanation: 'Ghép hàm với mã khởi đầu. map tạo Shift riêng cho từng phần tử; toMutableList cho phép thêm/bớt ca. Không có thuộc tính khả biến lồng trong Shift cần sao chép thêm.',
      rubric: ['Danh sách saved giữ đúng một ca 8 giờ.', 'Mỗi Shift tương ứng có định danh khác nhau.', 'Hàm cũng chấp nhận và xử lý lịch rỗng.'],
    },
    {
      title: 'Quan sát biến và đối tượng của trạm đo',
      mode: 'kotlin-jvm',
      task: 'Viết hàm record vừa ghi giá trị mới vào trạm hiện tại, vừa trả về trạm thay thế có số đo bằng 0. Kiểm tra trạng thái qua cả alias cũ và biến current mới.',
      starter: 'class Station(var value: Int)\n\nfun main() {\n    var current = Station(12)\n    val observer = current\n    current = record(current, 17)\n    println(observer.value)\n    println(current.value)\n    println(observer === current)\n}',
      expected: '17\n0\nfalse',
      solution: 'fun record(station: Station, value: Int): Station {\n    station.value = value\n    return Station(0)\n}',
      explanation: 'Ghép hàm với mã khởi đầu. record nhận tham chiếu tới trạm cũ và ghi lên nó. Caller gán biến current bằng đối tượng mới. observer giữ tham chiếu tới trạm đã nhận số đo 17.',
      rubric: ['Trạm cũ có số đo bằng tham số được truyền.', 'Trạm mới có số đo 0 và khác định danh.', 'Giải thích vai trò của phép gán current ở caller.'],
    },
  ],
  interviews: [
    { question: 'val list: List<T> có bảo đảm dữ liệu bất biến không?', answer: 'val cố định ô biến và List chỉ cho quyền đọc ở nơi có tham chiếu này. Nếu backing collection hoặc phần tử còn alias ghi được, nội dung vẫn thay đổi. Muốn snapshot cần tách biên ghi và kiểm tra cả phần tử.' },
    { question: 'Khi nào copy() của data class đủ để tạo bản nháp?', answer: 'Khi các thuộc tính dùng chung đều bất biến, hoặc contract cho phép chia sẻ chúng. Với MutableList của object khả biến, xem xét sao chép cả container và phần tử sẽ bị sửa.' },
    { question: 'Bạn kiểm thử màn hình chỉnh sửa để bắt lỗi aliasing thế nào?', answer: 'Tạo saved có phần tử lồng, tạo draft, sửa trường lồng lẫn cấu trúc list rồi chạy luồng hủy. Kiểm tra saved giữ nguyên theo nội dung. Nếu thất bại, kiểm tra === tại từng tầng để tìm alias.' },
  ],
  quiz: [
    { id: 'assign', kind: 'single', critical: true, prompt: 'val b = a với a là Counter khả biến tạo ra điều gì?', correct: ['alias'], explanation: 'Phép gán giữ giá trị tham chiếu đến cùng Counter.', options: [
      { id: 'alias', label: 'Một biến thứ hai trỏ cùng Counter', feedback: 'Hai biến có chung đích.' },
      { id: 'copy', label: 'Một Counter có nội dung giống hệt', feedback: 'Phép gán không gọi constructor hay copy().' },
      { id: 'freeze', label: 'Một Counter bị khóa ghi', feedback: 'val chỉ giới hạn gán lại biến b.' },
    ] },
    { id: 'rebind', kind: 'output', prompt: 'Chương trình in gì?', code: 'class Box(var n: Int)\nval a = Box(2)\nvar b = a\nb = Box(9)\nprintln(a.n)', correct: ['two'], explanation: 'Gán lại b không sửa box mà a giữ.', options: [
      { id: 'two', label: '2', feedback: 'a vẫn trỏ tới Box(2).' },
      { id: 'nine', label: '9', feedback: '9 thuộc Box mới của b.' },
    ] },
    { id: 'readonly', kind: 'boolean', prompt: 'Gán MutableList vào biến có kiểu List luôn tạo snapshot.', correct: ['false'], explanation: 'Việc dùng một kiểu read-only vẫn giữ nguyên tham chiếu.', options: [
      { id: 'true', label: 'Đúng', feedback: 'Kiểu tĩnh chỉ thay đổi API khả dụng.' },
      { id: 'false', label: 'Sai', feedback: 'Alias MutableList có thể ghi lên đối tượng đó.' },
    ] },
    { id: 'copy-list', kind: 'multiple', prompt: 'Với val b = a.toMutableList() và phần tử của a là MutableBox, chọn mọi phát biểu đúng.', correct: ['separate', 'alias'], explanation: 'Container đã tách, phần tử vẫn được chia sẻ.', options: [
      { id: 'separate', label: 'Thêm phần tử vào b không làm a tăng kích thước', feedback: 'Cấu trúc list có biên riêng.' },
      { id: 'alias', label: 'Sửa b[0].n có thể đổi giá trị đọc qua a[0]', feedback: 'Hai list dùng cùng đối tượng phần tử.' },
      { id: 'deep', label: 'Mỗi MutableBox trong b đều là bản sao mới', feedback: 'toMutableList không gọi constructor của phần tử.' },
    ] },
    { id: 'identity', kind: 'fill', prompt: 'Điền toán tử Kotlin kiểm tra hai tham chiếu trỏ cùng đối tượng.', accepted: ['==='], explanation: '=== kiểm tra định danh. == gọi cơ chế equality theo nội dung của kiểu.' },
  ],
  retry: [
    { id: 'retry-val', kind: 'boolean', critical: true, prompt: 'Nếu val a = Counter(1) và val b = a, thao tác b.count++ được phép khi count là public var.', correct: ['true'], explanation: 'Sửa thuộc tính khác với gán lại biến.', options: [
      { id: 'true', label: 'Đúng', feedback: 'count có setter và đối tượng vẫn có thể sửa.' },
      { id: 'false', label: 'Sai', feedback: 'val không ngăn gọi setter của đối tượng.' },
    ] },
    { id: 'retry-output', kind: 'output', prompt: 'Dự đoán hai giá trị theo thứ tự.', code: 'class Box(var n: Int)\nvar a = Box(2)\nval b = a\na = Box(3)\nb.n++\nprintln(a.n)\nprintln(b.n)', correct: ['both-three'], explanation: 'a trỏ sang Box(3); b tăng Box cũ từ 2 lên 3.', options: [
      { id: 'both-three', label: '3 rồi 3', feedback: 'Hai đối tượng có thể có cùng nội dung.' },
      { id: 'four', label: '4 rồi 4', feedback: 'Gán lại a đã tách hai tham chiếu.' },
    ] },
    { id: 'retry-snapshot', kind: 'single', prompt: 'Phần tử là String. Cần một danh sách có thể thêm/xóa độc lập với danh sách gốc. Chọn cách đơn giản nhất.', correct: ['list'], explanation: 'Sao chép container đủ vì String bất biến.', options: [
      { id: 'list', label: 'original.toMutableList()', feedback: 'Cấu trúc mới có thao tác thêm/xóa độc lập.' },
      { id: 'typed', label: 'val draft: List<String> = original', feedback: 'Gán kiểu List vẫn chia sẻ container.' },
      { id: 'same', label: 'val draft = original', feedback: 'draft là alias của original.' },
    ] },
    { id: 'retry-copy', kind: 'multiple', prompt: 'Invoice là data class có thuộc tính lines: MutableList<Line>. Sau invoice.copy(), chọn mọi phát biểu đúng.', correct: ['invoice', 'lines'], explanation: 'Wrapper mới giữ giá trị thuộc tính từ wrapper gốc.', options: [
      { id: 'invoice', label: 'Hai Invoice có định danh khác nhau', feedback: 'copy tạo wrapper mới.' },
      { id: 'lines', label: 'Hai Invoice chia sẻ lines', feedback: 'Thuộc tính lines được gán theo giá trị tham chiếu.' },
      { id: 'immutable', label: 'Chỉ Invoice mới sửa được lines', feedback: 'Cả hai tham chiếu đều có quyền gọi API của MutableList.' },
    ] },
    { id: 'retry-operator', kind: 'fill', prompt: 'Điền toán tử kiểm tra structural equality trong Kotlin.', accepted: ['=='], explanation: '== so sánh theo quy tắc equality của kiểu. === kiểm tra định danh.' },
  ],
  cards: [
    { id: 'alias', prompt: 'Sau val b = a, phân biệt b.value = 2 với việc gán lại biến a.', answer: 'Ghi value cập nhật đối tượng chung. Gán lại a đổi tham chiếu của a, còn b giữ tham chiếu cũ.' },
    { id: 'snapshot', prompt: 'Sau list.toMutableList(), phần nào có thể vẫn dùng chung?', answer: 'Container tách riêng. Nếu phần tử là đối tượng, tham chiếu phần tử vẫn dùng chung.' },
    { id: 'val', prompt: 'val và immutable khác nhau ở đâu?', answer: 'val cố định tham chiếu tại một biến. Immutability là đặc tính trạng thái của đối tượng và phần dữ liệu lồng thuộc contract.' },
  ],
} satisfies Lesson
