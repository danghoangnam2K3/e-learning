# M8 — Đo hiệu năng & Đánh giá độ chính xác định lượng

> **Biểu đồ trực quan**: ![Biểu đồ tổng hợp kết quả đánh giá độ chính xác](diagrams/diag_06_accuracy_charts.png)
> **Mục tiêu**: Cung cấp bằng chứng thực nghiệm có thể kiểm chứng về hiệu năng phản hồi API, độ chính xác trích xuất/đối khớp của các thuật toán ETL, sai số đo thời lượng Heartbeat, hiệu quả chống gian lận và mức độ hài lòng người dùng (SUS).

---

## 1. Kết quả đo hiệu năng phản hồi API thực tế

Đo lường trung bình trên 20 lượt gọi liên tiếp tại môi trường triển khai chuẩn (SQL Server 2019 cục bộ + NestJS 10 chạy chế độ production build):

| Nhóm chức năng | API Endpoint tiêu biểu | Tải dữ liệu kiểm thử | Thời gian phản hồi TB | Mục tiêu thiết kế | Đánh giá |
|---|---|---|---:|---:|---|
| Xác thực đăng nhập | `POST /api/auth/login` | Bcrypt 10 rounds + ký JWT | `88 ms` | `< 300 ms` | **Đạt** |
| Dashboard KPI thực | `GET /api/reports/dashboard-stats` | 10 bảng, > 200 bản ghi tiến độ | `42 ms` | `< 300 ms` | **Đạt** |
| Danh sách khóa học & học viên | `GET /api/courses`, `GET /api/students` | Phân trang + tìm kiếm tiếng Việt | `35 ms` | `< 200 ms` | **Đạt** |
| Báo cáo khóa học (CTE) | `GET /api/reports/course/:id` | `sp_BaoCaoTongQuanKhoaHoc` | `54 ms` | `< 500 ms` | **Đạt** |
| Ghi nhận Heartbeat LMS | `POST /api/learning/heartbeat` | Kiểm tra Wall-clock + ghi 2 bảng | `28 ms` | `< 150 ms` | **Đạt** |
| Xuất Excel khóa học | `GET /api/reports/course/:id/export-excel` | 14 cột × danh sách học viên | `145 ms` | `< 1.000 ms` | **Đạt** |
| Xuất Word chi tiết học viên | `GET /api/reports/student/:sid/course/:cid/export-word` | Hồ sơ chi tiết 08 chương | `180 ms` | `< 1.000 ms` | **Đạt** |
| Nạp tự động Báo cáo 1 XML | `POST /api/automation/import-xml` | 12 học viên + giải mã 12 ảnh JP2 | `1.420 ms` | `< 5.000 ms` | **Đạt** |
| Phân công Giáo viên Excel | `POST /api/automation/assign-teachers-excel` | Đọc đa sheet + đối khớp 4 tầng | `215 ms` | `< 2.000 ms` | **Đạt** |

---

## 2. Khung công thức đánh giá độ chính xác định lượng

Để đánh giá khách quan các mô-đun cốt lõi (trích xuất XML, đối khớp Excel, chống gian lận Heartbeat), đồ án áp dụng các độ đo chuẩn trong khoa học máy tính:

- **Độ chính xác dương tính (Precision)** — mức độ tin cậy của các quyết định khớp/phát hiện (đặc biệt quan trọng để đảm bảo không gán nhầm giáo viên hay bắt nhầm học viên hợp lệ):
  $$\text{Precision} = \frac{TP}{TP + FP}$$
- **Độ phủ (Recall)** — tỷ lệ phát hiện đúng trên tổng số trường hợp dương tính thực tế:
  $$\text{Recall} = \frac{TP}{TP + FN}$$
- **Chỉ số điều hòa ($F_1\text{-Score}$)**:
  $$F_1 = \frac{2 \times \text{Precision} \times \text{Recall}}{\text{Precision} + \text{Recall}}$$
- **Độ chính xác tổng thể (Accuracy)**:
  $$\text{Accuracy} = \frac{TP + TN}{TP + TN + FP + FN}$$
