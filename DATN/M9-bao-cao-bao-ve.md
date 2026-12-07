# M9 — Ánh xạ cuốn Báo cáo tốt nghiệp, Kịch bản bảo vệ 15 phút & 15 Câu hỏi phản biện

> Tài liệu tổng hợp cho giai đoạn hoàn thiện hồ sơ nộp và bảo vệ trước Hội đồng Đồ án tốt nghiệp CNTT.
> **Cuốn báo cáo chính thức đã xuất bản**: [`../Bao_Cao_Tot_Nghiep_LMS_DaoTaoLaiXe_LHU.docx`](../Bao_Cao_Tot_Nghiep_LMS_DaoTaoLaiXe_LHU.docx) (**80 trang**, **19.081 từ**, **28 hình**, **18 bảng**, **30 thuật ngữ viết tắt**, **`0` lỗi tham chiếu chéo**).

---

## 1. Ánh xạ cấu trúc cuốn Báo cáo tốt nghiệp (Chuẩn M02)

| Phần / Chương trong cuốn `.docx` | Nội dung cốt lõi đã trình bày | Tài liệu kỹ thuật đối ứng trong `DATN/` |
|---|---|---|
| **Phần mở đầu** | Bìa chính/phụ, Nhận xét GVHD/GVPB, Lời cảm ơn, Danh mục hình (28), Danh mục bảng (18), Danh mục từ viết tắt (30), Mục lục tự động | `OVERVIEW.md`, `README.md` |
| **Chương 1. Tổng quan đề tài & Khảo sát hệ thống** | Đặt vấn đề, **khảo sát bằng 04 phương thức** (phỏng vấn sâu, khảo sát bảng hỏi, quan sát thực địa, phân tích chứng từ XML/Excel) kèm bảng kết quả định lượng, mục tiêu và phạm vi đề tài | `OVERVIEW.md`, `B1-y-tuong-kha-thi.md`, `M0-phan-tich-thiet-ke.md` |
| **Chương 2. Cơ sở lý thuyết & Công nghệ sử dụng** | Kiến trúc 3 tầng, NestJS 10, TypeORM, SQL Server 2019 (3NF, Stored Procedures, Filtered Unique Index), React 19 + Tailwind CSS 4, JWT/Bcrypt, chuẩn XML/JPEG2000/Excel/Word | `TECH_STACK.md`, `DATABASE.md`, `M1-nen-tang-du-an.md` |
| **Chương 3. Phân tích & Thiết kế hệ thống** | Yêu cầu chức năng & phi chức năng, sơ đồ Use Case tổng quát & chi tiết theo vai trò, đặc tả tác nhân, mô hình dữ liệu ERD & 3NF (10 bảng), 16 Stored Procedures, kiến trúc triển khai & thiết kế RESTful API (50 endpoints) | `B2`–`B5`, `SRS.md`, `M0-tu-dien-du-lieu.md`, `DATABASE.md` |
| **Chương 4. Xây dựng hệ thống & Đánh giá kết quả** | Hiện thực hóa từng phân hệ (`Auth/RBAC`, `Users/Courses`, `ETL XML + JP2`, `ETL Excel 4 tầng`, `LMS Heartbeat + Mobile Responsive`, `Reports CTE + Export`), bảng 30 ca kiểm thử, đánh giá độ chính xác định lượng (Confusion Matrix, F1, MAE/MAPE, SUS `84.5/100`) | `M2`–`M6`, `M8-bang-ca-kiem-thu.md`, `M8-do-hieu-nang.md` |
| **Chương 5. Kết luận** | Tổng kết toàn diện các kết quả đạt được về mặt kỹ thuật, nghiệp vụ và giá trị thực tiễn của đề tài | `PLAN.md`, `TASKS.md`, `M9-bao-cao-bao-ve.md` |
| **Tài liệu tham khảo & Phụ lục (A, B, C)** | Danh mục tài liệu chuẩn IEEE/APA; Phụ lục A (Mã nguồn/SQL tiêu biểu), Phụ lục B (Ảnh chụp màn hình Desktop & Mobile), **Phụ lục C** (Nội dung mở rộng tích hợp từ tài liệu bổ sung) | `sql/`, `anh-giao-dien/`, `diagrams/` |

