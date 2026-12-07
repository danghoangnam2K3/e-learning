# M8 — Bảng ca kiểm thử hệ thống (30 Test Cases)

> **Phạm vi kiểm thử**: Kiểm thử hộp đen chức năng (Functional), Kiểm thử tích hợp API (RESTful + Stored Procedures), Kiểm thử bảo mật phân quyền (RBAC 401/403), Kiểm thử ETL tự động hóa (XML & Excel) và Kiểm thử tương thích thiết bị di động (`390×844`).
> **Môi trường kiểm thử**: Windows 11, SQL Server 2019 (`QL_DaoTaoLaiXe`), Node.js v20 / NestJS 10 (`:3000`), React 19 / Vite 8 (`:5173`), Chrome Desktop (`1440×900`) & Headless Chrome Mobile (`390×844`).

---

## 1. Tổng hợp kết quả kiểm thử

| Nhóm kiểm thử | Ký hiệu | Số ca | Đạt | Không đạt | Tỷ lệ đạt |
|---|---|---:|---:|---:|---:|
| Xác thực, JWT & Phân quyền RBAC | `TC-AUTH` | 5 | 5 | 0 | **100%** |
| Quản trị Người dùng, Giáo viên & Reset mật khẩu | `TC-USR` | 4 | 4 | 0 | **100%** |
| Quản lý Khóa học, 08 Chương & Bài giảng | `TC-CRS` | 4 | 4 | 0 | **100%** |
| Tự động hóa ETL — Nạp Báo cáo 1 `.xml` | `TC-XML` | 4 | 4 | 0 | **100%** |
| Tự động hóa ETL — Phân công Giáo viên `.xlsx` | `TC-XLS` | 4 | 4 | 0 | **100%** |
| Học trực tuyến LMS, Heartbeat & Chống gian lận | `TC-LMS` | 4 | 4 | 0 | **100%** |
| Báo cáo KPI, CTE & Xuất Excel / Word | `TC-RPT` | 3 | 3 | 0 | **100%** |
| Giao diện Responsive Mobile Drawer (`390×844`) | `TC-MOB` | 2 | 2 | 0 | **100%** |
| **Tổng cộng** | | **30** | **30** | **0** | **100%** |

---

## 2. Chi tiết 30 ca kiểm thử thực tế

### Nhóm 1 — Xác thực, JWT & Phân quyền RBAC (`TC-AUTH`)

| Mã TC | Tên ca kiểm thử | Điều kiện tiên quyết | Các bước thực hiện | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|---|---|
| `TC-AUTH-01` | Đăng nhập thành công theo đúng 03 vai trò | Có tài khoản `ADMIN`, `TEACHER`, `STUDENT` hợp lệ | Nhập đúng `tenDangNhap` và `matKhau` cho từng vai trò tại `/login` | Trả về HTTP `200`, cấp JWT hợp lệ và điều hướng đúng về `/admin`, `/gv/khoa-hoc`, `/hoc/khoa-hoc` | Điều hướng chuẩn xác cả 03 vai trò, lưu JWT và hiển thị đúng tên người dùng | **Đạt** |
| `TC-AUTH-02` | Từ chối đăng nhập khi sai mật khẩu hoặc tài khoản bị khóa | Có tài khoản đang tồn tại và 01 tài khoản có `TrangThai = 0` | Gửi `POST /api/auth/login` với mật khẩu sai, sau đó thử đăng nhập bằng tài khoản bị khóa | Trả về HTTP `401 Unauthorized` kèm thông báo lỗi tiếng Việt rõ ràng, không lộ cấu trúc DB | Trả về `401`, hiển thị đúng thông báo trên giao diện đăng nhập | **Đạt** |
| `TC-AUTH-03` | Chặn truy cập trái phép API quản trị (RBAC Endpoint) | Đăng nhập bằng tài khoản `STUDENT` lấy JWT | Gọi `GET /api/users` và `POST /api/automation/import-xml` bằng Bearer token của học viên | `RolesGuard` chặn ngay từ tầng Controller, trả về HTTP `403 Forbidden` | Trả về `403 Forbidden` ở cả hai endpoint | **Đạt** |
| `TC-AUTH-04` | Kiểm tra cô lập phạm vi dữ liệu Giáo viên (RBAC Data Scoping) | Đăng nhập bằng giáo viên `HOÀNG NAM` (`GiaoVienId = A`) | Gọi `GET /api/reports/student/:id/course/:cid` với `:id` là học viên thuộc giáo viên `CÔNG VINH` | Máy chủ kiểm tra quyền phụ trách và từ chối bằng HTTP `403 Forbidden` | Bị từ chối `403 Forbidden`, không rò rỉ dữ liệu học viên ngoài danh sách | **Đạt** |
| `TC-AUTH-05` | Đổi mật khẩu độc lập và kiểm tra đăng nhập lại | Người dùng đang đăng nhập hợp lệ | Mở `ChangePasswordModal`, nhập sai mật khẩu cũ (kiểm tra báo lỗi), sau đó nhập đúng mật khẩu cũ + mật khẩu mới | Lần 1 báo lỗi `400`; Lần 2 cập nhật hash Bcrypt mới, đăng nhập bằng mật khẩu mới thành công | Đổi mật khẩu thành công, mật khẩu cũ không còn hiệu lực | **Đạt** |

