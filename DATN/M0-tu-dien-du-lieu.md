# M0 — Từ điển dữ liệu (`QL_DaoTaoLaiXe`)

> Đặc tả chi tiết toàn bộ **10 bảng quan hệ chuẩn hóa 3NF** trên Microsoft SQL Server 2019.
> Xem sơ đồ ERD tại [`diagrams/diag_03_erd.png`](diagrams/diag_03_erd.png) và Lược đồ quan hệ tại [`diagrams/diag_09_relational_model.png`](diagrams/diag_09_relational_model.png).

---

## 1. Bảng `VaiTro`
| Cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `MaVaiTro` | `VARCHAR(20)` | `PK` | Mã vai trò: `ADMIN`, `TEACHER`, `STUDENT` |
| `TenVaiTro` | `NVARCHAR(100)` | `NOT NULL` | Tên hiển thị tiếng Việt của vai trò |
| `MoTa` | `NVARCHAR(255)` | `NULL` | Mô tả phạm vi quyền hạn |
| `NgayTao` | `DATETIME` | `DEFAULT GETDATE()` | Thời điểm khởi tạo |

## 2. Bảng `NguoiDung`
| Cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `MaNguoiDung` | `INT` | `PK, IDENTITY(1,1)` | Mã định danh duy nhất người dùng |
| `TenDangNhap` | `NVARCHAR(100)` | `NOT NULL, UK*` | Tên đăng nhập (Học viên từ XML dùng số CCCD) |
| `MatKhauHash` | `NVARCHAR(255)` | `NOT NULL` | Mật khẩu đã băm bằng thuật toán Bcrypt |
| `HoVaTen` | `NVARCHAR(150)` | `NOT NULL` | Họ và tên đầy đủ |
| `MaVaiTro` | `VARCHAR(20)` | `FK → VaiTro` | Vai trò phân quyền của tài khoản |
| `SoCCCD` | `NVARCHAR(20)` | `NULL, UK*` | Số Căn cước công dân / CMND (duy nhất khi `DaXoa = 0`) |
| `NgaySinh` | `DATE` | `NULL` | Ngày sinh chuẩn ISO `YYYY-MM-DD` |
| `GioiTinh` | `NVARCHAR(10)` | `NULL` | Giới tính (`Nam` / `Nữ`) |
| `DiaChiThuongTru` | `NVARCHAR(300)` | `NULL` | Địa chỉ thường trú bóc tách từ `<NOI_TT>` |
| `SoDienThoai` | `NVARCHAR(20)` | `NULL` | Số điện thoại liên hệ |
| `Email` | `NVARCHAR(150)` | `NULL` | Địa chỉ thư điện tử |
| `MaDangKyXML` | `NVARCHAR(50)` | `NULL` | Mã đăng ký từ `<MA_DANG_KY>` trong Báo cáo 1 |
| `SoHoSo` | `NVARCHAR(50)` | `NULL` | Số hồ sơ học viên từ `<SO_HO_SO>` |
| `AvatarUrl` | `NVARCHAR(500)` | `NULL` | Đường dẫn ảnh đại diện tĩnh (`/uploads/avatars/*.jpg`) |
| `TrangThai` | `BIT` | `DEFAULT 1` | `1`: Hoạt động, `0`: Bị khóa |
| `DaXoa` | `BIT` | `DEFAULT 0` | Cờ xóa mềm (`0`: Chưa xóa, `1`: Đã xóa mềm) |
| `NgayTao` / `NgayCapNhat` | `DATETIME` | `DEFAULT GETDATE()` | Thời điểm tạo và cập nhật gần nhất |

## 3. Bảng `KhoaHoc` (Khung chương trình mẫu theo hạng GPLX)
| Cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `MaKhoaHoc` | `INT` | `PK, IDENTITY(1,1)` | Mã khung chương trình mẫu |
| `MaHangGPLX` | `VARCHAR(10)` | `NOT NULL` | Hạng bằng đào tạo (`B1`, `B2`, `C1`) |
| `TenKhoaHoc` | `NVARCHAR(200)` | `NOT NULL` | Tên khung chương trình chuẩn |
| `TongSoGioLyThuyet` | `INT` | `NOT NULL` | Tổng giờ lý thuyết chuẩn của hạng bằng |
| `MoTa` | `NVARCHAR(MAX)` | `NULL` | Mô tả chương trình đào tạo |
| `TrangThai` / `DaXoa` | `BIT` | `DEFAULT 1 / 0` | Trạng thái hoạt động và xóa mềm |

## 4. Bảng `Chuong` (Cấu trúc 08 chương / môn học chuẩn)
| Cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `MaChuong` | `INT` | `PK, IDENTITY(1,1)` | Mã chương học |
| `MaKhoaHoc` | `INT` | `FK → KhoaHoc` | Thuộc khung chương trình mẫu nào |
| `SoThuTu` | `INT` | `NOT NULL` | Thứ tự chương (`1..8`) |
| `MaMonHocChuan` | `INT` | `NOT NULL` | Mã môn học chuẩn (`1..8`) ánh xạ sang báo cáo 14 cột |
| `TenChuong` | `NVARCHAR(250)` | `NOT NULL` | Tên chương / chuyên đề lý thuyết |
| `ThoiLuongChuanGiay` | `INT` | `NOT NULL` | Thời lượng chuẩn của chương tính bằng giây |
| `PhanTramYeuCau` | `INT` | `DEFAULT 80` | Tỷ lệ % thời lượng tối thiểu cần tích lũy để đạt chương |
| `DaXoa` | `BIT` | `DEFAULT 0` | Cờ xóa mềm |

