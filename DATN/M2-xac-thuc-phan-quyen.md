# M2 — Xác thực & Phân quyền (JWT + RBAC Data Scoping)

## 1. Luồng xác thực đăng nhập
- Endpoint duy nhất `POST /api/v1/auth/login` phục vụ cả 03 vai trò (`ADMIN`, `TEACHER`, `STUDENT`).
- Backend gọi `EXEC dbo.sp_KiemTraDangNhap @TenDangNhap = @0`, chỉ chấp nhận bản ghi có `DaXoa = 0`, kiểm tra `TrangThai = 1`, đối chiếu mật khẩu bằng `bcryptjs.compare` và ký phát hành JWT Bearer Token.
- Frontend lưu token tại `sessionStorage` (`lms_token`) và tự động điều hướng theo `user.maVaiTro`:
  - `ADMIN` → `/` (Admin Dashboard)
  - `TEACHER` → `/gv/khoahoc` (Teacher Portal)
  - `STUDENT` → `/hoc/khoahoc` (Student LMS Portal)

## 2. Cơ chế phân quyền 02 tầng
1. **Tầng Endpoint (`JwtAuthGuard` + `RolesGuard`):** Sử dụng decorator `@Roles(Role.ADMIN)` hoặc `@Roles(Role.ADMIN, Role.TEACHER)` chặn mọi truy cập sai vai trò ngay trước khi vào Controller (`HTTP 403 Forbidden`).
2. **Tầng Dữ liệu (`RBAC Data Scoping`):**
   - Đối với `TEACHER`: mọi API truy vấn lớp, danh sách học viên, báo cáo khóa học, báo cáo học viên và xuất tệp Excel/Word đều kiểm tra điều kiện `hl.MaGiaoVien = @teacherId OR (hl.MaGiaoVien IS NULL AND l.MaGiaoVienPhuTrach = @teacherId)`.
   - Đối với `STUDENT`: mọi API trong `LmsModule` chỉ cho phép đọc khóa học và gửi Heartbeat cho chính `userId` từ JWT trên lớp đã ghi danh hợp lệ.

## 3. Đặt lại mật khẩu độc lập an toàn
- Tách riêng endpoint `PATCH /api/v1/users/:id/password` (chỉ dành cho `ADMIN`), chỉ cập nhật duy nhất cột `MatKhauHash` và ghi vết `DOI_MAT_KHAU_ADMIN` vào `NhatKyHeThong`.
- Khắc phục triệt để rủi ro mất thông tin CCCD, SĐT hay ngày sinh khi quản trị viên reset mật khẩu học viên.

> Ảnh minh họa: [`anh-giao-dien/01_login.png`](anh-giao-dien/01_login.png) và [`anh-giao-dien/12_admin_users.png`](anh-giao-dien/12_admin_users.png).
