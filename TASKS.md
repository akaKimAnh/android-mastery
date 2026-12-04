# Android Mastery

## Phạm vi và quyết định

Đã đọc toàn bộ [AGENTS.md](AGENTS.md) và [ANDROID_SPEC.md](ANDROID_SPEC.md). Đặc tả là căn cứ cho bản phát hành tiếng Việt.

- Website tĩnh React, TypeScript, Vite, Tailwind với hash routing và URL tài nguyên tương đối. Các mô-đun nội dung, chấm điểm, ôn tập, lưu trữ và UI có ranh giới riêng.
- Tiến độ, bài làm, bookmark, ghi chú, cấu hình và thẻ ôn lưu trong IndexedDB có phiên bản; backup JSON kiểm tra cấu trúc trước khi ghi một transaction. Hiện lỗi nếu dữ liệu chưa lưu được.
- Quiz chấm theo đáp án xác định. Mức mastery mặc định 80%, yêu cầu sửa câu hỏi về hiểu lầm trọng yếu. Bài lập trình có lời giải, đầu ra và rubric tự chấm.
- Lịch ôn theo ngày lịch địa phương với 1, 3, 7, 14, 30 ngày, quay về 1 ngày khi trả lời sai. Kiểm tra giao tháng/năm và chuyển DST. Thẻ ôn chỉ được tạo sau mastery.
- PWA cache toàn bộ artifact xuất bản cùng origin. Cache theo build, cập nhật bằng xác nhận tải lại. GitHub Pages dùng workflow chạy kiểm tra, build và upload artifact. Việc đẩy mã và phát hành công khai cần quyền riêng theo AGENTS.md.
- Mọi cấp có thể truy cập trực tiếp trên lộ trình. Bài tham chiếu Kotlin được triển khai trước để nghiệm thu cấu trúc bài và luồng học trước khi mở rộng giáo trình.

## Kế hoạch và bằng chứng nghiệm thu

| Mốc | Phạm vi | Cách xác minh |
| --- | --- | --- |
| 1. Nền tảng | Kiểm kê, kiến trúc, schema, ma trận lộ trình L0–L6, giao diện tiếng Việt, responsive, điều hướng tĩnh | Kiểm tra schema và ID/prerequisite; lint, typecheck và build; điều hướng bằng bàn phím và đường dẫn con |
| 2. Luồng học hoàn chỉnh cho một bài | Reader, ví dụ code, bài tập độc lập, lời giải ẩn và rubric, quiz, tiến độ, thẻ ôn, backup/restore và PWA | Thao tác từ đọc bài tới ôn; kiểm tra đáp án, mastery và lịch; reload với mạng ngắt; nhập file hợp lệ và file lỗi |
| 3. Foundation và Fresher | L0 tư duy lập trình, kiểu, hàm, null, tham chiếu/JVM, equality, cấu trúc dữ liệu, độ phức tạp, debug/Git. L1 OOP, copy, scope, extension, collections, lambda, generics, inline, delegation/DSL/reflection, Java interop, Android component/lifecycle | Rà từng nhóm theo ANDROID_SPEC.md; chạy ví dụ và lời giải theo toolchain ghi trong bài; kiểm tra bài tập bằng project sạch |
| 4a. Junior và Middle | L2 coroutine/Flow, process death, Views/Compose, HTTP/REST, Room/DataStore, UDF/DI. L3 SOLID/architecture/patterns, DI nâng cao, sync/Paging, background work, testing, Compose nâng cao, accessibility/localization và auth/WebView | Kiểm tra đường lỗi, cancellation, migration và mất tiến trình; đối chiếu kiến thức phụ thuộc phiên bản với nguồn chính thức |
| 4b. Senior, Staff và Expert | L4 concurrency, hiệu năng, bảo mật phòng vệ, Gradle, modularization, delivery, reliability và adaptive UI. L5 system design, migration, lãnh đạo kỹ thuật. L6 internals, compiler/runtime, SDK compatibility và kiến trúc lớn | Chạy ví dụ hoặc ghi rõ phần minh họa; nêu giới hạn public contract và bằng chứng benchmark tương ứng |
| 5. Công cụ luyện tập | Placement theo module, exam theo module/cấp, ngân hàng phỏng vấn và Developer Handbook | Rà độ phủ mục tiêu, phương án retry, cách đọc kết quả, lọc và tìm kiếm |
| 6. Nghiệm thu | Kiểm tra mọi nhóm bắt buộc, CI, tài liệu chạy/deploy, trải nghiệm mobile, khả năng truy cập và PWA | Chạy lint, typecheck, test, build và kiểm tra bản build ở URL con; xác minh tải đầy đủ, reload offline, nâng phiên bản cache, migration và backup |

