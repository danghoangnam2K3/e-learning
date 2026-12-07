# M3 — Quản lý Người dùng, Khóa học & Khung Bài giảng 08 Chương

## 1. Quản lý Học viên, Giáo viên & Tài khoản
- Sử dụng `sp_LayDanhSachNguoiDungPhanTrang` hỗ trợ tìm kiếm đa trường (Họ tên, CCCD, SĐT, Email, Tên đăng nhập), lọc vai trò/trạng thái, sắp xếp đa cột và phân trang phía máy chủ.
- **Xóa mềm (Soft Delete):** Thao tác xóa chỉ cập nhật `DaXoa = 1` và ghi `NhatKyHeThong`; kết hợp Filtered Unique Index (`WHERE DaXoa = 0`) cho phép tạo lại tài khoản cùng CCCD khi cần mà không mất dữ liệu cũ.
- **Lưu trữ ảnh đại diện tĩnh:** Endpoint `POST /users/me/avatar` và `POST /users/:id/avatar` dùng `sharp` chuẩn hóa sang JPEG chất lượng 85%, lưu vào `/uploads/avatars/avatar-<id>-<ts>.jpg` và tự xóa tệp ảnh cũ trên đĩa.

## 2. Tách biệt Khóa học thực tế & Khung bài giảng mẫu
- **Khung bài giảng mẫu (`KhoaHoc` + `Chuong` + `BaiGiang`):** Định nghĩa chuẩn cho từng hạng bằng `B1`, `B2`, `C1` gồm **08 chương chuyên đề** (24 chương / 94 bài giảng mẫu). Mỗi chương cấu hình `ThoiLuongChuanGiay` (tính tới từng giây) và `PhanTramYeuCau` (mặc định `80%`).
- **Khóa học thực tế (`LopHoc` + `HocVienLopHoc`):** Đại diện các lớp đang đào tạo thực tế (như `C1K01/2026`, `C1K02/2026`) liên kết tới 01 khung mẫu, lưu ngày khai giảng/bế giảng, sĩ số và giáo viên phụ trách từng học viên.

> Ảnh minh họa: [`03_admin_students.png`](anh-giao-dien/03_admin_students.png), [`04_admin_teachers.png`](anh-giao-dien/04_admin_teachers.png), [`05_admin_courses.png`](anh-giao-dien/05_admin_courses.png), [`06_admin_lessons.png`](anh-giao-dien/06_admin_lessons.png), [`07_admin_lesson_detail.png`](anh-giao-dien/07_admin_lesson_detail.png).
