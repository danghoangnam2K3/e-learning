# QL_DaoTaoLaiXe — Hệ thống Quản lý Đào tạo Lái xe & Học trực tuyến (E-Learning LMS)

Đồ án tốt nghiệp CNTT — Trường Đại học Lạc Hồng.

Xây dựng nền tảng web quản lý đào tạo lái xe và học trực tuyến tích hợp tự động hóa dữ liệu trên **Microsoft SQL Server 2019**: tự động nạp hồ sơ đầu khóa từ Báo cáo 1 (`.XML`) kèm giải mã ảnh chân dung JPEG2000 sang JPEG và cấp tài khoản hàng loạt, tự động đối soát phân công giáo viên từ bảng tính Excel đa trang tính theo 04 tầng ưu tiên (cô lập trùng tên `AMBIGUOUS`), không gian học lý thuyết 08 chương tích hợp cơ chế Heartbeat 15 giây chống gian lận hai lớp (Page Visibility + Server Wall-clock Cap), giao diện Responsive Mobile Drawer (`390×844`), và hệ thống báo cáo CTE chống nhân bản dữ liệu kèm xuất tự động Excel 14 cột (`.xlsx`) & Word chi tiết học viên (`.docx`).

| Thành phần | Công nghệ |
|---|---|
| **CSDL** | Microsoft SQL Server 2019 (`QL_DaoTaoLaiXe`) — 10 bảng chuẩn 3NF, 16 Stored Procedures, 05 Filtered Unique Index trong `sql/` và `DATN/sql/` |
| **Backend** | NestJS 10, TypeScript, TypeORM (`mssql`), JWT + `bcryptjs`, RBAC Data Scoping, Swagger OpenAPI 3.0 — cổng `3000` |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router 7 — 03 cổng người dùng (`ADMIN`, `TEACHER`, `STUDENT`) + Mobile Drawer — cổng `5173` |
| **Tự động hóa & Biểu mẫu** | `fast-xml-parser`, `jpeg2000`, `sharp` (ETL XML & ảnh chân dung), `xlsx` (đối soát phân công & xuất Excel 14 cột), `docx` (xuất hồ sơ Word 08 môn) |
| **Kiểm thử & Đánh giá** | 30 ca kiểm thử tích hợp/RBAC/ETL/Mobile (`30/30` đạt), đánh giá định lượng Confusion Matrix / F1 / MAE–MAPE / SUS (`84.5/100`) |

## Bắt đầu nhanh

Đã cài Microsoft SQL Server 2019 (bật TCP/IP cổng `1433`, xác thực hỗn hợp), chạy tập lệnh khởi tạo CSDL `QL_DaoTaoLaiXe` trong `sql/` và cấu hình tệp `backend/.env` (xem chi tiết tại **[hướng dẫn cài đặt](DATN/HUONG-DAN-CAI-DAT.md)**):

```powershell
cd backend;  npm install; npm run build; npm run start:prod   # API: http://localhost:3000/api/v1 · Swagger: http://localhost:3000/api/docs
cd frontend; npm install; npm run dev                         # Cửa sổ thứ hai → http://localhost:5173 (hỗ trợ mở qua IP LAN trên điện thoại)
```

Kiểm tra biên dịch sạch sản phẩm:
- Backend: `cd backend; npm run build`
- Frontend: `cd frontend; npm run build` (`tsc -b && vite build`)

Dữ liệu kiểm thử nhanh tự động hóa có sẵn trong `tai_lieu_tham_khao/`:
- `baocao1_test_10hv.xml` — Nạp tự động khóa `C1K02/2026` (hạng `C1`, 10 học viên kèm ảnh chân dung).
- `PHAN_GIAO_VIEN_TEST_10HV.xlsx` — Phân công khớp `10/10` học viên theo CCCD cho 02 giáo viên (`HOÀNG NAM` & `CÔNG VINH`).

## Cấu trúc dự án

| Thư mục / Tệp | Vai trò |
|---|---|
| `backend/` | Mã nguồn máy chủ NestJS 10 (07 modules, 50 RESTful API endpoints, Swagger `/api/docs`) |
| `frontend/` | Mã nguồn giao diện React 19 + Vite 8 + Tailwind CSS 4 (03 cổng vai trò + Responsive Mobile) |
| `sql/` | Tập lệnh SQL khởi tạo schema 3NF, 16 Stored Procedures, migration và dữ liệu mẫu |
| `DATN/` | Toàn bộ hồ sơ tài liệu kỹ thuật đồ án (`B1`–`B5`, `SRS`, `M0`–`M9`, 28 ảnh màn hình, 10 sơ đồ) |
| `tai_lieu_tham_khao/` | Dữ liệu mẫu đầu vào/đầu ra kiểm chứng (XML Báo cáo 1, Excel phân công giáo viên) |
| `Bao_Cao_Tot_Nghiep_LMS_DaoTaoLaiXe_LHU.docx` | Cuốn báo cáo tốt nghiệp hoàn chỉnh (80 trang, 28 hình, 18 bảng) |

## Tài liệu

| | |
|---|---|
| [DATN/HUONG-DAN-CAI-DAT.md](DATN/HUONG-DAN-CAI-DAT.md) | Cài đặt từng bước, cấu hình `.env`, chạy trên điện thoại LAN & tài khoản demo |
| [DATN/SRS.md](DATN/SRS.md) | Đặc tả yêu cầu phần mềm IEEE 830 (tổng hợp từ quy trình phân tích 5 bước `B1`–`B5`) |
| [DATN/M0-phan-tich-thiet-ke.md](DATN/M0-phan-tich-thiet-ke.md) | Khảo sát 04 phương thức, Use Case, ma trận phân quyền, ERD, kiến trúc & API |
| [DATN/M4-tu-dong-hoa-etl-xml-excel.md](DATN/M4-tu-dong-hoa-etl-xml-excel.md) | Tự động hóa ETL nạp XML Báo cáo 1 (JP2 → JPEG) & phân công Excel 04 tầng |
| [DATN/M5-hoc-truc-tuyen-lms-heartbeat.md](DATN/M5-hoc-truc-tuyen-lms-heartbeat.md) | Cổng Học viên/Giáo viên, Heartbeat 15s chống gian lận 02 lớp & Mobile Drawer |
| [DATN/M8-bang-ca-kiem-thu.md](DATN/M8-bang-ca-kiem-thu.md) | 30 ca kiểm thử chi tiết (Auth/RBAC, ETL, LMS, Báo cáo, Mobile `390×844`) |
| [DATN/M8-do-hieu-nang.md](DATN/M8-do-hieu-nang.md) | Đo hiệu năng API & đánh giá độ chính xác định lượng (F1, MAE/MAPE, SUS) |
| [DATN/M9-bao-cao-bao-ve.md](DATN/M9-bao-cao-bao-ve.md) | Ánh xạ cuốn báo cáo, kịch bản bảo vệ 15 phút & 15 câu hỏi phản biện hội đồng |
| [DATN/README.md](DATN/README.md) | Mục lục toàn bộ hồ sơ đồ án |