---

## 2. Kịch bản thuyết trình bảo vệ 15 phút (12–14 Slide chuẩn)

| Phút | Phân đoạn | Trọng tâm trình bày trước Hội đồng | Minh chứng trình chiếu |
|---:|---|---|---|
| `00:00 – 01:30` | **1. Mở đầu & Bài toán thực tế** | Nêu thẳng 03 nút thắt tại trung tâm đào tạo lái xe: nhập hồ sơ XML/ảnh chân dung thủ công, phân công giáo viên từ Excel nhiều sheet dễ gán nhầm, khó giám sát thời lượng học lý thuyết 08 môn | Kết quả khảo sát 04 phương thức (Chương 1) |
| `01:30 – 03:30` | **2. Kiến trúc tổng thể & CSDL** | Giới thiệu kiến trúc 3 tầng (`React 19` – `NestJS 10` – `SQL Server 2019`), 10 bảng chuẩn 3NF, 16 Stored Procedures, 05 Filtered Unique Indexes (`WHERE DaXoa = 0`) | `diagrams/diag_01_architecture.png`, `diagrams/diag_03_erd.png` |
| `03:30 – 06:00` | **3. Điểm nhấn kỹ thuật 1 — Tự động hóa ETL** | Pipeline nạp Báo cáo 1 `.xml` giải mã Base64 **JPEG2000 $\rightarrow$ JPEG** & thuật toán đối khớp phân công **Excel 04 tầng** có trạng thái `AMBIGUOUS` giữ `FP = 0` | `diagrams/diag_04_etl_flowchart.png`, màn hình Import XML & Excel |
| `06:00 – 08:30` | **4. Điểm nhấn kỹ thuật 2 — LMS Heartbeat & Mobile** | Cơ chế tích lũy cấp Chương ($\ge 80\%$), **Heartbeat 15s** + **Page Visibility** + **Server Wall-clock Cap** `min(delta, elapsed+3, 45)` + giao diện Mobile Drawer `390×844` | `diagrams/diag_05_heartbeat_flow.png`, `diagrams/diag_10_mobile_composite.png` |
| `08:30 – 11:30` | **5. Demo trực tiếp trên hệ thống chạy thật** | (1) Upload `baocao1_test_10hv.xml` tạo khóa `C1K02/2026` 10 HV; (2) Upload `PHAN_GIAO_VIEN_TEST_10HV.xlsx` phân 5–5; (3) Đăng nhập Học viên mở bài giảng xem Heartbeat & chuyển tab tạm dừng; (4) Xuất báo cáo Excel 14 cột & Word `.docx` | Trình duyệt chạy thật `localhost:5173` + Swagger `localhost:3000/api/docs` |
| `11:30 – 13:30` | **6. Kết quả kiểm thử & Đánh giá định lượng** | Trình bày ngắn gọn con số nổi bật: `30/30` Test Cases đạt, XML `100%`, Excel `F1 = 97.87%` (`FP = 0`), Heartbeat `MAPE = 0.31%`, Anti-cheat `F1 = 98.31%`, CTE `100%`, SUS `84.5/100` | `diagrams/diag_06_accuracy_charts.png` |
| `13:30 – 15:00` | **7. Kết luận & Mời Hội đồng đặt câu hỏi** | Tóm tắt giá trị triển khai thực tế của sản phẩm, cảm ơn GVHD và Hội đồng | Slide kết thúc |

---

## 3. Checklist hồ sơ bàn giao & Chuẩn bị trước buổi bảo vệ

- [x] Cuốn báo cáo hoàn chỉnh: `Bao_Cao_Tot_Nghiep_LMS_DaoTaoLaiXe_LHU.docx` (đã cập nhật Mục lục/Danh mục tự động bằng Word COM, `0` lỗi tham chiếu).
- [x] Bộ tài liệu kỹ thuật dự án đầy đủ trong `DATN/` (24 tài liệu Markdown + 28 ảnh màn hình + 10 sơ đồ + 09 tệp SQL).
- [x] Mã nguồn Backend (`backend/`) & Frontend (`frontend/`) biên dịch sạch `0` lỗi TypeScript (`tsc -b && vite build`).
- [x] Bộ tệp dữ liệu demo trực tiếp đã kiểm chứng khớp `10/10`:
  - `tai_lieu_tham_khao/baocao1_test_10hv.xml`
  - `tai_lieu_tham_khao/PHAN_GIAO_VIEN_TEST_10HV.xlsx`
