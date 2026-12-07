# TASKS — Danh sách công việc chi tiết (Checklist)

## M0 — Phân tích & Thiết kế
- [x] Khảo sát quy trình thực tế bằng 04 phương thức (phỏng vấn, quan sát, phân tích 04 mẫu biểu, khảo sát 20 học viên)
- [x] Hoàn thiện hồ sơ 5 bước (`B1`–`B5`) và đặc tả `SRS.md`
- [x] Thiết kế ERD, Lược đồ quan hệ 3NF, Từ điển dữ liệu 10 bảng (`M0-tu-dien-du-lieu.md`)
- [x] Khởi tạo đầy đủ tập lệnh SQL (`01_schema.sql` → `07_migration_v2_phase3_etl.sql`)

## M1 — Nền tảng dự án
- [x] Dựng cấu trúc Backend NestJS 10 (07 modules độc lập) và kết nối SQL Server 2019 (Connection Pool)
- [x] Cấu hình `ValidationPipe`, `ResponseInterceptor`, `AllExceptionsFilter` và `compression` Gzip
- [x] Tích hợp tài liệu Swagger OpenAPI 3.0 cho toàn bộ 50 API tại `/api/docs`
- [x] Dựng Frontend React 19 + TypeScript + Vite 8 + Tailwind CSS 4 + React Router (lazy routes)

## M2 — Xác thực & Phân quyền
- [x] Đăng nhập hợp nhất 03 vai trò qua `sp_KiemTraDangNhap` + JWT Bearer Token + `bcryptjs`
- [x] Bảo vệ Endpoint bằng `JwtAuthGuard` và `RolesGuard`
- [x] Cài đặt giới hạn phạm vi dữ liệu (`RBAC Data Scoping`) cho Giáo viên & Học viên (chặn truy vấn chéo bằng HTTP 403)
- [x] Tách endpoint độc lập `PATCH /api/v1/users/:id/password` cho Admin đặt lại mật khẩu không ghi đè hồ sơ

## M3 — Quản lý Người dùng, Khóa học & Bài giảng
- [x] Quản lý Học viên, Giáo viên và Tài khoản (tìm kiếm debounce, lọc, sắp xếp, phân trang server, khóa/xóa mềm)
- [x] Tải lên và tối ưu ảnh đại diện tĩnh (`/uploads/avatars/*.jpg`), tự động xóa tệp cũ khi cập nhật
- [x] Tách rõ Khóa học thực tế (`LopHoc`) và Khung bài giảng mẫu (`KhoaHoc` hạng B1/B2/C1)
- [x] Cấu hình chi tiết 08 chương chuẩn (`ThoiLuongChuanGiay`, `PhanTramYeuCau = 80%`) và danh sách bài giảng video/tài liệu

## M4 — Tự động hóa ETL XML & Excel
- [x] Xem trước và nạp tự động Báo cáo 1 `.XML` (`baocao1.xml` & `baocao1_test_10hv.xml`) qua `sp_TiepNhanBaoCao1XML`
- [x] Tự động giải mã ảnh chân dung JPEG2000/JPEG lưu tĩnh và cấp tài khoản học viên bằng số CCCD
- [x] Chuẩn hóa tiếng Việt Unicode NFD & đọc đa trang tính Excel (hỗ trợ Excel Serial Date)
- [x] Thuật toán đối soát 04 tầng ưu tiên + cô lập trùng tên `AMBIGUOUS` + lưu hàng loạt trong 01 SQL Transaction

## M5 — Cổng Học viên LMS, Cổng Giáo viên & Đa nền tảng Điện thoại
- [x] Cổng Giáo viên (`/gv`): xem lớp phụ trách, danh sách học viên hướng dẫn và tiến độ chi tiết
- [x] Cổng Học viên (`/hoc`): danh sách khóa học, đề cương 08 chương – 32 bài, phòng học trực tuyến
- [x] Đồng bộ Heartbeat 15 giây, tạm dừng khi rời tab (`visibilitychange`), trần đồng hồ Server (`Wall-clock Cap`)
- [x] Nâng cấp Responsive Mobile cho cả 03 cổng (Mobile Slide-over Drawer, Video lên trước Đề cương, `playsInline`, `host: true`)

## M6 — Báo cáo & Xuất biểu mẫu
- [x] Dashboard tổng quan KPI thực tế, biểu đồ tiến độ 06 tháng và nhật ký hoạt động hệ thống
- [x] Báo cáo khóa học 14 cột (truy vấn CTE chống lặp dòng) & xuất tệp Excel `.xlsx` chuẩn UTF-8
- [x] Báo cáo quá trình đào tạo từng học viên (08 môn chuẩn) & xuất tệp Word `.docx` / In PDF

## M8 — Kiểm thử & Đánh giá định lượng
- [x] Chạy đủ 30 ca kiểm thử hộp đen, bảo mật RBAC 403 và Responsive Mobile `390×844` (`0px overflow`)
- [x] Thực nghiệm trên 02 bộ dữ liệu thật (`12 HV` & `10 HV` phân công HOÀNG NAM / CÔNG VINH)
- [x] Tính các chỉ số đánh giá định lượng (Confusion Matrix, Precision, Recall, F1, Accuracy, MAE, RMSE, MAPE, SUS)

## M9 — Báo cáo & Bảo vệ
- [x] Xuất cuốn Báo cáo tốt nghiệp 80 trang chuẩn M02 (`.docx`, `0` lỗi tham chiếu, kèm Phụ lục C)
- [x] Tạo bộ Slide thuyết trình 15 phút (`.pptx`) + Tài liệu đọc thuyết trình (`.docx`)
- [x] Quay Video hướng dẫn sử dụng có thuyết minh tiếng Việt (`.mp4`) và bản PowerPoint nhúng video (`.pptx`)