Mỗi bài công bố cần ID ổn định, cấp/module, prerequisite, thời lượng, mục tiêu, định nghĩa, cơ chế, điều kiện áp dụng, lựa chọn thay thế, trade-off, lỗi và cách sửa, best practices, tổng kết, glossary và nguồn chính thức. Tối thiểu hai ví dụ có đầu ra, hai bài tập độc lập có lời giải/rubric, ba câu phỏng vấn có đáp án mẫu và năm câu quiz phân biệt được mục tiêu học.

## Tiến độ

- [x] Đọc yêu cầu và lập kế hoạch trước khi viết mã.
- [ ] Mốc 1. Đã có kiến trúc, schema, roadmap 7 cấp, giao diện và định tuyến tĩnh. Còn kiểm tra bàn phím trên trình duyệt thật.
- [ ] Mốc 2. Đã triển khai các luồng bài học, quiz, lưu tiến độ, ôn tập, backup và PWA cho bài đầu tiên. Còn kiểm tra lưu IndexedDB, nhập/xuất JSON, ngày ôn và offline reload qua UI trên trình duyệt thật.
- [ ] Mốc 3. Foundation và Fresher có bài cho 25/25 nhóm. Đã kiểm tra hợp đồng, build, Kotlin/JVM và biên dịch các mẫu Android. Chạy các mẫu Android trên thiết bị còn chờ môi trường.
- [ ] Mốc 4a. Junior và Middle có bài cho 19/19 nhóm. Đã kiểm tra Kotlin/JVM, biên dịch các đoạn Android/AndroidX, chạy fixture Retrofit và SQL migration. Còn kiểm thử trên thiết bị và trong project Gradle có Hilt, Room KSP và ViewBinding code generation.
- [ ] Mốc 4b. Senior, Staff và Expert có bài cho 15/15 nhóm. Đã chạy ví dụ JVM, kiểm tra bytecode coroutine và thử tương thích nhị phân của SDK. Còn chạy các bài thực hành hiệu năng và hành vi nền tảng trên thiết bị.
- [ ] Mốc 5. Đã có Handbook, đề đầu vào theo module, đề theo module/cấp, bộ làm lại, lịch sử đánh giá và ngân hàng phỏng vấn. Unit test đã kiểm tra ID câu hỏi, làm lại và lịch sử độc lập. Còn nghiệm thu thao tác lọc, tìm và làm đề trên trình duyệt.
- [ ] Mốc 6. Đã qua kiểm tra độ phủ, lint, typecheck, unit test, build, render trang và HTTP dưới đường dẫn con. Đã có README và workflow. Còn nghiệm thu trình duyệt và chạy workflow trong repository GitHub đích.

### Độ phủ giáo trình

| Cấp | Nhóm chủ đề có bài |
| --- | ---: |
| Foundation | 11/11 |
| Fresher | 14/14 |
| Junior | 8/8 |
| Middle | 11/11 |
| Senior | 8/8 |
| Staff | 3/3 |
| Expert | 4/4 |
| **Tổng** | **59/59** |

64 bài có 135 ví dụ, 128 bài tập độc lập có lời giải và rubric, 192 câu phỏng vấn, 320 câu kiểm tra, 320 câu làm lại và 129 thẻ ôn. Production build chạy `npm run validate -- --complete` để kiểm tra độ phủ cùng hợp đồng từng bài.

## Kết quả đã ghi nhận

