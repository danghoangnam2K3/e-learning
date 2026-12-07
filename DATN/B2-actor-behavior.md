# Bước 2 — Tác nhân (Actor) & Hành vi (Behavior)

## 1. Bảng Actor – Behavior

| STT | Tác nhân (Actor) | Loại | Hành vi chính trong hệ thống | Nhóm User Story |
|:-:|:---|:---|:---|:---|
| 1 | **Quản trị viên** (`ADMIN`) | Primary | Xem Dashboard KPI & Audit Log · CRUD Học viên, Giáo viên, Tài khoản · Đặt lại mật khẩu độc lập · Khóa/mở khóa & xóa mềm · Quản trị Khóa học thực tế & Khung 08 chương bài giảng · Nạp Báo cáo 1 `.XML` tự động · Phân công GV qua Excel đa sheet · Xem & xuất toàn bộ Báo cáo 14 cột (Excel) và Chi tiết HV (Word) | `US-AD-01`…`10` |
| 2 | **Giáo viên** (`TEACHER`) | Primary | Đăng nhập Cổng Giáo viên (`/gv`) · Xem danh sách lớp học được phân công phụ trách · Xem danh sách học viên hướng dẫn trực tiếp · Theo dõi % hoàn thành & số giờ tích lũy của từng học viên · Xem & xuất báo cáo chỉ trong đúng phạm vi phụ trách | `US-GV-01`…`05` |
| 3 | **Học viên** (`STUDENT`) | Primary | Đăng nhập bằng số CCCD vào Cổng Học viên (`/hoc`) · Xem danh sách khóa học đã ghi danh & thông tin GV hướng dẫn · Xem đề cương 08 chương – 32 bài giảng · Học video bài giảng, tích lũy giờ học qua Heartbeat 15s & lưu tiến độ thủ công · Học mượt trên trình duyệt điện thoại | `US-HV-01`…`05` |
| — | *Mọi vai trò đã đăng nhập* | Primary | Đăng nhập hợp nhất JWT · Xem hồ sơ cá nhân · Cập nhật ảnh đại diện tĩnh · Tự đổi mật khẩu cá nhân · Đăng xuất | `US-CH-01`…`02` |
| 4 | **MS SQL Server 2019** | Secondary System | Cưỡng chế toàn vẹn dữ liệu độc lập qua PK/FK, 05 Filtered Unique Indexes (`WHERE DaXoa = 0`), thực thi 16 Stored Procedures và Rollback giao dịch ACID khi phát sinh lỗi | Ràng buộc toàn hệ thống |

---

## 2. Ma trận phân định quyền chặt chẽ (RBAC + Data Scoping)

Nguyên tắc cốt lõi: **Mọi kiểm soát quyền được thực thi tại Backend (`JwtAuthGuard`, `RolesGuard`, điều kiện lọc phạm vi SQL)**; việc ẩn menu trên Frontend chỉ mang tính trải nghiệm UI.

| Hành vi / Tài nguyên | `ADMIN` | `TEACHER` | `STUDENT` | Cơ chế bảo vệ tại Backend |
|---|:-:|:-:|:-:|---|
| Xem Dashboard KPI & Nhật ký hệ thống | ✅ | ❌ (`403`) | ❌ (`403`) | `@Roles(Role.ADMIN)` |
| Quản lý Tài khoản, Reset mật khẩu, Xóa mềm | ✅ | ❌ (`403`) | ❌ (`403`) | `@Roles(Role.ADMIN)` + `PATCH /users/:id/password` |
| Cấu hình Khung bài giảng 08 chương | ✅ | ❌ (`403`) | ❌ (`403`) | `@Roles(Role.ADMIN)` |
| Tự động hóa nạp XML & Phân công Excel | ✅ | ❌ (`403`) | ❌ (`403`) | `@Roles(Role.ADMIN)` + SQL Transaction |
| Xem danh sách Lớp & Học viên phụ trách | ✅ (Toàn bộ) | ✅ (Chỉ phạm vi GV) | ❌ (`403`) | SQL Scoping `hl.MaGiaoVien = @teacherId` |
| Xuất Excel 14 cột & Word chi tiết HV | ✅ (Toàn bộ) | ✅ (Chỉ lớp/HV phụ trách) | ❌ (`403`) | Kiểm tra quyền phạm vi trước khi xuất; sai → `403` |
| Học bài giảng & gửi Heartbeat 15 giây | ❌ (`403`) | ❌ (`403`) | ✅ (Chỉ lớp đã ghi danh) | `@Roles(Role.STUDENT)` + kiểm tra ghi danh + Wall-clock Cap |
| Xem hồ sơ cá nhân, đổi ảnh đại diện, đổi mật khẩu | ✅ | ✅ | ✅ | `JwtAuthGuard` dùng `userId` từ JWT |