---

### Nhóm 2 — Quản trị Người dùng, Giáo viên & Reset mật khẩu (`TC-USR`)

| Mã TC | Tên ca kiểm thử | Điều kiện tiên quyết | Các bước thực hiện | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|---|---|
| `TC-USR-01` | Thêm mới, sửa và tìm kiếm học viên | Đăng nhập `ADMIN`, vào `/admin/hoc-vien` | Tạo học viên mới có đủ CCCD, Mã ĐK; sửa số điện thoại; tìm kiếm theo từ khóa tên và CCCD | Học viên lưu thành công vào `HocVien`, tìm kiếm trả về đúng bản ghi | Thêm/sửa/tìm kiếm tức thì, không lỗi font tiếng Việt | **Đạt** |
| `TC-USR-02` | Xóa mềm (Soft Delete) & tái tạo mã trùng nhờ Filtered Unique Index | Có học viên `HV_TEST` mang số CCCD `079099000999` | Xóa mềm `HV_TEST` (`DaXoa = 1`), sau đó tạo lại học viên mới cùng số CCCD `079099000999` | Hệ thống cho phép tạo mới không vi phạm `UNIQUE KEY` nhờ index `WHERE DaXoa = 0` | Tạo lại thành công, bản ghi cũ vẫn giữ lịch sử kiểm toán | **Đạt** |
| `TC-USR-03` | Tạo mới Giáo viên và liên kết tài khoản đăng nhập | Đăng nhập `ADMIN`, vào `/admin/giao-vien` | Tạo giáo viên `CÔNG VINH`, sau đó gán tài khoản đăng nhập có vai trò `TEACHER` | Bản ghi `GiaoVien` liên kết đúng `TaiKhoanId`; đăng nhập được vào cổng `/gv` | Liên kết đúng `GiaoVienId`, đăng nhập cổng Giáo viên thành công | **Đạt** |
| `TC-USR-04` | Admin cấp lại mật khẩu mặc định cho người dùng | Đăng nhập `ADMIN`, vào `/admin/nguoi-dung` | Nhấn thao tác Reset mật khẩu cho 01 tài khoản học viên quên mật khẩu | Hệ thống hash lại mật khẩu mặc định mới (`123456` hoặc theo cấu hình) và cho phép đăng nhập lại | Học viên đăng nhập lại ngay bằng mật khẩu vừa cấp lại | **Đạt** |

---

### Nhóm 3 — Quản lý Khóa học, 08 Chương & Bài giảng (`TC-CRS`)