- Kiểm kê thấy AGENTS.md, ANDROID_SPEC.md và TASKS.md. Đã đối chiếu bảy cấp, hợp đồng bài học, đánh giá, PWA và các mốc nghiệm thu.
- `npm run check` qua với Node 24.16.0 và npm 11.13.0. Lint, typecheck, 9 unit test, kiểm tra hợp đồng 1 bài và production build đều thành công. Ba test offline dùng Service Worker và Cache API giả lập. Bài kiểm tra ranh giới DST cũng được chạy dưới múi giờ `America/New_York`.
- Kotlin/JVM 2.3.10 đã biên dịch và chạy hai ví dụ cộng hai lời giải của bài tham chiếu. Cả bốn kết quả khớp đầu ra công bố.
- Render tĩnh qua React xác minh 6 route, có nhãn bài tập và lời giải đóng ở trạng thái ban đầu. Preview production dưới `/android-mastery/` trả HTTP 200 cho trang và cả 5 tài nguyên precache. Chrome và Edge headless chưa chạy ổn định do lỗi quyền Windows. Chưa xác minh thao tác UI, responsive, IndexedDB, đồng bộ dữ liệu giữa tab hoặc cập nhật Service Worker bằng trình duyệt thật.
- Chưa chạy workflow trên GitHub và chưa phát hành công khai.

### Batch Foundation và Kotlin Core

- `npm run check` qua. Lint, typecheck, 11 unit test, kiểm tra 16 bài và production build thành công.
- Kotlin/JVM 2.3.10 biên dịch và chạy 64 đoạn ví dụ/lời giải với đầu ra khớp. Ví dụ dùng `==` trên array phát cảnh báo đúng với nội dung bài. Bài Git dùng các thao tác đề xuất trong repo luyện tập; chưa chạy riêng luồng thao tác Git trên trình duyệt hay IDE.
- Đề đầu vào lấy mẫu từ mỗi bài thuộc module, đề module/cấp dùng câu hỏi của mọi bài đã xuất bản trong phạm vi. Đề làm lại dùng bộ câu riêng. Kết quả lưu độc lập với mastery từng bài và hiển thị phạm vi bao phủ hiện tại.
- Tiến độ lưu bằng schema v2. Import và đọc dữ liệu tiến độ nhận v1 rồi chuyển dữ liệu; test giữ ghi chú, bookmark, lần làm và lịch ôn.
- Handbook có 7 mục tìm kiếm được về kiến trúc, debugging, hiệu năng, bảo mật, code review và cheat sheet.

### Hoàn tất nội dung Foundation và Fresher

- `npm run check` qua với 26 bài, 11 unit test và production build. Đã tách script Foundation, Kotlin Core và dependency thành chunk tĩnh; precache đưa các chunk vào artifact.
- Kotlin/JVM 2.3.10 chạy 101 đoạn ví dụ/lời giải. Hai ví dụ và hai lời giải Android biên dịch với Android SDK 36. Ví dụ Room dùng resource `R.string.open_room` được tạo từ manifest và strings qua AAPT2. Fragment được biên dịch với AndroidX Fragment 1.6.2 và các dependency tương thích trong cache cục bộ.
- Chưa chạy các ví dụ Android trên emulator hoặc thiết bị. Không có thiết bị trong `adb devices -l` khi kiểm tra.

### Batch Junior

- `npm run check` qua với 37 bài và 11 unit test. Kotlin/JVM 2.3.10 cùng kotlinx.coroutines 1.10.2 chạy 125 ví dụ/lời giải khớp đầu ra.
- Dùng Android SDK 36 và classpath AndroidX cục bộ để kiểm tra biên dịch các đoạn Android cơ bản, lifecycle Flow, ViewModel, Hilt, Room migration/DAO, DataStore, custom View và Compose (có Compose compiler plugin). Kiểm tra này chưa chạy Hilt/Room code generation qua Gradle, chưa xác nhận ví dụ Retrofit/OkHttp và adapter cần ViewBinding được sinh.
- Emulator Pixel_9 chưa boot trong môi trường hiện tại. Quyền ghi tệp lock ở Android home và thư mục AVD bị từ chối khi thử chế độ read-only. Đã dừng các tiến trình thử nghiệm.

### Middle đến Expert và kiểm tra bản build

