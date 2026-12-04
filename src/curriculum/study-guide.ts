export const studyGuide = [
  {
    title: 'Nền tảng Kotlin',
    project: 'Viết chương trình quản lý chi tiêu chạy trong dòng lệnh.',
    goal: 'Thêm, lọc và tính tổng khoản chi. Xử lý đầu vào trống và giải thích được khi nào hai biến cùng trỏ đến một đối tượng.',
    lessons: ['kotlin-control-flow', 'kotlin-functions', 'kotlin-null-safety', 'kotlin-references',
      'kotlin-oop', 'kotlin-scope-functions', 'kotlin-transform-sequences', 'kotlin-generics'],
  },
  {
    title: 'Ứng dụng Android đầu tiên',
    project: 'Làm ứng dụng ghi chú có danh sách và màn hình chỉnh sửa bằng Jetpack Compose.',
    goal: 'Thêm, sửa và xóa ghi chú. Dùng Room để đọc lại dữ liệu khi mở ứng dụng và thử xoay màn hình trong lúc chỉnh sửa.',
    lessons: ['android-components-lifecycle', 'android-compose-layout-state',
      'android-compose-effects-navigation', 'android-viewmodel-saved-state', 'android-room-and-storage'],
  },
  {
    title: 'Dữ liệu mạng và kiến trúc ứng dụng',
    project: 'Làm ứng dụng tra cứu sách từ nguồn dữ liệu mẫu.',
    goal: 'Hiển thị trạng thái đang tải, không có dữ liệu, có kết quả và lỗi. Cho phép thử lại và mở chi tiết theo mã sách. Dùng dữ liệu cục bộ hoặc máy chủ giả lập khi luyện tập.',
    lessons: ['android-coroutines-structured', 'android-flow-hot-lifecycle', 'android-viewmodel-saved-state',
      'android-http-retrofit', 'android-udf-di', 'android-compose-navigation3'],
  },
  {
    title: 'Kiểm thử, tối ưu và phát hành',
    project: 'Chuẩn bị bản thử nghiệm của ứng dụng tra cứu sách.',
    goal: 'Kiểm thử khi mất mạng và khôi phục kết nối. Thử cửa sổ hẹp lẫn rộng, đo cùng một thao tác trước và sau khi tối ưu, rồi tạo bản cài thử có chữ ký.',
    lessons: ['android-testing-behavior', 'android-background-work-selection', 'android-compose-stability-snapshots',
      'android-adaptive-accessible-at-scale', 'android-performance-evidence', 'android-gradle-r8', 'android-ci-signing-rollout'],
  },
  {
    title: 'Thiết kế hệ thống và bảo trì lâu dài',
    project: 'Thiết kế tính năng giỏ hàng hoạt động được khi mất mạng.',
    goal: 'Xác định nơi giao diện đọc dữ liệu, cách đồng bộ và xử lý xung đột. Viết kế hoạch theo dõi lỗi, chia mô-đun và thử đưa một quy tắc tính tiền sang Kotlin Multiplatform.',
    lessons: ['android-offline-first-sync', 'android-clean-boundaries', 'android-threat-model-keystore-tls',
      'android-feature-modules-boundaries', 'android-mobile-system-design', 'android-staff-technical-leadership',
      'kotlin-multiplatform-shared-code'],
  },
] as const