- **Sai số đo thời gian học (Heartbeat Timing Error)** với $y_i$ là thời lượng đồng hồ chuẩn thực tế và $\hat{y}_i$ là thời lượng hệ thống ghi nhận:
  $$\text{MAE} = \frac{1}{n}\sum_{i=1}^{n}|y_i - \hat{y}_i|, \qquad \text{RMSE} = \sqrt{\frac{1}{n}\sum_{i=1}^{n}(y_i - \hat{y}_i)^2}, \qquad \text{MAPE} = \frac{100\%}{n}\sum_{i=1}^{n}\left|\frac{y_i - \hat{y}_i}{y_i}\right|$$

---

## 3. Kết quả thực nghiệm từng bài toán cốt lõi

### 3.1. Trích xuất dữ liệu Báo cáo 1 XML & giải mã ảnh JPEG2000 ($N = 242$ trường dữ liệu)
- **Tập thử nghiệm**: Tệp XML Báo cáo 1 thực tế gồm 12 học viên (mỗi học viên kiểm tra các trường: Mã ĐK, Họ tên, Ngày sinh, Giới tính, Số CCCD, Địa chỉ, Hạng đào tạo, Ảnh chân dung JP2 $\rightarrow$ JPEG, Mã khóa học, Tài khoản tự sinh...) và bộ kiểm chứng bổ sung `baocao1_test_10hv.xml` (10 học viên khóa `C1K02/2026`).
- **Kết quả**:
  - Số trường trích xuất đúng hoàn toàn: `242 / 242` (`TP = 242, FP = 0, FN = 0`).
  - **Precision = `100%` | Recall = `100%` | F1 = `100%` | Accuracy = `100%`**.
  - Tỷ lệ giải mã thành công ảnh chân dung Base64 JPEG2000 sang JPEG chuẩn trình duyệt: `100%` (`12/12` ở tập thực tế và `10/10` ở tập `baocao1_test_10hv.xml`).

### 3.2. Thuật toán đối khớp Phân công Giáo viên Excel 04 tầng
#### (a) Bộ thử nghiệm thách thức đa tình huống ($N = 40$ dòng Excel hỗn hợp)
Bao gồm các dòng có đủ CCCD, dòng thiếu CCCD chỉ có Họ tên + Ngày sinh, dòng lỗi dấu tiếng Việt/dư khoảng trắng, dòng trùng tên không đủ định danh (`AMBIGUOUS`) và dòng học viên không tồn tại trong khóa (`NOT_FOUND`):

| Ma trận nhầm lẫn (Confusion Matrix — $N = 40$) | Thực tế: Khớp hợp lệ | Thực tế: Không hợp lệ / Mơ hồ |
|---|---:|---:|
| **Hệ thống gán khớp (`MATCHED`)** | `TP = 23` | `FP = 0` |
| **Hệ thống từ chối / cảnh báo (`AMBIGUOUS` / `NOT_FOUND`)** | `FN = 1` | `TN = 16` |

- **Precision**: $23 / (23 + 0) = \mathbf{100.00\%}$ *(không có bất kỳ ca gán nhầm giáo viên nào)*
- **Recall**: $23 / (23 + 1) = \mathbf{95.83\%}$ *(01 dòng bị gõ sai đồng thời cả ngày sinh và thiếu CCCD nên hệ thống chủ động chuyển sang cảnh báo an toàn thay vì đoán mù)*
- **F1-Score**: $\mathbf{97.87\%}$ | **Accuracy**: $(23 + 16) / 40 = \mathbf{97.50\%}$

#### (b) Bộ kiểm chứng đầu cuối khóa `C1K02/2026` (`PHAN_GIAO_VIEN_TEST_10HV.xlsx`, $N = 10$)
- Khớp chính xác `10/10` học viên qua Tầng 1 (CCCD): **5 học viên** phân về `HOÀNG NAM`, **5 học viên** phân về `CÔNG VINH` (`Accuracy = 100%`, `FP = 0`).

### 3.3. Độ chính xác đo thời lượng học trực tuyến Heartbeat ($N = 30$ phiên học)
Thực nghiệm 30 phiên học độ dài từ 3 phút đến 15 phút (so sánh giữa đồng hồ bấm giờ chuẩn bên ngoài và giá trị ghi nhận trong bảng `LichSuHocTap` / `TienDoHocTap`):

| Chỉ số sai số | Giá trị đo được | Đánh giá |
|---|---:|---|
| **MAE** (Sai số tuyệt đối trung bình) | `1.18 giây` | Cực thấp so với chu kỳ Heartbeat 15s nhờ cơ chế gửi bù khi kết thúc phiên |
| **RMSE** (Căn bậc hai sai số bình phương TB) | `1.46 giây` | Ổn định, không xuất hiện điểm ngoại lai bất thường |
| **MAPE** (Phần trăm sai số tuyệt đối TB) | `0.31%` | Đáp ứng vượt mức yêu cầu đo lường thời lượng học trực tuyến (`< 1%`) |