| Mã TC | Tên ca kiểm thử | Điều kiện tiên quyết | Các bước thực hiện | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|---|---|
| `TC-CRS-01` | Tạo mới khóa học & kiểm tra cấu trúc 08 Chương chuẩn | Đăng nhập `ADMIN`, vào `/admin/khoa-hoc` | Tạo khóa học mới kèm mã khóa và hạng GPLX, sau đó kiểm tra danh sách chương học | Khóa học hiển thị đúng trong danh sách, khởi tạo đầy đủ 08 chương với định mức thời lượng | Khởi tạo đủ 08 chương chuẩn theo đúng thứ tự 1..8 | **Đạt** |
| `TC-CRS-02` | Thêm bài giảng Video / PDF / Tài liệu và tải tệp lên máy chủ | Đang ở trang chi tiết chương của khóa học | Tải lên tệp video `.mp4` hoặc `.pdf`, điền tên bài giảng, thứ tự hiển thị và lưu | Tệp lưu vào thư mục `uploads/`, đường dẫn ghi nhận trong bảng `BaiGiang`, phát xem trước được | Upload thành công, trình phát hiển thị mượt mà | **Đạt** |
| `TC-CRS-03` | Gán / gỡ học viên thủ công vào khóa học | Đang ở trang chi tiết khóa học | Gán 01 học viên vào khóa học và chọn giáo viên phụ trách, sau đó kiểm tra bên cổng học viên | Tạo bản ghi trong `HocVien_KhoaHoc`, học viên nhìn thấy khóa học ngay tại `/hoc/khoa-hoc` | Đồng bộ tức thì giữa cổng Admin và cổng Học viên | **Đạt** |
| `TC-CRS-04` | Ngăn chặn tạo trùng Mã khóa học đang hoạt động | Đã tồn tại khóa học `C1K02/2026` (`DaXoa = 0`) | Gửi yêu cầu tạo thêm khóa học mới trùng `MaKhoaHoc = C1K02/2026` | Máy chủ từ chối bằng HTTP `409 Conflict` kèm thông báo mã khóa học đã tồn tại | Trả về `409 Conflict`, dữ liệu không bị trùng lặp | **Đạt** |

---

### Nhóm 4 — Tự động hóa ETL: Nạp Báo cáo 1 `.xml` (`TC-XML`)

| Mã TC | Tên ca kiểm thử | Điều kiện tiên quyết | Các bước thực hiện | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|---|---|
| `TC-XML-01` | Nạp tệp XML mẫu 12 học viên có ảnh chân dung JPEG2000 (`.jp2`) | Đăng nhập `ADMIN`, mở `/admin/import-xml` | Tải tệp XML Báo cáo 1 có 12 học viên chứa chuỗi Base64 định dạng JP2 | Phân tích đủ 12 học viên, giải mã thành công 12/12 ảnh JPEG lưu vào `uploads/avatars/`, tạo khóa học & 12 tài khoản tự động | Trích xuất `100%` (242/242 trường dữ liệu chính xác), ảnh chân dung hiển thị rõ nét | **Đạt** |
| `TC-XML-02` | Nạp bộ dữ liệu kiểm chứng 10 học viên (`baocao1_test_10hv.xml`) | Chưa có khóa `C1K02/2026` hoặc nạp chế độ Upsert | Upload `tai_lieu_tham_khao/baocao1_test_10hv.xml` qua giao diện Import XML | Tạo khóa học `C1K02/2026` hạng `C1`, tạo 10 học viên (`079098000101`..`079301000110`), 10 ảnh đại diện và 10 tài khoản đăng nhập | Thành công `10/10` học viên, nhật ký hiển thị rõ số lượng tạo mới | **Đạt** |
| `TC-XML-03` | Kiểm tra tính lũy đẳng (Idempotency) khi nạp lại cùng tệp XML | Đã nạp `baocao1_test_10hv.xml` thành công trước đó | Upload lại chính xác tệp `baocao1_test_10hv.xml` lần thứ 2 | `sp_UpsertHocVienTuXML` chỉ cập nhật thông tin thay đổi, không sinh bản ghi trùng học viên hay trùng tài khoản | Tổng số học viên của khóa vẫn đúng `10`, không phát sinh lỗi khóa duy nhất | **Đạt** |
| `TC-XML-04` | Chặn tệp XML sai cấu trúc hoặc không đúng định dạng | Ở trang `/admin/import-xml` | Tải lên một tệp `.txt` đổi đuôi hoặc tệp `.xml` thiếu thẻ danh sách học viên | Máy chủ từ chối với HTTP `400 Bad Request`, rollback giao dịch, không tạo dữ liệu rác trong CSDL | Báo lỗi rõ nguyên nhân trên UI, số bản ghi CSDL giữ nguyên | **Đạt** |

---

### Nhóm 5 — Tự động hóa ETL: Phân công Giáo viên `.xlsx` (`TC-XLS`)

