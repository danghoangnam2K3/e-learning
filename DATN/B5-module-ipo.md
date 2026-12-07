# Bước 5 — Phân tích Module theo mô hình IPO (Input – Process – Output)

> Đặc tả đầy đủ **Input – Process – Output** cho toàn bộ **07 modules Backend** (`backend/src/modules/*`) với **50 RESTful API endpoints** dưới tiền tố `/api/v1`.

---

## Module 1 — `AuthModule` (Xác thực & Hồ sơ cá nhân)
- **Endpoints:** `POST /auth/login`, `GET /auth/profile`, `PATCH /auth/change-password`
- **Input:** `{ username, password }` hoặc `{ oldPassword, newPassword }` kèm `Bearer JWT`.
- **Process:**
  1. Kiểm định DTO qua `ValidationPipe`.
  2. Gọi `sp_KiemTraDangNhap` lấy thông tin người dùng chưa xóa mềm (`DaXoa = 0`).
  3. Kiểm tra trạng thái hoạt động (`TrangThai = 1`) và so khớp mật khẩu bằng `bcrypt.compare`.
  4. Ký phát hành JWT (`sub: MaNguoiDung, role: MaVaiTro`) hoặc cập nhật mật khẩu băm mới.
- **Output:** `{ accessToken, user }` hoặc thông báo thành công / lỗi chuẩn hóa `401`/`403`.

---

## Module 2 — `UsersModule` (Quản lý Học viên, Giáo viên & Tài khoản)
- **Endpoints:** `GET /users`, `POST /users`, `PUT /users/:id`, `DELETE /users/:id`, `PATCH /users/:id/status`, `PATCH /users/:id/password`, `POST /users/me/avatar`, `POST /users/:id/avatar`
- **Input:** Tham số tìm kiếm/lọc/phân trang (`QueryUserDto`), thông tin hồ sơ (`CreateUserDto`, `UpdateUserDto`), mật khẩu mới (`ResetPasswordDto`), tệp ảnh đại diện (`Multipart <= 2MB`).
- **Process:**
  1. Kiểm tra `@Roles(Role.ADMIN)` (riêng `/users/me/avatar` cho mọi vai trò đã đăng nhập).
  2. Gọi các Stored Procedures: `sp_LayDanhSachNguoiDungPhanTrang`, `sp_ThemNguoiDung`, `sp_CapNhatNguoiDung`, `sp_ChuyenTrangThaiTaiKhoan`, `sp_XoaNguoiDung`.
  3. Với `PATCH /:id/password`: băm Bcrypt và cập nhật riêng cột `MatKhauHash`, bảo toàn 100% trường hồ sơ.
  4. Với upload avatar: nén/chuẩn hóa ảnh JPEG qua `sharp`, lưu vào `/uploads/avatars/`, xóa tệp ảnh cũ và cập nhật `AvatarUrl`.
- **Output:** Danh sách phân trang `{ danhSach, phanTrang }`, hồ sơ chi tiết hoặc URL ảnh mới.

---

## Module 3 — `CoursesModule` (Khung chương trình mẫu & Bài giảng 08 chương)
- **Endpoints:** CRUD `/courses`, `/courses/curriculum-summary`, CRUD `/courses/:id/chapters`, CRUD `/courses/:id/lessons`
- **Input:** Thông tin khung khóa học theo hạng GPLX (`B1`, `B2`, `C1`), cấu hình chương (`ThoiLuongChuanGiay`, `PhanTramYeuCau`), thông tin bài giảng (`DuongDanVideo`, `TaiLieuDinhKem`).
- **Process:**
  1. Thực thi `sp_QuanLyDanhMucKhoaHocVaBaiGiang` và `sp_QuanLyChuongTrinhVaChuong`.
  2. Đảm bảo mỗi chương ánh xạ đúng mã môn chuẩn (`MaMonHocChuan` từ `1` đến `8`) và tự tính tổng thời lượng chuẩn của khóa học.
- **Output:** Cấu trúc cây khóa học → 08 chương → danh sách bài giảng đầy đủ.

---

