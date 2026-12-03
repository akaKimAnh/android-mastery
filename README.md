# Android Mastery

Website tự học Android bằng tiếng Việt với 64 bài bao phủ toàn bộ 59 nhóm chủ đề từ Foundation đến Expert. Bắt đầu ở **Lộ trình** hoặc chọn **Kiểm tra** để làm đề đầu vào theo nhóm bài. Mỗi bài có ví dụ code, bài tập độc lập, lời giải, câu hỏi phỏng vấn và bài kiểm tra cuối bài. Khi bạn qua bài, thẻ của bài sẽ xuất hiện trong lịch **Ôn tập**. Website chấm bài và lưu tiến độ ngay trên thiết bị, không cần tài khoản hay API AI. [Phạm vi và tiến độ](TASKS.md)

## Chạy tại máy

Yêu cầu Node.js 24 LTS và npm. Chạy từ thư mục dự án.

```sh
npm ci
npm run dev
npm run check
npm run preview
```

`npm run check` chạy lint, typecheck, unit test, kiểm tra hợp đồng bài học và production build. Build yêu cầu đủ 59 nhóm chủ đề. Có thể kiểm tra độ phủ riêng bằng `npm run validate -- --complete`. Vite in địa chỉ localhost khi khởi động. Bản dev dùng để sửa nhanh. Mở bản preview để thử Service Worker. Nếu PowerShell chặn `npm.ps1`, dùng `npm.cmd` thay cho `npm`.

## Kiểm tra ví dụ Kotlin/JVM

Chạy `node --experimental-strip-types scripts/export-kotlin-check.ts <thu_muc_tam>` để xuất các ví dụ, lời giải và `Verify.kt` dùng để so sánh kết quả. Biên dịch các tệp bằng Kotlin/JVM 2.3.10 với `kotlinx-coroutines-core-jvm` và `kotlinx-coroutines-test-jvm` 1.10.2 trong classpath, rồi chạy `VerifyKt` với cùng classpath và jar vừa biên dịch. Các bài dùng Android SDK hoặc mô tả thiết kế ghi điều kiện kiểm thử ngay trong bài.

## Học offline và giữ tiến độ

Mở website qua HTTPS hoặc localhost trong lúc có mạng. Sau khi thanh điều hướng báo sẵn sàng offline, có thể ngắt mạng và tải lại một liên kết bài học. Liên kết tham khảo bên ngoài cần kết nối riêng. Dữ liệu học lưu bằng IndexedDB theo origin và thiết bị. Xóa dữ liệu website trong trình duyệt cũng có thể xóa bản offline và tiến độ.

Dùng Cài đặt để tải bản sao JSON hoặc khôi phục. Khôi phục thay toàn bộ dữ liệu hiện có sau khi kiểm tra file và xác nhận. Chọn **Cập nhật** khi website báo có bản mới.

## GitHub Pages

Trong repository đích, chọn **Settings → Pages → Source → GitHub Actions**. Mỗi lần push lên `main`, workflow **Android Mastery on Pages** tự kiểm tra, build rồi phát hành `dist/`. Có thể chạy lại thủ công trên `main` từ tab **Actions**. Pull request chạy kiểm tra và build. Đường dẫn tương đối và URL hash hỗ trợ project site dưới đường dẫn con. [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Cấu trúc

- `src/curriculum` chứa roadmap, dữ liệu bài và schema.
- `src/assessment` chấm câu hỏi theo đáp án xác định.
- `src/review` tính lịch theo ngày địa phương.
- `src/progress` lưu dữ liệu, lịch sử và nhập/xuất JSON.
- `scripts` kiểm tra nội dung và tạo danh sách precache từ artifact.