- `npm run check` qua với 64 bài, 59/59 nhóm, 11 unit test và production build. Bộ kiểm tra PWA mô phỏng Service Worker và Cache API, gồm cache offline, lỗi tải giữa chừng và cập nhật phiên bản. Bộ kiểm tra sao lưu xác minh đọc schema v1 và giữ dữ liệu khi chuyển sang v2.
- Kotlin/JVM 2.3.10 với kotlinx.coroutines 1.10.2 chạy 218 ví dụ và lời giải, đối chiếu từng đầu ra. `javap` xác nhận ví dụ compiler có tham số `Continuation` và nhánh `COROUTINE_SUSPENDED`. Ứng dụng mẫu được biên dịch với SDK v1 vẫn gọi được bản v2 của ví dụ và in `id=7`.
- Android SDK 36, AAPT2 và các thư viện AndroidX kiểm tra biên dịch đoạn Android cùng fixture. Ví dụ Retrofit/OkHttp đọc phản hồi HTTP từ fixture cục bộ. Fixture SQLite xác nhận SQL migration của bài Room bảo toàn dữ liệu cũ và áp dụng ràng buộc mới. Các kiểm tra này dùng classpath cục bộ và SDK. Adapter cần ViewBinding, sinh mã Hilt/Room qua Gradle và hành vi trên thiết bị vẫn cần kiểm thử riêng.
- Render tĩnh thành công 78 trang React. Preview production ở `/android-mastery/` trả đúng nội dung của 13 tệp trong danh sách precache. Ví dụ Git kiểm tra staged và unstaged trên repository thử nghiệm riêng.

## Phần nghiệm thu còn lại

- Chrome và Edge headless không khởi chạy được trong môi trường Windows giới hạn quyền. Còn kiểm tra bàn phím, hiển thị mobile, chấm bài qua UI, ghi và chuyển đổi IndexedDB, sao lưu/khôi phục, tải lại offline sau khi Service Worker sẵn sàng và cập nhật cache trên trình duyệt thật.
- Còn chạy mẫu Android trong project sạch với đầy đủ code generation và trên thiết bị hoặc emulator hoạt động. Các bài benchmark cần thiết bị thực và kết quả đo riêng.
- Repository đích là `akaKimAnh/android-mastery`. Lần chạy đầu trên GitHub Actions dừng ở `npm ci` với `Invalid Version:`. Commit `0d1e9ed` bổ sung metadata từ registry npm cho 5 dependency tùy chọn bị thiếu phiên bản trong lockfile. Cài mới offline và `npm run check` trên Windows đã qua. Phiên làm việc chưa kiểm tra được kết quả từ runner Ubuntu.

### Thiết kế giao diện và tự phát hành

- Đã cập nhật trang tổng quan, lộ trình, trang đọc bài và màu giao diện sáng/tối. Chạy lại `npm run check`, render tĩnh 78 route, kiểm tra markup tiến độ và phục vụ đúng 13 tệp precache dưới `/android-mastery/`. Còn kiểm tra bố cục trên trình duyệt thật.
- Workflow đã cấu hình push lên `main` sẽ chạy build rồi deploy. Kiểm tra YAML, trigger, điều kiện phát hành và liên kết giữa artifact build với job deploy đã qua. Xác nhận deploy thật cần kết nối đến repository GitHub đích.

### Rà tiếng Việt trong bài học và bài kiểm tra

- Đã rà 640 câu trong hai bộ đề của 64 bài, chỉnh lời dẫn của 614 câu và bổ sung cách viết được chấp nhận cho 76 câu điền. Rà thêm phần giới thiệu bài, thuật ngữ nền tảng, lời giải, phương án lựa chọn, nhãn giao diện và Sổ tay Android. Giao diện ghi rõ câu cần đúng để qua bài và hiện đáp án mẫu của câu điền sau khi chấm.
- Đã đối chiếu ID, khóa trắc nghiệm, mã ví dụ, mã bài tập và đáp án điền cũ với bản trước. Kotlin/JVM chạy 27 đoạn mã dự đoán kết quả, tất cả khớp với đáp án. `npm run check` qua 12 unit test và production build. Đã render tĩnh 78 route, kiểm tra định dạng mã trong câu hỏi, nhãn loại câu và 13 tệp precache dưới `/android-mastery/`.
- Bản sửa đang ở workspace. Chưa kiểm thử thao tác qua trình duyệt thật hoặc xác nhận bản sửa trên GitHub Pages.