- [ ] Kiểm tra dịch vụ SQL Server (`MSSQLSERVER`), Backend (`:3000`) và Frontend (`:5173`) khởi chạy ổn định trước giờ bảo vệ 30 phút.
- [ ] Chuẩn bị sẵn 03 tài khoản đăng nhập mẫu (`ADMIN`, `TEACHER`, `STUDENT`) trong ghi chú nhanh để chuyển vai trò mượt khi demo.

---

## 4. Bộ 15 câu hỏi phản biện Hội đồng & Gợi ý trả lời chuẩn xác

### Nhóm A — Kiến trúc & Cơ sở dữ liệu

**Câu 1: Tại sao nhóm chọn SQL Server 2019 thay vì MySQL hay MongoDB cho dự án này?**
> **Trả lời**: Nghiệp vụ đào tạo lái xe có tính quan hệ chặt chẽ giữa Khóa học – 08 Chương – Bài giảng – Học viên – Giáo viên – Tiến độ và yêu cầu toàn vẹn giao dịch ACID cao (đặc biệt khi nhập đồng loạt hồ sơ XML và cộng dồn thời lượng học). SQL Server 2019 hỗ trợ rất mạnh **Stored Procedures (T-SQL)**, **CTE**, **Filtered Unique Index (`WHERE DaXoa = 0`)** cho xóa mềm và tương thích tự nhiên với hạ tầng công nghệ sẵn có của các trung tâm đào tạo tại Việt Nam.

**Câu 2: Tại sao hệ thống dùng kết hợp TypeORM và 16 Stored Procedures thay vì dùng thuần ORM?**
> **Trả lời**: TypeORM dùng cho các thao tác CRUD tiêu chuẩn giúp tăng tốc phát triển và kiểm tra kiểu TypeScript chặt chẽ. Ngược lại, 16 Stored Procedures đảm nhận các tác vụ có tải dữ liệu lớn hoặc cần bảo đảm tính nguyên tử cao như `sp_UpsertHocVienTuXML`, `sp_CapNhatTienDoHocTap`, `sp_BaoCaoTongQuanKhoaHoc`. Cách kết hợp này giúp giảm số vòng gọi mạng (round-trip) giữa ứng dụng và CSDL, đồng thời dễ tối ưu kế hoạch thực thi (execution plan).

**Câu 3: Giải thích vai trò của Filtered Unique Index (`WHERE DaXoa = 0`) khi áp dụng Xóa mềm?**
> **Trả lời**: Khi dùng xóa mềm (`DaXoa = 1`), nếu đặt ràng buộc `UNIQUE` thông thường lên `SoCCCD` hay `MaKhoaHoc` thì quản trị viên sẽ không thể tạo lại học viên hoặc mã khóa học trùng sau khi đã xóa nhầm. Với Filtered Unique Index (`CREATE UNIQUE INDEX ... WHERE DaXoa = 0`), SQL Server chỉ ép tính duy nhất trên các bản ghi đang hoạt động, vừa chống trùng dữ liệu sống, vừa giữ nguyên lịch sử kiểm toán của các bản ghi đã xóa.

**Câu 4: Tại sao lại xảy ra lỗi nhân bản (Cartesian Join Fan-out) trong báo cáo và CTE giải quyết thế nào?**
> **Trả lời**: Khi một học viên có nhiều bản ghi tiến độ trên nhiều bài giảng thuộc 08 chương, nếu `JOIN` trực tiếp nhiều bảng một-nhiều cùng lúc rồi dùng `SUM()` trên một truy vấn phẳng thì số giây sẽ bị nhân theo số dòng bảng kế bên. Giải pháp **CTE Pre-aggregation** gom nhóm `SUM(ThoiGianDaHoc)` theo từng cặp `(HocVienId, ChuongId)` trong một bảng tạm logic độc lập trước, sau đó mới nối sang thông tin học viên và khóa học, đảm bảo mỗi cặp chỉ xuất hiện đúng 1 lần (`100%` không sai lệch trên 176 lượt kiểm toán).