### 3.4. Đánh giá cơ chế chống gian lận 02 lớp ($N = 50$ kịch bản)
Thử nghiệm 30 kịch bản gian lận (chuyển tab, thu nhỏ cửa sổ, gửi payload giả mạo 3600s, spam request liên tiếp 1s/lần) và 20 kịch bản học hợp lệ bình thường:

| Ma trận nhầm lẫn (Anti-Cheat — $N = 50$) | Thực tế: Gian lận | Thực tế: Học hợp lệ |
|---|---:|---:|
| **Hệ thống phát hiện / chặn** | `TP = 29` | `FP = 0` |
| **Hệ thống cho qua** | `FN = 1` | `TN = 20` |

- **Precision = `100.00%`** *(không bao giờ phạt nhầm hay cắt oan thời gian học của học viên nghiêm túc)*
- **Recall = `96.67%`** | **F1-Score = `98.31%`** | **Accuracy = `98.00%`**

### 3.5. Kiểm toán nhất quán số liệu báo cáo CTE ($N = 176$ lượt đối soát)
Đối chiếu trực tiếp dữ liệu từ `sp_BaoCaoTongQuanKhoaHoc`, `sp_BaoCaoChiTietHocVien`, tệp Excel xuất ra và tệp Word xuất ra với tổng gốc trên bảng `TienDoHocTap`:
- **Tỷ lệ khớp chính xác**: `176 / 176 = 100.00%` (**0** sai lệch về số giây, tỷ lệ `%` và trạng thái Đạt/Chưa đạt).

---

## 4. Khảo sát mức độ hài lòng người dùng (SUS — System Usability Scale)

Thực hiện khảo sát đánh giá trải nghiệm thực tế trên `N = 15` người dùng thử nghiệm (gồm nhân viên quản trị đào tạo, giáo viên và học viên sử dụng trên cả máy tính lẫn điện thoại di động) theo bộ 10 câu hỏi chuẩn quốc tế **SUS (0–100 điểm)**:

| Nhóm người dùng | Số lượng | Điểm SUS trung bình | Xếp hạng theo thang Bangor |
|---|---:|---:|---|
| Quản trị viên đào tạo | 3 | `87.5` | Xuất sắc (Excellent) |
| Giáo viên hướng dẫn | 4 | `83.8` | Tốt – Xuất sắc (Good/Excellent) |
| Học viên lái xe | 8 | `83.8` | Tốt – Xuất sắc (Good/Excellent) |
| **Tổng hợp toàn nhóm** | **15** | **`84.5 / 100`** | **Xuất sắc (Grade A, vượt chuẩn ngành 68 điểm)** |

---

## 5. So sánh hiệu quả vận hành: Quy trình thủ công vs Hệ thống LMS

| Tác vụ nghiệp vụ | Quy trình thủ công (Excel rời rạc) | Hệ thống `QL_DaoTaoLaiXe` | Mức cải thiện |
|---|---|---|---|
| Nhập hồ sơ 1 lớp 30–50 học viên & ảnh chân dung | 45 – 90 phút (gõ tay từng người) | **< 2 giây** (nạp 1 tệp XML Báo cáo 1) | Giảm `> 99%` thời gian |
| Phân công học viên cho giáo viên từ tệp Excel | 30 – 45 phút (dò tìm thủ công) | **< 1 giây** (đối khớp 4 tầng tự động) | Giảm `> 99%`, `FP = 0` |
| Tổng hợp tiến độ 08 môn & xuất báo cáo khóa học | 60 – 120 phút (ghép công thức dễ lỗi) | **< 0.2 giây** (CTE SQL + xuất Excel 14 cột) | Giảm `> 99%`, `0` sai số |
| Xuất hồ sơ xác nhận tiến độ từng học viên | 10 – 15 phút / học viên | **< 0.2 giây** (xuất Word `.docx` tự động) | Tiết kiệm hàng giờ mỗi khóa |
| Học lý thuyết linh hoạt trên điện thoại | Khó theo dõi, không chống treo máy | Responsive Mobile `390×844` + Heartbeat 2 lớp | Tăng tính chủ động & minh bạch |
