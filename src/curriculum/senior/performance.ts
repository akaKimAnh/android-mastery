import { choice, fill, kotlinLesson, truth } from '../kotlin.ts'

export const performance = kotlinLesson({
  id: 'android-performance-evidence', topic: 'performance', title: 'Đo tốc độ khởi động, giật khung hình và rò rỉ bộ nhớ',
  level: 4, module: 'Hiệu năng và độ tin cậy', prerequisites: ['android-testing-behavior', 'android-compose-stability-snapshots', 'jvm-stack-heap'], minutes: 75,
  overview: 'Biến nhận xét ‘ứng dụng chậm’ thành phép đo có thể lặp lại. Dùng trace tìm chỗ nghẽn rồi đo lại với cùng điều kiện.',
  assumptions: 'Dữ liệu số trong ví dụ là fixture học tập. Benchmark app thực hiện trên build gần release, thiết bị và startup/compilation mode được ghi rõ.',
  objectives: ['Phân biệt startup TTID/TTFD, jank, ANR và leak.', 'Chọn System Trace, heap dump hoặc Macrobenchmark.', 'Kiểm Baseline Profiles cùng một kịch bản A/B và tail metrics.'],
  definitions: [
    ['Startup', 'TTID là thời gian đến hiển thị ban đầu, TTFD đến khi app báo nội dung đầy đủ có thể dùng. Cold/warm/hot là điều kiện đo cần ghi rõ.'],
    ['Jank và ANR', 'Jank là frame trễ so deadline; ANR là app/component không phản hồi trong thời hạn hệ thống áp dụng. Không dùng một ngưỡng duy nhất cho mọi loại ANR.'],
    ['Baseline Profiles', 'Mô tả các code path quan trọng để ART có thể tối ưu ahead-of-time. Nó không tự sửa nghẽn I/O hay lock.'],
  ],
  mechanism: [
    'Bắt đầu từ câu hỏi cụ thể: cold start chậm, scroll bỏ frame, treo input hay memory tăng sau navigate nhiều vòng? Chọn metric tương ứng. Startup dùng TTID/TTFD, jank dùng frame timelines và deadline theo refresh rate, leak dùng retained graph qua nhiều vòng, ANR đọc trace và dependency waits.',
    'Dùng Macrobenchmark cho startup hoặc hành trình app. Cố định build type, cùng device, API, refresh rate, dữ liệu/cache, compilation mode và số lần lặp. Trace xác định main thread có bận CPU, block lock/I/O, hay đang chờ Binder/render GPU. Đừng suy ngược nguyên nhân chỉ từ median.',
    'Report đầy đủ bản phân phối như p50/p95 và sample count. Khi chuyển init sang muộn, đo thao tác đầu tiếp sau startup để tránh chỉ dời chi phí. Khi đo memory, kiểm đường giữ root của Activity sau nhiều vòng và phân biệt cache hợp lệ, giữ tạm và tăng không giới hạn.',
    'Tạo Baseline Profile từ hành trình phổ biến như launch/scroll/navigation, đóng gói profile và so có/không profile theo compilation mode. Startup Profile còn hỗ trợ tối ưu layout DEX lúc build và có mục đích riêng. Không hứa một tỷ lệ tốc độ chung.',
  ],
  examples: [
    ['Tính p95 theo nearest rank', 'Fixture millisecond không phải số đo thiết bị.',
      `import kotlin.math.ceil

fun percentile(samples: List<Int>, fraction: Double): Int {
    require(samples.isNotEmpty() && fraction > 0 && fraction <= 1)
    val values = samples.sorted()
    return values[ceil(fraction * values.size).toInt() - 1]
}

fun main() {
    val samples = listOf(81, 95, 93, 190, 87)
    println(percentile(samples, 0.50))
    println(percentile(samples, 0.95))
}`, '93\n190',
      'Với 5 mẫu, nearest-rank p95 là mẫu cao nhất. Phải ghi sample size, không diễn giải tail nhỏ như số đo mạnh.'],
    ['Đánh dấu đoạn parse trong System Trace', 'Đặt helper trong mô-đun Android minSdk 18+, name ngắn và không chứa dữ liệu nhạy cảm.',
      `import android.os.Trace

fun <T> tracedParse(block: () -> T): T {
    Trace.beginSection("Parse catalog")
    try {
        return block()
    } finally {
        Trace.endSection()
    }
}`, 'Trace có section Parse catalog kể cả block ném lỗi; thời gian quan sát là số đo của lần chạy tương ứng.',
      'Đặt begin/end trên cùng thread. Không dùng wrapper đồng bộ này để bao qua suspension chuyển thread.', 'android'],
  ],
  applications: [
    ['Cold start theo bản phát hành', 'Macrobenchmark lặp kịch bản với StartupTimingMetric; chọn compilation mode đúng câu hỏi profile.', 'Thiết bị/thời gian đo có chi phí; chạy đại diện và đối chiếu chỉ số production khi có.'],
    ['Memory tăng sau nhiều lần mở màn hình', 'So heap dumps sau cùng một kịch bản, tìm retained instances và đường GC roots.', 'Dump có thể tác động runtime và chứa data; dùng dữ liệu thử và loại data nhạy cảm.'],
  ],
  mistakes: [
    ['So startup debug emulator với release điện thoại.', 'Nhiều biến thay đổi cùng lúc.', 'Cùng hardware/config/release, đổi một giả thuyết rồi đo lại.'],
    ['Giữ baseline profile nhưng CPU chờ I/O vẫn lâu.', 'Profile chủ yếu tối ưu code execution các path được chọn.', 'Trace và sửa dependency blocking hoặc scheduling.'],
  ],
  practices: ['Ghi mode, thiết bị, dataset, build ID và số vòng.', 'Dùng metric riêng cho startup và tương tác sau startup.', 'Xác minh release có profile đúng hành trình.'],
  summary: ['Đo đúng hiện tượng trước khi sửa.', 'Trace giải thích phần việc; benchmark đo thay đổi. Profiles cần A/B theo kịch bản.'],
  glossary: [['TTID', 'Time to initial display.'], ['TTFD', 'Time to full display.',], ['Retained object', 'Object còn reachable sau khi vòng đời mà bạn kỳ vọng đã kết thúc.']],
  references: [['Android App startup time', 'https://developer.android.com/topic/performance/issues/launch-time'], ['Android Write a Macrobenchmark', 'https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview'], ['Android Baseline Profiles', 'https://developer.android.com/topic/performance/baselineprofiles/overview'], ['Android ANRs', 'https://developer.android.com/topic/performance/issues/anr']],
  exercises: [
    ['Đếm frame vượt deadline fixture', 'Viết missed đếm duration lớn hơn budget, lấy budget là input để biểu diễn thiết bị/kịch bản khác.',
      'fun main() {\n    println(missed(listOf(8, 17, 19, 5), 16))\n    println(missed(listOf(8, 17, 19, 5), 20))\n}', '2\n0',
      'fun missed(samples: List<Int>, budget: Int): Int = samples.count { it > budget }',
      'Fixture minh họa ảnh hưởng của deadline, không tái hiện toàn bộ FrameTimeline. Dùng actual frame deadlines khi profile.', ['Cận bằng budget không tính trễ theo đề.', 'Budget truyền vào.']],
    ['Tách cải thiện p50 và tail', 'Viết median cho list dương không rỗng; với len chẵn trả trung bình Double không overflow Int.',
      'fun main() {\n    println(median(listOf(80, 90, 180)))\n    println(median(listOf(100, 120)))\n}', '90.0\n110.0',
      'fun median(items: List<Int>): Double {\n    require(items.isNotEmpty())\n    val sorted = items.sorted()\n    val mid = sorted.size / 2\n    return if (sorted.size % 2 == 1) sorted[mid].toDouble() else (sorted[mid - 1].toLong() + sorted[mid]) / 2.0\n}',
      'Median không phản ánh toàn bộ phần đuôi của phân bố. Khi so build, ghi thêm p95 hoặc chỉ số tương đương và số mẫu.', ['Đúng len chẵn và lẻ.', 'Không mất phần lẻ.', 'Reject rỗng.']],
  ],
  interviews: [
    ['TTID cải thiện nhưng TTFD xấu hơn vì sao?', 'Chuyển công việc đến sau frame đầu có thể dời lag tới lúc dữ liệu thật render.'],
    ['Phân biệt jank và ANR khi đo?', 'Jank theo frame deadline; ANR theo hệ thống phát hiện không phản hồi. Timing và tooling khác nhau.'],
    ['Baseline Profile có thay việc phân tích trace?', 'Không. Profile tối ưu code path chọn trước; I/O/lock và workload không hợp lý vẫn cần phân tích.'],
  ],
  quiz: [
    choice('setup', 'Cần giữ những điều kiện nào giống nhau để so kết quả benchmark trước và sau thay đổi?', 'Giữ các biến ngoài cố định.', [['Cùng thiết bị/build mode/kịch bản', 'Cô lập tác động.'], ['So emulator debug và device release', 'Nhiều yếu tố nhiễu.']], [0], 'single', undefined, true),
    truth('profile-io', 'Baseline Profiles tự loại bỏ mọi thao tác mạng chạy trên luồng chính.', false, 'Profile không đổi architecture công việc.', 'Trace xác định nghẽn và dời việc phù hợp.'),
    fill('fully', 'Tên viết tắt của chỉ số đo thời gian đến khi màn hình hiển thị đầy đủ nội dung là gì?', 'TTFD', 'TTFD là Time to Full Display.', true),
    choice('leak', 'Sau khi bấm Quay lại nhiều lần, bạn nghi ứng dụng vẫn giữ các `Activity` đáng lẽ đã được giải phóng. Nên điều tra bằng gì?', 'Heap graph giúp tìm retained paths.', [['Heap dump và GC roots', 'Kiểm đường giữ.'], ['Chỉ một startup time', 'Không quan sát memory retain.']], [0]),
    choice('tails', 'Ngoài trung vị, nên ghi thêm những thông tin nào để người đọc hiểu số liệu benchmark?', 'Tail và kịch bản giúp đọc kết quả.', [['p95', 'Thể hiện phần đuôi.'], ['Sample count và điều kiện', 'Giúp so sánh.'], ['Một số đẹp từ một lần run', 'Không đủ.']], [0, 1], 'multiple'),
  ],
  retry: [
    choice('retry-improve', 'Khung hình đầu xuất hiện nhanh hơn nhưng lần bấm nút đầu tiên chậm hơn. Bạn nên đo thêm điều gì?', 'Đo cả hành trình tiếp sau startup.', [['Đo first interaction và trace việc bị dời', 'Kiểm trade-off.'], ['Chỉ báo TTID', 'Ẩn vấn đề trải nghiệm.']], [0], 'single', undefined, true),
    truth('retry-frame', 'Hạn hoàn tất từng frame phụ thuộc vào màn hình và lịch hiển thị, vì vậy không có một mốc cố định cho mọi thiết bị.', true, 'Tốc độ làm tươi khác nhau.', 'Dùng frame metrics đúng runtime.'),
    fill('retry-initial', 'Tên viết tắt của chỉ số đo thời gian đến khung hình đầu tiên là gì?', 'TTID', 'TTID là Time to Initial Display.', true),
    choice('retry-uncaught', 'Khi điều tra ANR, bạn thấy luồng chính chờ khóa. Nên xem thêm bằng chứng gì để xác định luồng đang giữ khóa?', 'Tìm owner lock và dependency chain.', [['Trace threads liên quan', 'Xác định nguyên nhân.'], ['Chỉ đo layout recomposition', 'Không đủ cho blocking chain.']], [0]),
    choice('retry-profile', 'Một luồng thao tác quan trọng mới được thêm vào ứng dụng và chưa có trong Baseline Profile. Nên kiểm tra ra sao?', 'Profile phải đại diện hành trình.', [['Sinh profile cho hành trình mới và benchmark', 'Đo hiệu ứng thật.'], ['Giả định profile cũ tự bao phủ mọi path', 'Không có bảo đảm.']], [0]),
  ],
  cards: [['measure', 'TTID, TTFD và first interaction khác nhau ở đâu?', 'Frame đầu, nội dung đầy đủ, và khả năng phản hồi thao tác đầu.'], ['profile', 'Baseline Profile giúp gì?', 'AOT/profile guided compilation cho code paths chọn; vẫn cần đo I/O và layout.']],
})
