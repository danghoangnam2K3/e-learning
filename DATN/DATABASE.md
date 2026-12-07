# DATABASE — Thiết kế CSDL quan hệ (`QL_DaoTaoLaiXe`)

> Hệ quản trị CSDL: **Microsoft SQL Server 2019** (TCP/IP Port `1433`, Unicode `NVARCHAR`).
> Quy mô: **10 bảng chuẩn hóa 3NF**, **16 Stored Procedures**, **05 Filtered Unique Indexes**, **11 Covering Indexes**, cơ chế xóa mềm **Soft Delete (`DaXoa = 0/1`)**.
> Bộ mã nguồn SQL đầy đủ nằm tại thư mục [`sql/`](sql/).

---

## 1. Bộ tập lệnh SQL trong [`sql/`](sql/)

| Tập tin | Vai trò |
|---|---|
| `01_schema.sql` | Khởi tạo 10 bảng quan hệ, khóa chính, khóa ngoại, ràng buộc miền giá trị và các chỉ mục cơ bản |
| `02_stored_procedures.sql` | Định nghĩa các Stored Procedures đăng nhập, CRUD người dùng, khóa học, báo cáo |
| `03_seed_data.sql` | Dữ liệu nền: 03 vai trò, tài khoản Admin, 03 khung khóa học mẫu (`B1`, `B2`, `C1`) với 24 chương & 94 bài giảng |
| `04_migration_v2_data_integrity.sql` | Bổ sung 05 Filtered Unique Indexes (`WHERE DaXoa = 0`), bổ sung cột hồ sơ định danh & chuẩn hóa toàn vẹn |
| `05_migration_v2_phase2_sps.sql` | Nâng cấp các Stored Procedures báo cáo sử dụng CTE Pre-aggregation chống Cartesian Join |
| `06_migration_v2_chapter_duration.sql` | Triển khai mô hình thời lượng chuẩn ở cấp Chương (`ThoiLuongChuanGiay`, `PhanTramYeuCau`) |
| `07_migration_v2_phase3_etl.sql` | Nâng cấp `sp_TiepNhanBaoCao1XML` hỗ trợ đầy đủ 11 trường hồ sơ, tự gán giáo viên & lưu vết |
| `QL_DaoTaoLaiXe.sql` / `run_all.sql` | Tập lệnh hợp nhất phục vụ triển khai mới toàn bộ cơ sở dữ liệu |

---

## 2. Sơ đồ quan hệ tóm tắt (10 thực thể)

```text
VaiTro (1) ────────< NguoiDung (N) ────────< NhatKyHeThong (N)
                        │   │
                        │   └──────────────< NhatKyPhienHoc (N)
                        │
KhoaHoc (1) ───────< Chuong (N) ───────────< BaiGiang (N)
   │                                            │
   └───────────────< LopHoc (N)                 │
                        │                       │
                        └──< HocVienLopHoc >────┤ (gắn MaHocVien, MaGiaoVien)
                                                ▼
                                         TienDoHocTap (N)
```

> Xem hình độ phân giải cao tại [`diagrams/diag_03_erd.png`](diagrams/diag_03_erd.png) và [`diagrams/diag_09_relational_model.png`](diagrams/diag_09_relational_model.png). Chi tiết toàn bộ cột xem tại [`M0-tu-dien-du-lieu.md`](M0-tu-dien-du-lieu.md).

---

## 3. Các kỹ thuật thiết kế CSDL nổi bật

1. **Chuẩn hóa 3NF đầy đủ:**
   - Tách `VaiTro` khỏi `NguoiDung`; tách `KhoaHoc` (khung chuẩn theo hạng) khỏi `LopHoc` (lớp vận hành thực tế); tách `Chuong` (08 môn chuẩn) khỏi `BaiGiang`; lưu ảnh đại diện dạng đường dẫn tĩnh (`/uploads/avatars/*.jpg`) thay vì BLOB trong bảng `NguoiDung`.
2. **Xóa mềm (Soft Delete) kết hợp Filtered Unique Index:**
   - Sử dụng cột `DaXoa BIT NOT NULL DEFAULT 0` kết hợp 05 chỉ mục duy nhất có lọc (`WHERE DaXoa = 0`) cho `TenDangNhap`, `SoCCCD`, `MaLopHocCode`, `(MaHocVien, MaLopHoc)`.
   - Giải quyết hoàn toàn bài toán: vừa ngăn trùng dữ liệu đang hoạt động, vừa cho phép tạo mới lại tài khoản/CCCD từng bị xóa mềm mà vẫn giữ nguyên lịch sử đào tạo.
3. **16 Stored Procedures biên dịch sẵn:**
   - Xác thực (`sp_KiemTraDangNhap`), quản lý tài khoản phân trang (`sp_LayDanhSachNguoiDungPhanTrang`), tự động hóa XML (`sp_TiepNhanBaoCao1XML`), đồng bộ tiến độ Heartbeat (`sp_CapNhatTienDoHocTap`), và báo cáo chống lặp dòng bằng CTE (`sp_BaoCaoTongQuanKhoaHoc`, `sp_BaoCaoChiTietHocVien`).
4. **Toàn vẹn giao dịch ACID:**
   - Mọi thao tác nhập liệu hàng loạt (XML, phân công Excel) được bọc trong `BEGIN TRANSACTION ... COMMIT / ROLLBACK`, đảm bảo không bao giờ phát sinh dữ liệu dở dang.