---

### Nhóm B — Tự động hóa ETL (XML & Excel)

**Câu 5: Khó khăn lớn nhất khi nhập tệp Báo cáo 1 `.xml` là gì và hệ thống xử lý ra sao?**
> **Trả lời**: Hai khó khăn lớn nhất là (1) tệp XML chứa ảnh chân dung học viên mã hóa Base64 theo định dạng **JPEG2000 (`.jp2`)** mà trình duyệt web thông thường không hiển thị trực tiếp được, và (2) nguy cơ tạo trùng dữ liệu khi người dùng nạp lại tệp XML đã sửa. Hệ thống tích hợp bộ giải mã `jpeg2000` kết hợp `sharp` chuyển đổi tự động sang chuẩn `.jpg` nhẹ và tương thích 100% trình duyệt, đồng thời dùng `sp_UpsertHocVienTuXML` đảm bảo tính lũy đẳng (idempotent) khi nạp lại.

**Câu 6: Nếu tệp XML bị lỗi giữa chừng ở học viên thứ 8 trên tổng số 10 người thì dữ liệu trong CSDL xử lý thế nào?**
> **Trả lời**: Pipeline nạp XML kiểm tra tính hợp lệ cấu trúc đầu vào ngay bước phân tích trước khi ghi CSDL, đồng thời từng bản ghi được xử lý theo cơ chế Upsert an toàn kết hợp nhật ký kết quả chi tiết từng dòng (thành công / cập nhật / lỗi ở bản ghi nào). Với tệp sai cấu trúc gốc, toàn bộ tiến trình dừng và trả về mã `400`, không sinh dữ liệu rác.

**Câu 7: Thuật toán đối khớp Excel 04 tầng hoạt động ra sao và vì sao cần trạng thái `AMBIGUOUS`?**
> **Trả lời**: Khi đọc danh sách phân công từ Excel (thường có ô gộp, dòng tiêu đề lệch, gõ lệch dấu tiếng Việt), hệ thống tự động dò dòng tiêu đề rồi đối khớp lần lượt theo độ tin cậy giảm dần: (1) CCCD, (2) Mã đăng ký, (3) Họ tên chuẩn hóa + Ngày sinh, (4) Chỉ Họ tên nếu tên đó là **duy nhất** trong khóa. Nếu ở tầng 4 có từ 2 học viên trùng họ tên mà thiếu CCCD/Ngày sinh, hệ thống đánh dấu `AMBIGUOUS` và **không tự động gán** — nhờ vậy trên tập thử nghiệm thách thức `N = 40`, tỷ lệ gán nhầm `FP = 0` (`Precision = 100%`).

**Câu 8: Hệ thống đọc được tệp Excel khi nhân viên đảo thứ tự cột hoặc chèn thêm dòng tiêu đề phía trên không?**
> **Trả lời**: Có. Bộ đọc sử dụng cơ chế **Header Detection động** quét các dòng đầu tiên của từng sheet, chuẩn hóa chuỗi tiếng Việt về dạng không dấu chữ thường để nhận diện đúng vị trí cột `Họ tên`, `CCCD`, `Ngày sinh`, `Giáo viên` bất kể thứ tự cột hay có tiêu đề công ty phía trên.

---

### Nhóm C — Học trực tuyến LMS, Bảo mật & Hiệu năng

**Câu 9: Nếu học viên mở DevTools và tự gửi request `POST /api/learning/heartbeat` với `thoiGianHocThem = 3600` giây thì hệ thống có bị qua mặt không?**
> **Trả lời**: Không thể qua mặt. Máy chủ tuyệt đối không tin con số do trình duyệt gửi lên mà tính khoảng thời gian vật lý thực tế `elapsed` giữa hai lần ping dựa trên đồng hồ máy chủ, sau đó áp dụng công thức trần kép `effectiveDelta = max(0, min(delta, elapsed + 3, 45))`. Nếu gửi 3600s sau khi vừa ping 15s, máy chủ chỉ ghi nhận tối đa 18s (hoặc trần 45s nếu mạng gián đoạn ngắn).

