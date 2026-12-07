# M1 — Nền tảng Dự án & Kiến trúc Mã nguồn

## 1. Cấu trúc mã nguồn dự án

```text
baocaotn/
├── backend/                          # NestJS 10 + TypeScript + TypeORM
│   ├── src/
│   │   ├── main.ts                   # Bootstrap, CORS, Compression, ValidationPipe, Swagger /api/docs
│   │   ├── common/                   # JwtAuthGuard, RolesGuard, AllExceptionsFilter, ResponseInterceptor
│   │   ├── database/                 # DatabaseModule (SQL Server 2019 TCP/IP 1433, Pool max 15)
│   │   └── modules/                  # 07 phân hệ độc lập: auth, users, courses, classes, automation, lms, reports
│   └── uploads/avatars/              # Lưu trữ ảnh chân dung tĩnh (.jpg)
├── frontend/                         # React 19 + TypeScript + Vite 8 + Tailwind CSS 4
│   ├── vite.config.ts                # host: true + Reverse Proxy /api & /uploads → :3000
│   └── src/
│       ├── context/AuthContext.tsx   # Trạng thái đăng nhập, Sidebar desktop & Mobile Drawer
│       ├── layouts/                  # MainLayout (Admin), TeacherLayout (GV), StudentLayout (HV)
│       ├── pages/                    # Trang lazy-loaded cho 03 phân hệ
│       ├── components/               # Các thành phần quản trị, ETL, báo cáo & biểu đồ
│       └── services/api.ts           # Lớp gọi API tập trung đính kèm Bearer JWT
├── sql/                              # 09 tập lệnh SQL (schema, 16 SPs, seed, migration)
├── tai_lieu_tham_khao/               # Dữ liệu mẫu XML, Excel, Word & bộ test 10 HV
└── DATN/                             # Hồ sơ kỹ thuật đồ án (B1–B5, M0–M9, SRS, hình ảnh, sơ đồ)
```

## 2. Cơ chế nền tảng Backend (`backend/src/main.ts`)
- **Global Prefix:** `/api/v1` cho toàn bộ 50 endpoints.
- **ValidationPipe:** `whitelist: true, transform: true` tự động lọc trường thừa và kiểm định 13 DTO bằng `class-validator`.
- **ResponseInterceptor:** Chuẩn hóa mọi phản hồi thành công về cấu trúc nhất quán `{ success: true, data, timestamp }`.
- **AllExceptionsFilter:** Bắt tập trung cả lỗi HTTP lẫn mã lỗi nghiệp vụ trả ra từ `RAISERROR` trong Stored Procedures của SQL Server.
- **OpenAPI 3.0 / Swagger UI:** Gắn 208 `@Api*` decorators trên 20 tệp, xuất bản tại `http://localhost:3000/api/docs` hỗ trợ xác thực trực tiếp bằng nút `Authorize (JWT-auth)` (xem [`anh-giao-dien/18_swagger_docs.png`](anh-giao-dien/18_swagger_docs.png)).

## 3. Thiết kế Hệ thống Giao diện Frontend
- **Hệ màu Enterprise phẳng:** Nền sáng trung tính `#F5F6F8`, thanh điều hướng tối than chì `#111318`, màu nhấn Cobalt `#1E4E8C`, viền `#E2E5EC` đạt chuẩn tương phản WCAG AA.
- **Tối ưu hiệu năng tải:** Tách bundle từng trang qua `React.lazy` + `Suspense`, kiểm chứng `tsc -b && vite build` đạt **0 lỗi** trong `< 700 ms`.
