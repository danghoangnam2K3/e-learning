# M0 — Phân tích & Thiết kế Hệ thống

## 1. Khảo sát hiện trạng (4 phương thức)
1. **Phỏng vấn trực tiếp:** 02 cán bộ đào tạo & 05 giáo viên hướng dẫn.
2. **Quan sát tác nghiệp:** Đo thời gian lập lớp từ XML (`45–60 phút/lớp`), phân công Excel (`3%–8%` sai sót trùng tên), lập báo cáo cuối khóa (`2–3 giờ`).
3. **Phân tích 04 mẫu biểu gốc:** `baocao1.xml` (17 thẻ khóa học + 11 trường HV + ảnh JP2 Base64), `PHAN_GIAO_VIEN.xlsx` (đa sheet, Excel Serial Date, trùng tên), `Báo cáo khóa học.xlsx` (14 cột), `báo cáo chi tiết học viên.docx` (08 môn chuẩn).
4. **Khảo sát người học (`N = 20`):** 85% học viên có nhu cầu học trên điện thoại di động ngoài giờ hành chính; 90% muốn theo dõi trực quan số giờ đã tích lũy từng chương.

## 2. Kiến trúc tổng thể & Triển khai
- Kiến trúc 3 tầng: React 19 SPA (`5173`) ↔ NestJS 10 Modular API (`3000`) ↔ MS SQL Server 2019 (`1433`) + `/uploads/avatars/`.
- Xem sơ đồ chi tiết:
  - [`diagrams/diag_01_architecture.png`](diagrams/diag_01_architecture.png) — Kiến trúc 3 tầng & 07 modules
  - [`diagrams/diag_07_deployment.png`](diagrams/diag_07_deployment.png) — Mô hình triển khai Desktop & Mobile LAN

## 3. Mô hình Use Case & Lưu đồ nghiệp vụ
- [`diagrams/diag_02_usecase.png`](diagrams/diag_02_usecase.png) — Use Case tổng quát (cấp 0)
- [`diagrams/diag_08_usecase_roles.png`](diagrams/diag_08_usecase_roles.png) — Use Case phân rã 03 tác nhân (23 ca sử dụng)
- [`diagrams/diag_04_etl_flowchart.png`](diagrams/diag_04_etl_flowchart.png) — Biểu đồ hoạt động ETL XML & Excel
- [`diagrams/diag_05_heartbeat_flow.png`](diagrams/diag_05_heartbeat_flow.png) — Biểu đồ hoạt động & tuần tự Heartbeat 15s

## 4. Ma trận phân quyền REST API (`/api/v1`)

| Nhóm API | Đường dẫn tiêu biểu | `ADMIN` | `TEACHER` | `STUDENT` |
|---|---|:---:|:---:|:---:|
| **Auth** | `POST /auth/login`, `GET /auth/profile`, `PATCH /auth/change-password` | ✅ | ✅ | ✅ |
| **Users** | `GET/POST /users`, `PUT/DELETE /users/:id`, `PATCH /users/:id/password` | ✅ | ❌ | ❌ |
| **Users Avatar** | `POST /users/me/avatar` | ✅ | ✅ | ✅ |
| **Courses** | `GET/POST /courses`, `POST/PUT/DELETE /courses/:id/chapters & /lessons` | ✅ | Chỉ xem | Chỉ xem |
| **Classes** | `GET/POST/PUT/DELETE /classes`, `GET /classes/:id/students` | ✅ | Phạm vi GV | ❌ |
| **Automation** | `POST /automation/import-file`, `/preview-teacher-assign`, `/assign-teachers` | ✅ | ❌ | ❌ |
| **LMS** | `GET /lms/my-courses`, `/courses/:id/curriculum`, `POST /lms/heartbeat` | ❌ | ❌ | ✅ |
| **Reports** | `GET /reports/dashboard-stats` | ✅ | ❌ | ❌ |
| **Reports Export** | `GET /reports/courses`, `/students/:id`, `/export-course-excel/:id`, `/export-student-doc/:id` | ✅ | Phạm vi GV | ❌ |
