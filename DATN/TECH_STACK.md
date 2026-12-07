# TECH_STACK — Công nghệ sử dụng

## 1. Tổng quan kiến trúc 3 tầng

```text
[Trình duyệt Desktop / Điện thoại]
        │  HTTP/JSON + Bearer JWT (Reverse Proxy /api, /uploads)
        ▼
[Frontend: React 19 + TypeScript + Vite 8 + Tailwind CSS 4]  (Port 5173)
        │  RESTful API (/api/v1/*)
        ▼
[Backend: NestJS 10 + TypeScript + Swagger OpenAPI 3.0]      (Port 3000)
        │  TypeORM DataSource + 16 Stored Procedures (TCP/IP 1433)
        ▼
[Data Layer: MS SQL Server 2019 (QL_DaoTaoLaiXe) + /uploads/avatars/]
```

## 2. Bảng công nghệ chi tiết

| Lớp | Công nghệ / Thư viện | Phiên bản | Lý do lựa chọn |
|---|---|---|---|
| **Frontend Core** | React, TypeScript, Vite, React Router | 19.x / 5.x / 8.x / 7.x | SPA mượt, kiểm kiểu tĩnh chặt, tải lười theo route (`React.lazy`) |
| **Giao diện & Mobile** | Tailwind CSS, Lucide React | 4.x / Latest | Thiết kế phẳng chuẩn doanh nghiệp, Responsive Mobile Drawer cho iOS/Android |
| **Backend Core** | Node.js, NestJS, TypeScript | 24.x / 10.4 / 5.6 | Kiến trúc Modular Clean Architecture, DI, Guards, Pipes, Interceptors |
| **CSDL quan hệ** | Microsoft SQL Server 2019 | 2019 | Giao dịch ACID tin cậy, hỗ trợ `NVARCHAR`, Stored Procedures, Filtered Unique Index |
| **Truy cập dữ liệu** | TypeORM + driver `mssql` | 0.3 / 10.0 | Connection Pool (max 15), gọi trực tiếp 16 Stored Procedures tham số hóa 100% |
| **Xác thực & Bảo mật** | Passport JWT, `bcryptjs`, `class-validator` | 10.2 / 2.4 / 0.14 | Xác thực stateless RFC 7519, băm mật khẩu 10 vòng salt, kiểm định 13 DTO |
| **ETL & Xử lý ảnh** | `fast-xml-parser`, `jpeg2000`, `sharp` | 4.5 / 1.1 / 0.35 | Bóc tách XML Báo cáo 1, giải mã ảnh JP2 sang JPEG chuẩn lưu đĩa tĩnh |
| **Xuất/nhập văn phòng** | `xlsx` (SheetJS), `docx` (OOXML) | 0.18 / 9.14 | Đọc Excel đa sheet (xử lý Excel Serial Date), xuất Excel 14 cột & Word `.docx` |
| **Tài liệu API** | `@nestjs/swagger`, `swagger-ui-express` | 7.4 / 5.0 | Tự động sinh tài liệu OpenAPI 3.0 cho toàn bộ 50 API tại `/api/docs` |

## 3. Điểm mạnh kỹ thuật của lựa chọn công nghệ

1. **Cùng ngôn ngữ TypeScript ở cả Frontend và Backend:** đồng bộ kiểu dữ liệu DTO/Response, giảm lỗi sai tên trường khi tích hợp.
2. **Stored Procedures kết hợp TypeORM QueryRunner Transaction:** các nghiệp vụ phức tạp (nhập XML, phân công Excel, cộng dồn Heartbeat, tổng hợp 08 môn) thực thi nguyên tử ở tầng SQL Server, đảm bảo hiệu năng cao và chống SQL Injection tuyệt đối.
3. **Vite Reverse Proxy (`host: true`):** mọi thiết bị di động trong cùng mạng Wi-Fi truy cập `http://<IP-LAN>:5173` đều gọi `/api/*` và `/uploads/*` chung Origin, không vướng lỗi CORS.

## 4. Công cụ phát triển & kiểm thử
- **IDE:** Visual Studio Code
- **Quản trị CSDL:** SQL Server Management Studio (SSMS)
- **Kiểm thử API:** Swagger UI (`/api/docs`) & REST Client
- **Kiểm thử giao diện đa thiết bị:** Chrome DevTools / Headless Chrome CDP (`1440×900` & `390×844`)
- **Quản lý mã nguồn:** Git
