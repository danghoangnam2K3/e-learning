# PLAN — Lộ trình thực hiện đồ án

## 1. Chiến lược triển khai theo giai đoạn (Iterative & Incremental)

Dự án được chia thành **09 giai đoạn (`M0`–`M9`)**, đi từ khảo sát nghiệp vụ và chuẩn hóa CSDL xuống triển khai từng phân hệ Backend/Frontend, rồi hoàn thiện kiểm thử định lượng và hồ sơ báo cáo.

| Giai đoạn | Module | Sản phẩm bàn giao chính | Trạng thái |
|---|---|---|---|
| 1 | **M0 — Phân tích & Thiết kế** | Khảo sát 04 phương thức, `B1`–`B5`, `SRS.md`, ERD, Lược đồ quan hệ 3NF, `01_schema.sql` | ✅ Hoàn thành |
| 2 | **M1 — Nền tảng dự án** | Cấu trúc NestJS 07 modules, TypeORM Pool, Global Pipes/Filters/Interceptor, Swagger `/api/docs`, React 19 + Vite 8 | ✅ Hoàn thành |
| 3 | **M2 — Xác thực & Phân quyền** | JWT Auth, Bcrypt, `JwtAuthGuard`, `RolesGuard`, RBAC Data Scoping cho Giáo viên/Học viên, đổi mật khẩu độc lập | ✅ Hoàn thành |
| 4 | **M3 — Quản lý Người dùng & Khóa học** | CRUD Học viên/Giáo viên/Tài khoản, upload ảnh đại diện tĩnh, Khóa học thực tế, Khung bài giảng 08 chương | ✅ Hoàn thành |
| 5 | **M4 — Tự động hóa ETL XML & Excel** | Nạp `baocao1.xml` (giải mã JP2 → JPEG), thuật toán đối soát 04 tầng Excel chống trùng tên `AMBIGUOUS` trong SQL Tx | ✅ Hoàn thành |
| 6 | **M5 — Cổng Học viên LMS & Mobile** | Phòng học trực tuyến, tính giờ cấp Chương, Heartbeat 15s + chống rời tab + Wall-clock Cap, Responsive Mobile Drawer | ✅ Hoàn thành |
| 7 | **M6 — Báo cáo & Xuất biểu mẫu** | Dashboard KPI thực, CTE Pre-aggregation, xuất Excel 14 cột (`.xlsx`) & Word chi tiết 08 môn (`.docx`) | ✅ Hoàn thành |
| 8 | **M8 — Kiểm thử & Đo độ chính xác** | 30 ca kiểm thử chức năng/RBAC/Mobile, đánh giá Confusion Matrix, Precision/Recall/F1, MAE/MAPE, khảo sát SUS | ✅ Hoàn thành |
| 9 | **M9 — Báo cáo, Slide & Video Demo** | Cuốn báo cáo 80 trang chuẩn M02 (`.docx`), Slide 15 phút (`.pptx`), Video hướng dẫn có thuyết minh (`.mp4` & `.pptx`) | ✅ Hoàn thành |

## 2. Phân bổ mốc thời gian (15 tuần)

| Tuần | Nội dung công việc |
|---|---|
| Tuần 1 – 2 | Khảo sát thực địa, thu thập 04 tệp mẫu biểu gốc, định hình ý tưởng (`B1`–`B2`) |
| Tuần 3 – 4 | Phân tích User Stories, User Flow, IPO (`B3`–`B5`), viết `SRS.md`, thiết kế CSDL 3NF & `sql/` (`M0`) |
| Tuần 5 – 6 | Dựng nền NestJS + SQL Server + React/Vite (`M1`), cài đặt JWT/RBAC (`M2`) |
| Tuần 7 – 8 | Hoàn thiện quản lý Học viên, Giáo viên, Khóa học, Khung 08 chương & Bài giảng (`M3`) |
| Tuần 9 – 10 | Xây dựng Tự động hóa nạp XML + giải mã JP2 và đối soát phân công Excel 04 tầng (`M4`) |
| Tuần 11 – 12 | Xây dựng Cổng Học viên LMS + Heartbeat 15s chống gian lận (`M5`) & phân hệ Báo cáo Excel/Word (`M6`) |
| Tuần 13 | Nâng cấp giao diện doanh nghiệp phẳng + Responsive Mobile Drawer (`390×844`) & kiểm thử toàn diện (`M8`) |
| Tuần 14 – 15 | Hoàn thiện cuốn Báo cáo tốt nghiệp chuẩn M02, Slide bảo vệ, tài liệu thuyết trình & video hướng dẫn (`M9`) |

## 3. Quản lý rủi ro và biện pháp xử lý

| Rủi ro kỹ thuật / nghiệp vụ | Mức độ | Biện pháp xử lý đã áp dụng |
|---|---|---|
| Ảnh chân dung trong XML là định dạng nén JPEG2000 (`.jp2`) trình duyệt web không hiển thị trực tiếp | Cao | Nhận diện magic bytes JP2, giải mã qua `jpeg2000`, nén lại sang JPEG bằng `sharp` lưu vào `/uploads/avatars/` |
| Trùng họ tên học viên trong file Excel phân công nhiều sheet | Cao | Thiết kế đối soát 04 tầng ưu tiên CCCD, cô lập dòng nhập nhằng thành `AMBIGUOUS` (Precision = 100%, FP = 0) |
| Lỗi nhân bản số liệu báo cáo khi JOIN nhiều bảng (`HocVienLopHoc` × `TienDoHocTap`) | Trung bình | Dùng CTE tổng hợp trước (Pre-aggregation) trong Stored Procedure, đối chiếu sai số bằng 0% |
| Học viên mở tab chạy ngầm hoặc dùng DevTools gửi giả mạo số giây lớn | Cao | Kết hợp `document.visibilitychange` phía Client và `Wall-clock Cap` phía Server + ghi vết IP phiên học |
| Vỡ giao diện khi học viên truy cập bằng trình duyệt điện thoại | Trung bình | Áp dụng Mobile Slide-over Drawer cho 03 cổng, đảo Video lên trước Đề cương, thêm `playsInline`, `overflow = 0px` |