### Cập nhật theo lộ trình Android 2026

| Mốc | Tiêu chí nghiệm thu | Trạng thái |
| --- | --- | --- |
| Đối chiếu 20 trang PDF bản 2026.09 | Năm chặng có đề tài, tiêu chí tự kiểm tra và liên kết đến bài thật. | Đã thêm vào trang Lộ trình và kiểm tra ID bài ngay lúc build. |
| Bổ sung giáo trình | Navigation 3 và Kotlin Multiplatform có đủ ví dụ, bài tập, phỏng vấn, hai bộ câu hỏi và thẻ ôn. | 66 bài và 61/61 nhóm chủ đề qua kiểm tra cấu trúc. |
| Rà tiếng Việt | Dùng câu tự nhiên, giữ tên API, giải thích thuật ngữ khi rê chuột hoặc dùng bàn phím, gom câu chữ giao diện. | Đã sửa nội dung trên cả bảy cấp và gom câu chữ giao diện vào `src/ui/vi.ts`. |
| Kiểm tra bản dựng | Chạy lint, typecheck, unit test, build và kiểm tra thao tác trên trình duyệt dưới đường dẫn con. | `npm run check` qua 12 unit test. Chromium chạy được ở `/android-mastery/`, kể cả tải lại khi mất mạng. |

- Dùng PDF tại máy để đối chiếu. Web dẫn đến trang nguồn công khai của Dan Tech Academy, không chứa bản PDF hoặc bản trích xuất. Các chặng dùng đề tài tự luyện, dữ liệu mẫu và mục tiêu kiểm tra được. Website tiếp tục giữ các bài XML Views và các cấp chuyên sâu.
- CameraX, thông báo đẩy, dịch vụ vị trí, Coil, WebSocket, Koin và Compose Multiplatform chưa có bài riêng. Trang Lộ trình nêu rõ các chủ đề này. Nội dung về backend và AI trong PDF là phần đọc thêm; website không tích hợp dịch vụ bên ngoài.
- Đã kiểm tra tìm bài không dấu, mở tooltip bằng rê chuột, focus và chạm, đóng bằng Escape, bố cục 390 px, chấm bài 5/5 và ghi lần làm vào IndexedDB. Nhập bản JSON xuất từ Cài đặt thành công, tệp JSON hỏng bị từ chối. Ngày ôn được đặt sau một ngày khi qua bài và chuyển sang ba ngày sau khi trả lời đúng thẻ đến hạn.
- Đối chiếu 64 bài đã có với bản trước. ID bài, mã nhóm dùng cho lịch sử đề, mã ví dụ, mã bài tập, kết quả công bố, đáp án và ID thẻ ôn khớp. Bài Compose cơ bản được chuyển điều kiện nên học trước về Android cơ bản và lambda. Kotlin/JVM 2.1.21 chạy đủ sáu ví dụ và lời giải JVM của hai bài mới, kết quả khớp.
- Chưa chạy mẫu Navigation 3 trên Android hoặc biên dịch mẫu KMP với toolchain iOS. Chưa phát hành bản sửa.

### Giao diện bạc, kem và vàng champagne

- Đã cập nhật bảng màu sáng, tối, trang tổng quan, khối mã và biểu tượng PWA. Cỡ chữ đọc bài là 18 px ở mức Vừa và 21 px ở mức Lớn khi trình duyệt dùng cỡ chữ gốc 16 px. Khối mã tăng cỡ theo bài.
- `npm run check` qua 12 unit test và bản dựng. Tỷ lệ tương phản thấp nhất trong các cặp đã đo là 11,69:1 cho chữ chính, 5,85:1 cho chữ phụ và 7,03:1 cho liên kết và mã tô màu.
- Đã thử trên Chromium các chế độ Sáng, Tối và Theo hệ thống, đổi cỡ chữ qua Cài đặt và tải lại. Tổng quan, lộ trình, bài học và cài đặt không cuộn ngang ở 320, 390 và 1440 px.