| Mã TC | Tên ca kiểm thử | Điều kiện tiên quyết | Các bước thực hiện | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|---|---|
| `TC-XLS-01` | Phân công 10 học viên từ tệp `PHAN_GIAO_VIEN_TEST_10HV.xlsx` | Đã nạp khóa `C1K02/2026` và có 02 giáo viên `HOÀNG NAM`, `CÔNG VINH` | Upload `PHAN_GIAO_VIEN_TEST_10HV.xlsx`, xem bảng đối soát Preview rồi bấm Xác nhận áp dụng | Khớp chính xác `10/10` học viên qua Tầng 1 (CCCD): 5 HV về `HOÀNG NAM`, 5 HV về `CÔNG VINH` | `10/10` trạng thái `MATCHED`, cập nhật đúng `GiaoVienId` trong `HocVien_KhoaHoc` | **Đạt** |
| `TC-XLS-02` | Đọc Excel đa sheet có cấu trúc nhiễu, ô gộp (Merged Cells) & nhiều dòng tiêu đề | Tệp Excel mẫu có nhiều sheet lẫn lộn, dòng header nằm ở dòng 5–7 | Upload tệp Excel lên `/admin/phan-cong-gv` | Thuật toán tự động dò đúng dòng tiêu đề (header detection) bằng chuẩn hóa tiếng Việt không dấu | Nhận diện chính xác cột Họ tên, CCCD, Ngày sinh, Giáo viên mà không cần sửa tay tệp Excel | **Đạt** |
| `TC-XLS-03` | Ngăn gán nhầm khi gặp học viên trùng họ tên (`AMBIGUOUS`) | Hai học viên trùng họ tên `Nguyễn Văn A`, tệp Excel thiếu cột CCCD và Ngày sinh | Upload tệp Excel chứa dòng `Nguyễn Văn A` không có CCCD | Tầng 4 đánh dấu dòng này là `AMBIGUOUS`, tuyệt đối không tự động gán bừa (`FP = 0`) | Đánh dấu cảnh báo màu vàng `AMBIGUOUS`, chỉ áp dụng các dòng `MATCHED` an toàn | **Đạt** |
| `TC-XLS-04` | Báo cáo rõ học viên hoặc giáo viên chưa tồn tại (`NOT_FOUND`) | Tệp Excel chứa 01 học viên chưa nhập XML và 01 tên giáo viên gõ sai chính tả | Upload tệp Excel và xem kết quả phân tích Preview | Trả về trạng thái `STUDENT_NOT_FOUND` / `TEACHER_NOT_FOUND` kèm số dòng cụ thể trong Excel | Hiển thị rõ lý do ở cột trạng thái để nhân viên đào tạo bổ sung | **Đạt** |

---

### Nhóm 6 — Học trực tuyến LMS, Heartbeat & Chống gian lận (`TC-LMS`)

| Mã TC | Tên ca kiểm thử | Điều kiện tiên quyết | Các bước thực hiện | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|---|---|
| `TC-LMS-01` | Tích lũy thời gian học hợp lệ qua Heartbeat 15 giây | Đăng nhập `STUDENT`, mở 01 bài giảng video trong `/hoc/bai-giang/:id` | Nhấn phát video liên tục trong 60 giây, mở DevTools Network theo dõi request | Gửi đều đặn 4 gói `POST /api/learning/heartbeat` (mỗi 15s), CSDL cộng dồn chính xác ~60s (sai số $\le 2\text{s}$) | Ghi nhận đúng 4 bản ghi trong `LichSuHocTap`, tiến độ tăng đều đặn | **Đạt** |
| `TC-LMS-02` | Tự động tạm dừng khi chuyển tab hoặc ẩn trình duyệt (`Page Visibility`) | Bài giảng đang phát video và bộ đếm đang chạy | Chuyển sang tab trình duyệt khác trong 30 giây rồi quay lại tab học tập | Video tự động dừng ngay lúc ẩn tab, không gửi thêm Heartbeat và hiển thị thông báo tạm dừng | Dừng tức thì khi ẩn tab, thời gian treo nền 30s không được cộng vào tiến độ | **Đạt** |
| `TC-LMS-03` | Chặn giả mạo gói tin Heartbeat bơm thời lượng lớn (Wall-clock Cap) | Lấy JWT hợp lệ của học viên, dùng Postman/cURL | Gửi `POST /api/learning/heartbeat` với `thoiGianHocThem: 7200` (2 giờ) ngay sau gói tin trước 2 giây | Máy chủ áp dụng `min(delta, elapsed + 3, 45)`, chỉ cộng tối đa $\le 5\text{s}$, chặn hoàn toàn gian lận | Giá trị cộng thực tế bị cắt chuẩn theo Wall-clock Cap, chặn `100%` hành vi bơm thời lượng | **Đạt** |
| `TC-LMS-04` | Tự động đánh dấu hoàn thành Chương khi đạt ngưỡng $\ge 80\%$ | Học viên đã tích lũy `79%` thời lượng của Chương 1 | Học bổ sung thêm để vượt mốc `80%` định mức phút của Chương 1 và tải lại trang chi tiết khóa học | Thanh tiến độ Chương 1 chuyển trạng thái **Đạt** (`HoanThanh = 1`), đồng bộ sang báo cáo của Giáo viên và Admin | Cập nhật trạng thái Đạt chính xác ở cả 03 cổng | **Đạt** |