## Module 4 — `ClassesModule` (Lớp học thực tế & Phân công)
- **Endpoints:** CRUD `/classes`, `GET /classes/:id/students`, `POST /classes/:id/students`, `PATCH /classes/:id/assign-teacher`
- **Input:** Thông tin lớp thực tế (`MaLopHocCode`, `TenLopHoc`, `NgayKhaiGiang`, `NgayBeGiang`, `MaKhoaHoc`), danh sách ghi danh và mã giáo viên phụ trách.
- **Process:**
  1. Thực thi `sp_QuanLyLopHocVaPhanCong` và `sp_XoaLopHoc`.
  2. Với vai trò `TEACHER`: tự động áp bộ lọc phạm vi dữ liệu chỉ trả về các lớp và học viên được phân công cho giáo viên đó.
- **Output:** Danh sách lớp thực tế kèm sĩ số, giáo viên chủ nhiệm và danh sách học viên ghi danh.

---

## Module 5 — `AutomationModule` (Tự động hóa ETL XML & Excel)
- **Endpoints:** `POST /automation/import-file`, `POST /automation/preview-teacher-assign`, `POST /automation/assign-teachers`, `POST /automation/import-json`
- **Input:** Tệp Báo cáo 1 `.xml` (`Multipart`) hoặc tệp phân công giáo viên `.xlsx` + `classId` + `sheetName`.
- **Process:**
  1. **Luồng XML:** Parse bằng `fast-xml-parser` → chuẩn hóa ngày `YYYYMMDD`, giới tính `M/F`, giải mã ảnh `<ANH_CHAN_DUNG>` (nhận diện magic bytes JP2 → `jpeg2000` + `sharp`) → gọi `sp_TiepNhanBaoCao1XML` trong Transaction → đồng bộ `AvatarUrl`.
  2. **Luồng Excel:** Đọc toàn bộ sheet hợp lệ bằng `xlsx` → chuẩn hóa chuỗi Unicode NFD & bỏ tiền tố `Thầy/Cô` → đối soát học viên theo 04 tầng ưu tiên (`CCCD → Tên+NS → SĐT → Tên duy nhất`) → gắn cờ `AMBIGUOUS` nếu trùng tên → cập nhật các dòng `MATCHED` trong 01 `QueryRunner` SQL Transaction + ghi `NhatKyHeThong`.
- **Output:** Báo cáo tóm tắt lớp mới tạo + số học viên/ảnh thành công; hoặc bảng Preview đối soát & kết quả số lượng học viên đã phân công.

---

## Module 6 — `LmsModule` (Học trực tuyến & Heartbeat Telemetry)
- **Endpoints:** `GET /lms/my-courses`, `GET /lms/courses/:classId/curriculum`, `POST /lms/heartbeat`
- **Input:** JWT của `STUDENT`, `classId`, payload Heartbeat `{ maLopHoc, maBaiGiang, deltaSeconds }`.
- **Process:**
  1. Kiểm tra học viên đã ghi danh hợp lệ vào `maLopHoc`.
  2. Truy vấn `LanDongBoCuoi` trong `NhatKyPhienHoc` để tính `elapsedWallClock`.
  3. Áp dụng trần bảo vệ: `accepted = Math.min(deltaSeconds, elapsedWallClock + 3, 45)`.
  4. Lưu vết phiên học kèm địa chỉ IP thực và gọi `sp_CapNhatTienDoHocTap` cộng dồn giây, tự động xét hoàn thành Chương (`>= 80%`) và Đủ điều kiện toàn khóa.
- **Output:** Số giây được chấp nhận, tổng giây tích lũy của bài & chương, phần trăm tiến độ mới nhất.

---

## Module 7 — `ReportsModule` (Thống kê Dashboard & Xuất biểu mẫu)
- **Endpoints:** `GET /reports/dashboard-stats`, `GET /reports/courses`, `GET /reports/courses/:classId/detail`, `GET /reports/students/:studentId`, `GET /reports/export-course-excel/:classId`, `GET /reports/export-student-doc/:studentId`
- **Input:** `classId` / `studentId` + JWT của `ADMIN` hoặc `TEACHER`.
- **Process:**
  1. Kiểm tra RBAC Data Scoping cho `TEACHER` (nếu vượt phạm vi trả `403`).
  2. Thực thi `sp_BaoCaoTongQuanKhoaHoc` / `sp_BaoCaoChiTietHocVien` (CTE Pre-aggregation chống Cartesian Join).
  3. Sinh nhị phân bảng tính Excel 14 cột bằng `xlsx` hoặc văn bản Word `.docx` bằng thư viện `docx`.
- **Output:** JSON thống kê thời gian thực hoặc luồng tải xuống tệp `.xlsx` / `.docx`.
