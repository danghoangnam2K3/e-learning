# Bước 3 — User Stories & Tiêu chí chấp nhận (Acceptance Criteria)

> Tổng cộng **22 User Stories** chia theo 04 nhóm: Chung (`US-CH`), Quản trị viên (`US-AD`), Giáo viên (`US-GV`) và Học viên (`US-HV`), bám sát 100% tính năng thực tế đã triển khai.

---

## 1. Nhóm Chung (Tất cả vai trò)

### `US-CH-01`: Đăng nhập hợp nhất và tự động điều hướng phân hệ
- **Là** người dùng (`ADMIN`, `TEACHER`, `STUDENT`), **tôi muốn** đăng nhập tại một màn hình chung bằng tên đăng nhập và mật khẩu **để** được điều hướng đúng vào không gian làm việc của vai trò mình.
- **AC1:** Nhập đúng thông tin → trả về JWT hợp lệ, lưu `sessionStorage`, tự điều hướng về `/` (Admin), `/gv/khoahoc` (GV) hoặc `/hoc/khoahoc` (HV).
- **AC2:** Nhập sai mật khẩu hoặc tên đăng nhập không tồn tại → trả về HTTP `401` và hiển thị thông báo rõ ràng.
- **AC3:** Tài khoản bị khóa (`TrangThai = 0`) hoặc đã xóa mềm (`DaXoa = 1`) → từ chối đăng nhập (`403`).

### `US-CH-02`: Quản lý hồ sơ cá nhân, ảnh đại diện và đổi mật khẩu
- **Là** người dùng đã đăng nhập, **tôi muốn** xem thông tin tài khoản, tải ảnh đại diện mới và đổi mật khẩu cá nhân **để** bảo mật tài khoản.
- **AC1:** Chỉ chấp nhận ảnh `JPG/PNG/WEBP` dung lượng `<= 2MB`; ảnh mới lưu tại `/uploads/avatars/` và tự động xóa tệp ảnh cũ trên đĩa.
- **AC2:** Đổi mật khẩu yêu cầu nhập đúng mật khẩu hiện tại, mật khẩu mới `>= 6` ký tự và xác nhận khớp; lưu dạng Bcrypt hash.

---

## 2. Nhóm Quản trị viên (`ADMIN`)

### `US-AD-01`: Xem Dashboard tổng quan thời gian thực
- **AC1:** Hiển thị chính xác 04 chỉ số KPI từ SQL Server (Tổng học viên, Giáo viên đào tạo, Số lớp đang mở, Tỷ lệ đủ điều kiện).
- **AC2:** Hiển thị biểu đồ xu hướng 06 tháng gần nhất (giờ học tích lũy & lượt hoàn thành bài) và danh sách Nhật ký hệ thống mới nhất.

### `US-AD-02`: Quản lý Học viên (CRUD, tìm kiếm, phân trang, xóa mềm)
- **AC1:** Tìm kiếm debounce `300ms` theo họ tên, CCCD, SĐT, email; phân trang phía máy chủ chính xác.
- **AC2:** Xóa mềm (`DaXoa = 1`) không làm mất lịch sử đào tạo; Filtered Unique Index cho phép tạo lại học viên cùng CCCD nếu cần.

### `US-AD-03`: Quản lý Giáo viên
- **AC1:** Thêm mới, cập nhật thông tin, khóa/mở khóa và xem danh sách giáo viên đang công tác phục vụ phân công lớp.

### `US-AD-04`: Quản lý Tài khoản & Đặt lại mật khẩu độc lập
- **AC1:** Đặt lại mật khẩu gọi `PATCH /api/v1/users/:id/password`, chỉ cập nhật duy nhất cột `MatKhauHash`, **không làm mất CCCD, SĐT hay hồ sơ** của học viên.
- **AC2:** Ghi vết hành động `DOI_MAT_KHAU_ADMIN` vào bảng `NhatKyHeThong`.

### `US-AD-05`: Quản lý Khóa học thực tế (`LopHoc`)
- **AC1:** Tách biệt rõ lớp đào tạo thực tế (ví dụ `C1K01/2026`, `C1K02/2026`) với khung bài giảng mẫu; hỗ trợ cập nhật ngày khai giảng/bế giảng và giáo viên chủ nhiệm.

### `US-AD-06`: Cấu hình Khung bài giảng mẫu 08 Chương
- **AC1:** Quản lý khung chuẩn theo hạng `B1`, `B2`, `C1` gồm 08 chương; cấu hình được thời lượng chuẩn từng giây (`ThoiLuongChuanGiay`) và tỷ lệ đạt (`PhanTramYeuCau`).
- **AC2:** Thêm/sửa/xóa bài giảng (video YouTube, Google Drive hoặc MP4 trực tiếp + tài liệu đính kèm) trong từng chương.

### `US-AD-07`: Tự động hóa tiếp nhận Báo cáo 1 (`.XML`)
- **AC1:** Chọn/kéo thả tệp `.xml` → hiển thị bản xem trước siêu dữ liệu khóa học (mã khóa, hạng GPLX, sĩ số) trước khi nạp.
- **AC2:** Thực thi `sp_TiepNhanBaoCao1XML` trong Transaction: tạo lớp mới, ánh xạ khung 08 chương tương ứng hạng bằng, giải mã ảnh chân dung JP2/JPEG lưu tĩnh và tạo tài khoản học viên (`TenDangNhap = CCCD`, mật khẩu mặc định `HocVien@123`).
- **AC3:** Học viên đã có tài khoản trước đó được cập nhật bổ sung hồ sơ mà không bị ghi đè mật khẩu đang dùng.