**Câu 10: Học viên bật video rồi chuyển sang tab Facebook/YouTube hoặc thu nhỏ trình duyệt thì sao?**
> **Trả lời**: Giao diện học tập đăng ký sự kiện `document.visibilitychange` (Page Visibility API) và `window.blur`. Ngay khi tab mất hiển thị (`document.hidden === true`), trình phát video tự động tạm dừng, bộ đếm dừng chạy và không gửi Heartbeat cho tới khi học viên quay lại màn hình học.

**Câu 11: Vì sao chọn chu kỳ Heartbeat là 15 giây thay vì 1 giây hay 5 phút?**
> **Trả lời**: Nếu gửi mỗi 1 giây sẽ tạo tải rất lớn lên API và SQL Server khi có nhiều học viên học đồng thời. Ngược lại, nếu 5 phút mới gửi 1 lần thì học viên rất dễ bị mất tới gần 5 phút thời gian học khi rớt mạng hoặc đóng trình duyệt đột ngột. Chu kỳ **15 giây** (kết hợp gửi bù khi rời trang) đạt điểm cân bằng tối ưu: độ trễ API trung bình chỉ `28 ms` và sai số đo lường thực nghiệm chỉ `MAE = 1.18s` (`MAPE = 0.31%`).

**Câu 12: Làm thế nào đảm bảo Giáo viên A không thể xem trộm hoặc xuất báo cáo Word của học viên thuộc Giáo viên B bằng cách đoán `hocVienId` trên URL API?**
> **Trả lời**: Hệ thống áp dụng **RBAC Data Scoping** ngay tại tầng Service và Stored Procedure chứ không chỉ ẩn nút trên giao diện. Khi token JWT có vai trò `TEACHER`, máy chủ tự trích xuất `giaoVienId` từ JWT (đã ký bằng secret key) và ép điều kiện `WHERE HocVien_KhoaHoc.GiaoVienId = @GiaoVienId`. Nếu `hocVienId` yêu cầu không thuộc danh sách phụ trách, máy chủ trả về ngay `403 Forbidden` (đã kiểm chứng ở `TC-AUTH-04`).

**Câu 13: Mật khẩu người dùng lưu trong CSDL có an toàn nếu CSDL bị lộ không?**
> **Trả lời**: Toàn bộ mật khẩu được băm một chiều bằng thuật toán **Bcrypt** (`bcryptjs`, 10 salt rounds — mỗi tài khoản có chuỗi salt ngẫu nhiên riêng), tuyệt đối không lưu mật khẩu dạng văn bản thuần (plaintext) và không bao giờ trả trường `MatKhauHash` trong bất kỳ API response nào.

**Câu 14: Hệ thống xử lý việc học trên điện thoại di động như thế nào để vừa gọn gàng vừa không bị ngắt Heartbeat?**
> **Trả lời**: Giao diện dùng thiết kế Mobile-First với **Mobile Slide-over Drawer** (ẩn thanh điều hướng thành menu trượt), sắp xếp khung Video ưu tiên trên cùng (`order-1`), thêm thuộc tính `playsInline` trên thẻ `<video>` để trình duyệt di động (đặc biệt Safari iOS) không tự bật trình phát toàn màn hình tách rời DOM làm mất sự kiện theo dõi Heartbeat, và đã kiểm chứng `0px` tràn ngang trên kích thước `390×844`.

**Câu 15: Con số đánh giá thực nghiệm nổi bật nhất chứng minh hệ thống đạt yêu cầu thực tế là gì?**
> **Trả lời**: Toàn bộ `30/30` ca kiểm thử đạt `100%`; trích xuất XML đạt `100%` (`N = 242`); đối khớp phân công Excel đạt `F1 = 97.87%` với `0` ca gán nhầm (`FP = 0`); sai số đo thời lượng học chỉ `0.31%` (`MAE = 1.18s`); chống gian lận đạt `F1 = 98.31%` (`Precision = 100%`); số liệu báo cáo CTE khớp `100%` (`176/176` lượt kiểm toán); và khảo sát mức độ hài lòng người dùng SUS đạt **`84.5 / 100`** (mức Xuất sắc).