## 5. Bảng `BaiGiang`
| Cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `MaBaiGiang` | `INT` | `PK, IDENTITY(1,1)` | Mã bài giảng điện tử |
| `MaKhoaHoc` / `MaChuong` | `INT` | `FK → KhoaHoc, Chuong` | Liên kết khung khóa học và chương |
| `SoThuTu` | `INT` | `NOT NULL` | Thứ tự bài giảng trong khóa |
| `TenBaiGiang` | `NVARCHAR(300)` | `NOT NULL` | Tiêu đề bài giảng |
| `MonHoc` | `NVARCHAR(150)` | `NULL` | Tên môn học hiển thị |
| `DuongDanVideo` | `NVARCHAR(500)` | `NULL` | Đường dẫn video (YouTube, Drive hoặc MP4) |
| `TaiLieuDinhKem` | `NVARCHAR(500)` | `NULL` | Đường dẫn tài liệu đính kèm |
| `DaXoa` | `BIT` | `DEFAULT 0` | Cờ xóa mềm |

## 6. Bảng `LopHoc` (Khóa học thực tế)
| Cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `MaLopHoc` | `INT` | `PK, IDENTITY(1,1)` | Mã lớp đào tạo thực tế |
| `MaLopHocCode` | `NVARCHAR(50)` | `NOT NULL, UK*` | Mã khóa học thực tế (vd: `C1K01/2026`, `C1K02/2026`) |
| `TenLopHoc` | `NVARCHAR(200)` | `NOT NULL` | Tên lớp học |
| `MaKhoaHoc` | `INT` | `FK → KhoaHoc` | Khung bài giảng mẫu gắn với lớp |
| `MaGiaoVienPhuTrach` | `INT` | `FK → NguoiDung, NULL` | Giáo viên chủ nhiệm / phụ trách chính |
| `NgayKhaiGiang` / `NgayBeGiang` | `DATE` | `NULL` | Thời gian đào tạo của lớp |
| `TrangThai` / `DaXoa` | `BIT` | `DEFAULT 1 / 0` | Trạng thái hoạt động và xóa mềm |

## 7. Bảng `HocVienLopHoc`
| Cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `MaDangKy` | `INT` | `PK, IDENTITY(1,1)` | Mã ghi danh học viên vào lớp |
| `MaHocVien` | `INT` | `FK → NguoiDung, UK*` | Học viên tham gia lớp (cặp `(MaHocVien, MaLopHoc)` duy nhất khi `DaXoa = 0`) |
| `MaLopHoc` | `INT` | `FK → LopHoc, UK*` | Lớp đào tạo thực tế |
| `MaGiaoVien` | `INT` | `FK → NguoiDung, NULL` | Giáo viên được phân công hướng dẫn trực tiếp học viên |
| `TrangThaiHoanThanh` | `NVARCHAR(50)` | `DEFAULT N'DANG_HOC'` | `DANG_HOC` / `DU_DIEU_KIEN` |
| `NgayGhiDanh` / `DaXoa` | `DATETIME / BIT` | `DEFAULT GETDATE() / 0` | Ngày ghi danh và xóa mềm |

## 8. Bảng `TienDoHocTap`, 9. `NhatKyPhienHoc`, 10. `NhatKyHeThong`
| Bảng | Các cột cốt lõi | Ràng buộc & Vai trò |
|---|---|---|
| `TienDoHocTap` | `MaTienDo (PK)`, `MaHocVien (FK)`, `MaLopHoc (FK)`, `MaBaiGiang (FK)`, `ThoiGianHocGiay`, `TrangThai`, `NgayHoanThanh` | Lưu tổng số giây tích lũy thực tế và trạng thái hoàn thành của từng học viên trên từng bài giảng. |
| `NhatKyPhienHoc` | `MaPhienHoc (PK)`, `MaHocVien (FK)`, `MaLopHoc (FK)`, `MaBaiGiang (FK)`, `ThoiDiemBatDau`, `LanDongBoCuoi`, `TongGiayGhiNhan`, `DiaChiIP` | Lưu vết Telemetry Heartbeat 15s và địa chỉ IP để thực thi Wall-clock Cap chống gian lận. |
| `NhatKyHeThong` | `MaNhatKy (PK)`, `MaNguoiDung (FK)`, `HanhDong`, `DoiTuong`, `ChiTiet`, `DiaChiIP`, `NgayTao` | Lưu vết kiểm toán mọi thao tác quản trị (nạp XML, phân công Excel, đổi mật khẩu, xóa mềm). |

> `*UK`: Chỉ mục duy nhất có lọc `WHERE DaXoa = 0` (Filtered Unique Index).
