# Bước 4 — Sơ đồ luồng người dùng (User Flow)

> Đặc tả **04 luồng người dùng cốt lõi** bằng Mermaid: (1) Đăng nhập & điều hướng phân hệ, (2) Tự động hóa nạp Báo cáo 1 `.XML`, (3) Đối soát & Phân công giáo viên Excel, (4) Học trực tuyến Heartbeat 15s & chống gian lận — đều có **điểm rẽ nhánh** và **vòng lặp xử lý lỗi**.

---

## UF1 — Đăng nhập hợp nhất & Điều hướng theo vai trò (JWT)

```mermaid
flowchart TD
    S([Bắt đầu: Truy cập /login]) --> A[Nhập Tên đăng nhập và Mật khẩu]
    A --> B[Bấm nút Đăng nhập]
    B --> C{Đủ dữ liệu đầu vào?}
    C -- Sai --> E1[Báo lỗi thiếu thông tin] --> A
    C -- Đúng --> D[Gửi POST /api/v1/auth/login]
    D --> F{Xác thực sp_KiemTraDangNhap + Bcrypt?}
    F -- Sai mật khẩu / Không tồn tại --> E2[HTTP 401: Sai tài khoản hoặc mật khẩu] --> A
    F -- Tài khoản bị khóa --> E3[HTTP 403: Tài khoản đang bị khóa] --> A
    F -- Hợp lệ --> G[Lưu JWT vào sessionStorage]
    G --> H{Kiểm tra maVaiTro trong JWT}
    H -- ADMIN --> I1([Vào Admin Dashboard /])
    H -- TEACHER --> I2([Vào Cổng Giáo viên /gv/khoahoc])
    H -- STUDENT --> I3([Vào Cổng Học viên /hoc/khoahoc])
```

---

## UF2 — Tự động hóa nạp Báo cáo 1 (`.XML`)

```mermaid
flowchart TD
    S([Bắt đầu: Vào Tự động hóa → Báo cáo 1 .XML]) --> A[Chọn hoặc kéo thả tệp .XML]
    A --> B{Đúng định dạng .xml hợp lệ?}
    B -- Sai --> E1[Thông báo: Vui lòng chọn tệp .xml hợp lệ] --> A
    B -- Đúng --> C[DOMParser xem trước mã lớp, hạng GPLX, sĩ số]
    C --> D[Admin bấm Tiếp nhận & Nạp dữ liệu]
    D --> F[Backend bóc tách 11 trường & giải mã ảnh JP2/JPEG]
    F --> G[Thực thi sp_TiepNhanBaoCao1XML trong SQL Transaction]
    G --> H{Transaction thành công?}
    H -- Lỗi --> E2[Rollback an toàn & hiển thị thông báo lỗi] --> A
    H -- Thành công --> I[Hiển thị tóm tắt lớp mới, 32 bài giảng & số HV đã nạp]
    I --> Z([Kết thúc])
```

---

## UF3 — Đối soát 04 tầng & Phân công Giáo viên qua Excel (`.XLSX`)

```mermaid
flowchart TD
    S([Bắt đầu: Vào Tự động hóa → Phân công Excel]) --> A[Chọn lớp học & tải tệp .XLSX]
    A --> B{Tệp có sheet hợp lệ?}
    B -- Không --> E1[Thông báo không tìm thấy bảng phân công hợp lệ] --> A
    B -- Có --> C[Backend đối soát 04 tầng CCCD/Tên+NS/SĐT/Tên & kiểm tra GV]
    C --> D[Hiển thị bảng Preview: MATCHED / AMBIGUOUS / NOT_FOUND]
    D --> F{Toàn bộ GV tồn tại & không trùng?}
    F -- Thiếu / Trùng GV --> E2[Cảnh báo đỏ tên GV thiếu, khóa nút Lưu] --> A
    F -- Hợp lệ --> G[Admin bấm Xác nhận & Lưu phân công]
    G --> H[Cập nhật các dòng MATCHED trong 1 SQL Transaction, bỏ qua AMBIGUOUS]
    H --> I[Ghi Nhật ký hệ thống & thông báo thành công]
    I --> Z([Kết thúc])
```

---

## UF4 — Học trực tuyến, Heartbeat 15 giây & Chống gian lận rời tab

```mermaid
flowchart TD
    S([Bắt đầu: Học viên mở bài giảng]) --> A[Hiển thị Video Player + Đề cương 08 chương]
    A --> B[Học viên nhấn Bắt đầu học / Phát video]
    B --> C{Tab đang hiển thị & Video đang chạy?}
    C -- Rời tab / Thu nhỏ --> D[Tạm dừng bộ đếm cục bộ & hiện cảnh báo Rời tab] --> C
    C -- Đang xem hợp lệ --> E[Tích lũy giây cục bộ; đủ 15s gửi POST /lms/heartbeat]
    E --> F[Server kiểm tra Wall-clock Cap & ghi NhatKyPhienHoc kèm IP]
    F --> G[Gọi sp_CapNhatTienDoHocTap cộng dồn giây bài & Chương]
    G --> H{Đủ bài & >= 80% thời lượng chuẩn Chương?}
    H -- Chưa --> C
    H -- Đạt --> I[Đánh dấu Hoàn thành Chương & kiểm tra Đủ ĐK toàn khóa]
    I --> Z([Tiếp tục bài kế tiếp hoặc Hoàn thành])
```

> Xem thêm lưu đồ kỹ thuật độ phân giải cao tại [`diagrams/diag_04_etl_flowchart.png`](diagrams/diag_04_etl_flowchart.png) và [`diagrams/diag_05_heartbeat_flow.png`](diagrams/diag_05_heartbeat_flow.png).
