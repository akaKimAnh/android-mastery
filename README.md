# Android Mastery

Website tự học Android bằng tiếng Việt với 66 bài thuộc 61 nhóm chủ đề, từ Kotlin cơ bản đến kiến trúc Android chuyên sâu. Mở **Lộ trình** để học theo năm chặng thực hành, hoặc vào **Kiểm tra** để xem mình đã biết phần nào. Trong bài học, bạn có thể rê chuột, chạm hoặc dùng phím Tab đến thuật ngữ có gạch chấm để đọc giải thích. Website chấm các câu có đáp án xác định và lưu tiến độ trong trình duyệt. [Phạm vi và tiến độ](TASKS.md)

## Chạy tại máy

Yêu cầu Node.js 24 LTS và npm. Chạy từ thư mục dự án.

```sh
npm ci
npm run dev
npm run check
npm run preview
```

`npm run check` chạy lint, typecheck, unit test, kiểm tra cấu trúc bài học và dựng bản phát hành. Lệnh build kiểm tra bài đã xuất bản cho cả 61 nhóm chủ đề của giáo trình. Có thể kiểm tra riêng bằng `npm run validate -- --complete`. Vite in địa chỉ localhost khi khởi động. Bản dev dùng để sửa nhanh. Mở bản preview để thử Service Worker. Nếu PowerShell chặn `npm.ps1`, dùng `npm.cmd` thay cho `npm`.

## Kiểm tra ví dụ Kotlin/JVM

Chạy `node --experimental-strip-types scripts/export-kotlin-check.ts <thu_muc_tam>` để xuất các ví dụ, lời giải và `Verify.kt` dùng để so sánh kết quả. Biên dịch các tệp bằng Kotlin/JVM 2.3.10 với `kotlinx-coroutines-core-jvm` và `kotlinx-coroutines-test-jvm` 1.10.2 trong classpath, rồi chạy `VerifyKt` với cùng classpath và jar vừa biên dịch. Các bài dùng Android SDK hoặc mô tả thiết kế ghi điều kiện kiểm thử ngay trong bài.

## Học offline và giữ tiến độ

Mở website qua HTTPS hoặc localhost trong lúc có mạng. Sau khi thanh điều hướng báo sẵn sàng offline, có thể ngắt mạng và tải lại một liên kết bài học. Liên kết tham khảo bên ngoài cần kết nối riêng. Dữ liệu học lưu bằng IndexedDB theo origin và thiết bị. Xóa dữ liệu website trong trình duyệt cũng có thể xóa bản offline và tiến độ.

Dùng Cài đặt để tải bản sao JSON hoặc khôi phục. Khôi phục thay toàn bộ dữ liệu hiện có sau khi kiểm tra file và xác nhận. Chọn **Cập nhật** khi website báo có bản mới.

## GitHub Pages

Trong repository đích, chọn **Settings → Pages → Source → GitHub Actions**. Mỗi lần push lên `main`, workflow **Android Mastery on Pages** tự kiểm tra, build rồi phát hành `dist/`. Có thể chạy lại thủ công trên `main` từ tab **Actions**. Pull request chạy kiểm tra và build. Đường dẫn tương đối và URL hash hỗ trợ project site dưới đường dẫn con. [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Cấu trúc

- [`src/ui/vi.ts`](src/ui/vi.ts) chứa nhãn giao diện, thông báo, chữ hiển thị trong HTML và giải thích các thuật ngữ dùng chung. Sửa tệp này để đổi câu chữ trên các màn hình.
- `src/curriculum` chứa giáo trình, quy tắc kiểm tra dữ liệu và nội dung riêng của từng bài. Nội dung năm chặng và đề tài thực hành nằm trong [`src/curriculum/study-guide.ts`](src/curriculum/study-guide.ts).
- `src/assessment` chấm câu hỏi theo đáp án xác định.
- `src/review` tính lịch theo ngày địa phương.
- `src/progress` lưu dữ liệu, lịch sử và nhập/xuất JSON.
- `scripts` kiểm tra nội dung và tạo danh sách precache từ artifact.
