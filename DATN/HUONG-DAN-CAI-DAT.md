# HƯỚNG DẪN CÀI ĐẶT VÀ VẬN HÀNH HỆ THỐNG

## 1. Yêu cầu môi trường
- **Hệ điều hành:** Windows 10 / 11 (64-bit) hoặc Linux/macOS.
- **Node.js:** phiên bản `>= 20.x` (khuyến nghị Node.js `v22` hoặc `v24`).
- **CSDL:** Microsoft SQL Server 2019 (Express hoặc Developer), đã bật giao thức **TCP/IP cổng `1433`** trong *SQL Server Configuration Manager* và kích hoạt chế độ xác thực *SQL Server and Windows Authentication mode*.

---

## 2. Khởi tạo Cơ sở dữ liệu (`QL_DaoTaoLaiXe`)

1. Mở **SQL Server Management Studio (SSMS)** và kết nối tới SQL Server cục bộ (`localhost,1433`).
2. Tạo cơ sở dữ liệu mới tên `QL_DaoTaoLaiXe` (nếu chưa có).
3. Chạy tuần tự các tập lệnh trong thư mục [`sql/`](sql/) theo đúng thứ tự:
   - `01_schema.sql`
   - `02_stored_procedures.sql`
   - `03_seed_data.sql`
   - `04_migration_v2_data_integrity.sql`
   - `05_migration_v2_phase2_sps.sql`
   - `06_migration_v2_chapter_duration.sql`
   - `07_migration_v2_phase3_etl.sql`
   *(Hoặc chạy trực tiếp tệp hợp nhất `QL_DaoTaoLaiXe.sql`).*

---

## 3. Cấu hình và chạy Backend (NestJS — Port `3000`)

1. Tạo tệp `backend/.env` (dựa trên thông số kết nối SQL Server của máy):

```env
PORT=3000
DB_HOST=localhost
DB_PORT=1433
DB_USERNAME=sa
DB_PASSWORD=<mat_khau_sql_server>
DB_DATABASE=QL_DaoTaoLaiXe
JWT_SECRET=<chuoi_bi_mat_jwt_manh>
JWT_EXPIRES_IN=1d
```

2. Cài đặt thư viện, biên dịch và khởi chạy máy chủ Backend:

```powershell
cd backend
npm install
npm run build
npm run start:prod
```

- Địa chỉ API gốc: `http://localhost:3000/api/v1`
- Tài liệu Swagger OpenAPI 3.0: `http://localhost:3000/api/docs`

---

## 4. Cấu hình và chạy Frontend (React + Vite — Port `5173`)

```powershell
cd frontend
npm install
npm run dev
```

- Truy cập trên **máy tính**: `http://localhost:5173`
- Truy cập trên **điện thoại di động** (cùng mạng Wi-Fi):
  - Do `frontend/vite.config.ts` đã bật sẵn `host: true` và cấu hình proxy cho `/api` và `/uploads` về `http://localhost:3000`, terminal sẽ in ra dòng `Network: http://<IP-LAN>:5173/`.
  - Mở đúng địa chỉ đó trên **iOS Safari** hoặc **Android Chrome** để sử dụng đầy đủ hệ thống với giao diện Responsive Mobile Drawer mà không bị lỗi CORS.

---

## 5. Tài khoản thử nghiệm & Bộ dữ liệu test mẫu

| Vai trò | Tên đăng nhập | Mật khẩu mặc định | Ghi chú |
|---|---|---|---|
| **Quản trị viên** | `admin` | `123456` | Toàn quyền hệ thống (`/`) |
| **Giáo viên** | `HOANG NAM` hoặc `cong_vinh` | `123456` | Cổng Giáo viên (`/gv/khoahoc`) |
| **Học viên** | `079098000101` *(số CCCD sau khi nạp XML 10 HV)* | `HocVien@123` | Cổng Học viên (`/hoc/khoahoc`) |

### Quy trình kiểm thử nhanh chức năng Tự động hóa
1. Đăng nhập tài khoản `admin` → vào **Tự động hóa → Báo cáo 1 (.XML)** → tải tệp `tai_lieu_tham_khao/baocao1_test_10hv.xml` để tự động tạo lớp `C1K02/2026` và 10 học viên kèm ảnh chân dung.
2. Vào **Tự động hóa → Phân công (Excel)** → chọn lớp `C1K02/2026` → tải tệp `tai_lieu_tham_khao/PHAN_GIAO_VIEN_TEST_10HV.xlsx` → đối soát khớp **10/10 học viên theo CCCD** (05 HV cho **HOÀNG NAM**, 05 HV cho **CÔNG VINH**) và nhấn xác nhận phân công.