### `US-AD-08`: Tự động hóa Phân công Giáo viên từ Excel (`.XLSX`)
- **AC1:** Đọc đa trang tính Excel, chuẩn hóa Unicode NFD, loại bỏ tiền tố `Thầy/Cô` và chuẩn hóa ngày sinh Excel Serial Date.
- **AC2:** Đối soát trước (Preview) theo 04 tầng ưu tiên: `CCCD → Họ tên + Ngày sinh → SĐT → Họ tên duy nhất`.
- **AC3:** Nếu phát hiện học viên trùng họ tên không có CCCD/Ngày sinh phân biệt → đánh dấu `AMBIGUOUS` và bỏ qua an toàn; nếu thiếu tài khoản giáo viên → chặn thực thi và cảnh báo rõ tên giáo viên thiếu.
- **AC4:** Xác nhận lưu cập nhật hàng loạt `HocVienLopHoc.MaGiaoVien` trong 01 SQL Transaction và ghi nhật ký hệ thống.

### `US-AD-09`: Báo cáo Khóa học 14 cột & Xuất Excel
- **AC1:** Hiển thị bảng tổng hợp 14 cột (thông tin học viên + 08 môn lý thuyết chuẩn + đánh giá đủ điều kiện) bằng CTE Pre-aggregation không lặp dòng.
- **AC2:** Nút Xuất Excel tải tệp `.xlsx` đúng chuẩn 14 cột, không lỗi font tiếng Việt UTF-8.

### `US-AD-10`: Báo cáo chi tiết từng Học viên & Xuất Word
- **AC1:** Tìm kiếm học viên phân trang bên trái, hiển thị đầy đủ hồ sơ và bảng 08 môn chuẩn bên phải.
- **AC2:** Nút Xuất Word tải tệp `.docx` khớp 100% số liệu trong cơ sở dữ liệu; hỗ trợ nút In trực tiếp.

---

## 3. Nhóm Giáo viên (`TEACHER`)

### `US-GV-01`: Xem danh sách khóa học và lớp phụ trách
- **AC1:** Chỉ hiển thị các lớp có học viên được phân công cho giáo viên hoặc lớp giáo viên làm chủ nhiệm.

### `US-GV-02`: Xem danh sách học viên hướng dẫn
- **AC1:** Chỉ hiển thị đúng nhóm học viên thuộc phạm vi phụ trách (ví dụ giáo viên `HOÀNG NAM` thấy đúng 5/5 học viên được phân công từ file Excel lớp `C1K02/2026`).

### `US-GV-03`: Theo dõi chi tiết tiến độ từng bài giảng của học viên
- **AC1:** Xem được tổng số giờ tích lũy, số bài đã học và trạng thái hoàn thành từng chương của học viên thuộc phạm vi.

### `US-GV-04`: Bảo vệ phân quyền phạm vi dữ liệu (RBAC Data Scoping)
- **AC1:** Nếu gọi trực tiếp API yêu cầu lớp hoặc học viên của giáo viên khác → Backend lập tức trả về HTTP `403 Forbidden`.

### `US-GV-05`: Quản lý hồ sơ giáo viên & sử dụng trên điện thoại
- **AC1:** Xem hồ sơ cá nhân, đổi mật khẩu/ảnh đại diện và mở menu trượt Mobile Drawer mượt mà trên điện thoại.

---

## 4. Nhóm Học viên (`STUDENT`)

### `US-HV-01`: Xem danh sách khóa học đã ghi danh
- **AC1:** Hiển thị lớp học, hạng GPLX, thông tin giáo viên hướng dẫn (họ tên, SĐT), thời gian khóa học và thanh tiến độ %.

### `US-HV-02`: Xem đề cương khóa học 08 Chương – 32 Bài giảng
- **AC1:** Hiển thị dạng Accordion mở rộng/thu gọn tất cả, hiện rõ tỷ lệ hoàn thành và thời lượng chuẩn từng chương.

### `US-HV-03`: Học trực tuyến & đồng bộ Heartbeat 15 giây
- **AC1:** Bộ đếm không tự chạy khi chưa bấm bắt đầu phát; gửi `POST /api/v1/lms/heartbeat` mỗi 15 giây và cập nhật ngay thanh tiến độ cấp Chương.
- **AC2:** Hỗ trợ nút *Lưu tiến độ* thủ công và tự động đánh dấu hoàn thành Chương khi học đủ bài và đạt `>= 80%` thời lượng chuẩn.

### `US-HV-04`: Phòng thủ chống gian lận hai lớp
- **AC1:** Khi chuyển tab hoặc thu nhỏ trình duyệt (`visibilitychange`), bộ đếm dừng ngay lập tức và hiện cảnh báo *“Tạm dừng (Rời tab)”*.
- **AC2:** Nếu gửi giả mạo `deltaSeconds` lớn hơn thời gian thực trôi qua → máy chủ cắt trần theo `min(delta, elapsed + 3s, 45s)` và lưu vết địa chỉ IP vào `NhatKyPhienHoc`.

### `US-HV-05`: Học tập mượt mà trên trình duyệt điện thoại
- **AC1:** Trên màn hình `< 1024px`, trình phát Video tự động đưa lên trước Đề cương (`order-1`), thẻ `<video>` bật `playsInline` tương thích iOS Safari, không tràn ngang (`scrollWidth <= innerWidth`).
