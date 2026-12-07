# M4 — Tự động hóa ETL (Báo cáo 1 `.XML` & Phân công Excel `.XLSX`)

> Phân hệ kỹ thuật lõi tạo giá trị khác biệt lớn nhất của đề tài (`backend/src/modules/automation/automation.service.ts`).

---

## 1. Quy trình tự động hóa tiếp nhận Báo cáo 1 (`.XML`)
1. **Xem trước phía trình duyệt:** `AutomationReport1.tsx` sử dụng `DOMParser` đọc ngay siêu dữ liệu khóa học (`MA_KHOA_HOC`, `HANG_GPLX`, `NGAY_KHAI_GIANG`, `NGAY_BE_GIANG`, `SO_HOC_SINH`) để quản trị viên xác nhận trước khi tải lên.
2. **Bóc tách dữ liệu phía Backend:**
   - Parse bằng `fast-xml-parser` (`parseTagValue: false` giữ nguyên số `0` đầu của CCCD và SĐT).
   - Chuẩn hóa ngày sinh `YYYYMMDD` → `YYYY-MM-DD`, giới tính `M/F` → `Nam/Nữ`, lấy đủ 11 trường hồ sơ.
3. **Giải mã ảnh chân dung JPEG2000 (JP2) & JPEG:**
   - Kiểm tra 6 byte đầu (`00 00 00 0C 6A 50`): nếu là ảnh sinh trắc JP2, dùng thư viện `jpeg2000` (`JpxImage`) giải mã pixel thô rồi nén JPEG bằng `sharp`; nếu là ảnh JPEG/PNG/WEBP thông thường, tối ưu trực tiếp bằng `sharp`.
   - Lưu tĩnh tại `/uploads/avatars/avatar-<cccd>-<ts>.jpg` và chỉ lưu đường dẫn ngắn vào `NguoiDung.AvatarUrl`.
4. **Thực thi `sp_TiepNhanBaoCao1XML` trong Transaction:**
   - Tự tạo lớp mới, gắn khung bài giảng mẫu đúng hạng GPLX (`C1` → 08 chương / 32 bài), cấp tài khoản hàng loạt (`TenDangNhap = CCCD`, mật khẩu mặc định `HocVien@123` băm Bcrypt; không ghi đè mật khẩu tài khoản đã tồn tại) và ghi danh vào `HocVienLopHoc`.

---

## 2. Thuật toán đối soát 04 tầng & Phân công Giáo viên qua Excel (`.XLSX`)
1. **Đọc đa trang tính & chuẩn hóa chuỗi:**
   - Tự động quét tất cả sheet hợp lệ trong workbook, nhận diện hàng tiêu đề linh hoạt (`Họ`, `Tên`, `ngày sinh`, `Số CMND`, `Tên giáo viên`), lọc bỏ hàng nhóm kiểu `"5 Học viên"`.
   - Chuẩn hóa tiếng Việt Unicode NFD (bỏ dấu, chữ thường, gom khoảng trắng) và loại bỏ tiền tố `Thầy / Cô / GV`.
   - Chuyển đổi tự động ngày sinh lưu dạng Excel Serial Date (ví dụ `38004` → `2004-01-18`).
2. **Đối soát học viên theo 04 bậc ưu tiên (Precision-first):**
   - **Bậc 1:** Khớp tuyệt đối theo **Số CCCD** (`cleanCccd`).
   - **Bậc 2:** Khớp đồng thời **Họ và tên + Ngày sinh**.
   - **Bậc 3:** Khớp theo **Số điện thoại**.
   - **Bậc 4:** Khớp theo **Họ và tên duy nhất** — nếu phát hiện `>= 2` học viên trùng họ tên trong lớp hoặc trong chính file Excel mà không có CCCD/Ngày sinh phân biệt → đánh dấu **`AMBIGUOUS`** và bỏ qua an toàn, **tuyệt đối không gán nhầm** (`FP = 0`).
3. **Lưu hàng loạt nguyên tử:** Cập nhật `HocVienLopHoc.MaGiaoVien` cho toàn bộ dòng `MATCHED` trong **01 SQL Transaction** (`QueryRunner`) và ghi vết vào `NhatKyHeThong`.

> Kiểm chứng thực tế trên bộ test `baocao1_test_10hv.xml` + `PHAN_GIAO_VIEN_TEST_10HV.xlsx`: nạp thành công lớp `C1K02/2026` (10/10 HV + 10 ảnh), đối soát khớp **10/10 CCCD** phân bổ đúng **5 HV cho HOÀNG NAM** và **5 HV cho CÔNG VINH**.
> Xem ảnh: [`08_admin_xml.png`](anh-giao-dien/08_admin_xml.png), [`09_admin_excel.png`](anh-giao-dien/09_admin_excel.png) và [`diagrams/diag_04_etl_flowchart.png`](diagrams/diag_04_etl_flowchart.png).