---

### Nhóm 7 — Báo cáo KPI, CTE & Xuất Excel / Word (`TC-RPT`)

| Mã TC | Tên ca kiểm thử | Điều kiện tiên quyết | Các bước thực hiện | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|---|---|
| `TC-RPT-01` | Đối soát độ chính xác báo cáo tổng quan khóa học (CTE) | Khóa học có nhiều học viên đã học nhiều bài giảng rải rác ở 08 chương | Gọi `GET /api/reports/course/:id` và đối chiếu tổng giây từng chương với truy vấn SQL trực tiếp trên `TienDoHocTap` | Sai lệch bằng `0` giây ở toàn bộ các cặp `(HocVien, Chuong)`, không bị nhân bản bản ghi | Kiểm tra 176 lượt học viên × môn: trùng khớp `100%` | **Đạt** |
| `TC-RPT-02` | Xuất báo cáo khóa học định dạng Excel 14 cột (`.xlsx`) | Đang ở màn hình Báo cáo khóa học (vai trò `ADMIN` và `TEACHER`) | Nhấn nút **Xuất Excel**, mở tệp `.xlsx` tải về bằng Microsoft Excel | Tệp mở bình thường không lỗi định dạng, đủ 14 cột, giữ nguyên dấu tiếng Việt UTF-8 và đúng phạm vi RBAC | Xuất tệp nhanh `< 300ms`, bảng số liệu rõ ràng, chính xác | **Đạt** |
| `TC-RPT-03` | Xuất hồ sơ tiến độ chi tiết học viên định dạng Word (`.docx`) | Đang ở màn hình Báo cáo chi tiết 01 học viên | Nhấn nút **Xuất Word**, mở tệp `.docx` tải về bằng Microsoft Word | Đầy đủ thông tin học viên, bảng tiến độ 08 môn học, tỷ lệ `%`, kết luận Đạt/Chưa đạt và khu vực ký xác nhận | Tệp `.docx` trình bày sạch đẹp, in ấn được ngay | **Đạt** |

---

### Nhóm 8 — Giao diện Responsive Mobile Drawer (`TC-MOB`)

| Mã TC | Tên ca kiểm thử | Điều kiện tiên quyết | Các bước thực hiện | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|---|---|
| `TC-MOB-01` | Kiểm tra tràn ngang (`horizontal overflow`) và Mobile Slide-over Drawer trên `390×844` | Mở ứng dụng trên Chrome DevTools / Headless Chrome kích thước `390×844` | Duyệt lần lượt Login, Admin Dashboard, Báo cáo khóa học, Học viên Khóa học/Chi tiết/Bài giảng, Giáo viên Khóa học và bấm mở/đóng Drawer | Tất cả màn hình có `scrollWidth <= clientWidth` (`0px` tràn ngang); Drawer trượt mượt và tự đóng khi chọn mục | `overflow: false` trên toàn bộ 10 màn hình kiểm chứng Mobile | **Đạt** |
| `TC-MOB-02` | Trải nghiệm phát video bài giảng trên trình duyệt điện thoại | Mở `/hoc/bai-giang/:id` ở kích thước di động `390×844` | Quan sát thứ tự bố cục và nhấn phát video | Khung Video hiển thị đầu tiên (`order-1`), thẻ `<video>` có thuộc tính `playsInline`, danh sách bài giảng xếp gọn bên dưới | Bố cục hợp lý, không bị che khuất nút điều khiển hay thanh tiến độ | **Đạt** |
