# Bước 1 — Định hình ý tưởng & Đánh giá tính khả thi

## 1. Bốn thành tố của ý tưởng

### 1.1. Mô tả ý tưởng
Xây dựng ứng dụng web quản lý đào tạo lý thuyết lái xe và học trực tuyến (**E-Learning LMS**) tích hợp tự động hóa dữ liệu cho trung tâm đào tạo lái xe, thay thế hoàn toàn quy trình nhập tay và tổng hợp bảng tính rời rạc. Hệ thống giải quyết trọn vẹn 04 câu hỏi vận hành hằng ngày của trung tâm:

1. **Mở lớp mới từ Báo cáo 1 `.XML` mất bao lâu?** — Dưới 0,5 giây tự động tạo lớp, gắn khung 08 chương bài giảng, giải mã ảnh JPEG2000 và cấp toàn bộ tài khoản học viên theo CCCD.
2. **Phân công giáo viên qua Excel có bị gán nhầm do trùng tên không?** — Không: thuật toán đối soát 04 tầng ưu tiên CCCD tự cô lập dòng trùng tên thành `AMBIGUOUS` (Precision = 100%, FP = 0).
3. **Học viên có thật sự học đủ giờ lý thuyết hay mở tab chạy ngầm?** — Kiểm soát hai lớp (Client `Page Visibility` + Server `Wall-clock Cap` theo nhịp Heartbeat 15 giây) và cộng dồn tự động ở cấp Chương.
4. **Học viên nào đã đủ điều kiện hoàn thành khóa học?** — Dashboard cập nhật thời gian thực, xuất 1-click bảng Excel 14 cột và Word `.docx` chi tiết 08 môn không sai lệch.

| Vấn đề hiện tại | Hậu quả thực tế |
|---|---|
| Nhập tay hồ sơ học viên từ `baocao1.xml` | Tốn 45–60 phút/lớp 30 HV, dễ sai số CCCD và ngày sinh |
| Phân công giáo viên thủ công trên Excel nhiều sheet | Tỷ lệ sai sót 3%–8% do trùng họ tên, khác định dạng ngày Excel Serial |
| Gửi link video rời rạc, không có bộ đếm chống rời tab | Không xác minh được giờ thực học của học viên |
| Tổng hợp báo cáo 14 cột & chi tiết 08 môn bằng tay | Mất 2–3 giờ cuối khóa, dễ lệch số liệu giữa bảng tổng và hồ sơ cá nhân |

### 1.2. Mục tiêu chung
Số hóa khép kín toàn bộ quy trình **Tiếp nhận XML đầu khóa → Phân công Excel → Học trực tuyến LMS chống gian lận → Báo cáo chuẩn hóa** trên **một nguồn dữ liệu quan hệ duy nhất (`QL_DaoTaoLaiXe`)**, hỗ trợ đầy đủ 03 vai trò trên cả máy tính và điện thoại.

### 1.3. Chỉ số kết quả mong đợi (đo được ở `M8`)

| # | Chỉ số | Mục tiêu định lượng | Cách đo kiểm |
|---|---|---|---|
| **K1** | Chức năng | **22 User Stories / 30 Test Cases** đạt 100% trên cả 03 cổng | Chạy toàn bộ bảng ca kiểm thử `M8-bang-ca-kiem-thu.md` |
| **K2** | Độ chính xác bóc tách XML | Khớp **100%** mọi trường hồ sơ & giải mã 100% ảnh chân dung JP2/JPEG | Đối chiếu chéo 242 trường trên `baocao1.xml` & `baocao1_test_10hv.xml` |
| **K3** | Độ chuẩn xác đối soát Excel | **Precision = 100% (`FP = 0`)**, không gán nhầm khi trùng tên | Ma trận nhầm lẫn trên tập nhiễu `N = 40` + tập chuẩn `10 HV` |
| **K4** | Độ chính xác đồng hồ LMS | Sai số thời lượng **MAPE < 1%**, chặn > 95% kịch bản gian lận | Đo 30 phiên thực tế (`60s–1200s`) + 50 kịch bản rời tab/giả mạo |
| **K5** | Độ chính xác báo cáo | Sai lệch **0%** giữa SQL Server, Excel 14 cột và Word `.docx` | Đối chiếu 176 ô dữ liệu môn học với tính tay độc lập |
| **K6** | Hiệu năng & Đa nền tảng | API trung bình **< 150 ms**; hiển thị Mobile `390×844` đạt **0px overflow** | Đo độ trễ thực tế + kiểm chứng Headless Chrome Mobile |
| **K7** | Bảo mật RBAC | **0** endpoint vượt quyền thành công khi gọi trực tiếp API | Gọi API trực tiếp bằng token sai vai trò / sai phạm vi → 100% trả `403` |

---

## 2. Đánh giá tính khả thi (3 góc độ)

### 2.1. Khả thi kỹ thuật — ✅ Cao
- Toàn bộ bài toán thuộc nhóm **CRUD + ETL đa định dạng + Giao dịch ACID + Telemetry thời gian thực** — phù hợp hoàn toàn với bộ công nghệ NestJS 10 + TypeScript + MS SQL Server 2019 + React 19.
- Các bài toán khó nhất (giải mã ảnh JPEG2000 từ XML, xử lý Excel Serial Date, CTE Pre-aggregation tránh lặp dòng, Wall-clock Cap chống tua nhanh) đều có thư viện ổn định và đã được kiểm chứng thực nghiệm thành công.

### 2.2. Khả thi thời gian — ✅ Đáp ứng trong khung 15 tuần
- Quy hoạch chia nhỏ theo 09 giai đoạn rõ ràng (`M0`–`M9`), mỗi giai đoạn có đầu ra kiểm thử được độc lập (xem `PLAN.md`).

### 2.3. Khả thi vận hành — ✅ Cao
- Tương thích trực tiếp với các tệp dữ liệu hiện có của trung tâm (`baocao1.xml`, `PHAN_GIAO_VIEN.xlsx`), chạy ngay trên trình duyệt web máy tính và điện thoại (iOS Safari / Android Chrome) không cần cài đặt phần mềm phức tạp.
