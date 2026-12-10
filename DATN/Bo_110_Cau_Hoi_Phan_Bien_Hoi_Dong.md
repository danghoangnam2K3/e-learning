# BỘ 122 CÂU HỎI PHẢN BIỆN HỘI ĐỒNG BẢO VỆ ĐỒ ÁN TỐT NGHIỆP (KÈM GỢI Ý TRẢ LỜI GHI ĐIỂM)

> **Đề tài:** Xây dựng Hệ thống Quản lý Đào tạo Lái xe và Học trực tuyến tự động hóa (E-Learning LMS) — `QL_DaoTaoLaiXe`
> **Mục đích:** Bộ ngân hàng **122 câu hỏi thực chiến** (11 nhóm chuyên đề, bao gồm công nghệ cốt lõi & triển khai trực tuyến trên `db.lhutech.click` và `server.lhutech.click`), phân loại rõ 03 mức độ:
> - `[Cơ bản]` — Câu hỏi kiểm tra nắm vững bài toán, quy trình và sản phẩm tự làm.
> - `[Chuyên sâu]` — Câu hỏi kiểm tra năng lực kỹ thuật (CSDL, thuật toán, bảo mật, kiến trúc, hiệu năng).
> - `[Bẫy phản biện]` — Câu hỏi xoáy vào điểm nhạy cảm, trường hợp biên hoặc ép sinh viên chứng minh tính trung thực khoa học.

---

## Mẹo trả lời ghi điểm tối đa trước Hội đồng

1. **Nguyên tắc 30 giây – 3 ý:** Luôn trả lời theo cấu trúc *(1) Chốt đáp án trực tiếp → (2) Dẫn chứng kỹ thuật/số liệu thực tế trong đồ án → (3) Mở lại màn hình/CSDL chứng minh nếu Hội đồng cần*.
2. **Nhớ thuộc 06 con số vàng của đồ án:**
   - CSDL: **10 bảng 3NF**, **16 Stored Procedures**, **05 Filtered Unique Indexes**, **11 Covering Indexes**, Pool max **15**.
   - Backend: **07 Modules**, **50 RESTful APIs**, **13 DTOs**, **208 Swagger decorators**.
   - ETL XML: **100%** (132/132 & 242/242 trường), giải mã ảnh JP2 **100%**, thời gian **420 ms/khóa**.
   - ETL Excel 4 bậc: **Precision = 100% (`FP = 0`)**, **Recall = 95,83%**, **F1 = 97,87%**, **Accuracy = 97,50%** (`N = 40`).
   - LMS Heartbeat 15s: **MAE = 1,18s**, **RMSE = 1,46s**, **MAPE = 0,31%** (`N = 30`); Chống gian lận **Precision = 100%**, **F1 = 98,31%** (`N = 50`).
   - Báo cáo & Khả dụng: **0% sai số** CTE (`176/176` đối soát), API P95 = **42 ms**, **SUS = 84,5/100** (`N = 15`).

---

## NHÓM 1: ĐẶT VẤN ĐỀ, KHẢO SÁT THỰC TẾ & TÍNH CẤP THIẾT (CÂU 01 – 11)

**Câu 01. `[Cơ bản]` Vì sao em chọn đề tài Quản lý Đào tạo Lái xe & E-Learning LMS mà không làm một website bán hàng hay LMS thông thường?**
> **Gợi ý trả lời:** Qua khảo sát thực tế quy trình đào tạo lý thuyết tại trung tâm lái xe, em thấy có 04 bài toán đặc thù mà web/LMS thông thường không giải quyết được: nạp tệp Báo cáo 1 `.xml` nhúng ảnh JPEG2000, phân công giáo viên từ Excel nhiều sheet dễ gán nhầm người trùng tên, tính thời lượng cấp Chương 08 môn có chống gian lận rời tab/giả mạo, và xuất báo cáo Excel 14 cột + Word cuối khóa. Bài toán vừa có chiều sâu kỹ thuật vừa có giá trị ứng dụng trực tiếp.

**Câu 02. `[Cơ bản]` Trong Chương 1, em đã khảo sát hiện trạng bằng những phương thức nào và kết quả nổi bật là gì?**
> **Gợi ý trả lời:** Em dùng kết hợp **04 phương thức**: (1) Phỏng vấn trực tiếp cán bộ đào tạo và giáo viên; (2) Quan sát tác nghiệp thực tế; (3) Phân tích định lượng 04 bộ chứng từ gốc (`baocao1.xml`, `PHAN_GIAO_VIEN.xlsx`, báo cáo khóa học `.xlsx`, báo cáo học viên `.docx`); và (4) Khảo sát bảng hỏi trên 20 học viên. Kết quả chỉ ra khâu nhập XML tốn 45–60 phút/khóa, phân công Excel dễ lỗi 3–8%, và tổng hợp báo cáo cuối khóa mất 2–3 giờ thủ công.

**Câu 03. `[Chuyên sâu]` Tại sao không dùng sẵn Moodle, Google Classroom hay Canvas mà phải tự xây dựng từ đầu?**
> **Gợi ý trả lời:** Moodle/Classroom là LMS đa năng nhưng thiếu 04 năng lực cốt lõi của nghiệp vụ này: (1) Không có bộ ETL bóc tách XML Báo cáo 1 & giải mã JPEG2000; (2) Không có thuật toán đối khớp phân công giáo viên đa sheet chống trùng tên `AMBIGUOUS`; (3) Không hỗ trợ mô hình cộng dồn thời lượng cấp Chương 08 môn gắn với Wall-clock Cap chống tua nhanh; và (4) Không xuất sẵn biểu mẫu Excel 14 cột và Word chi tiết đúng cấu trúc trung tâm cần.

**Câu 04. `[Cơ bản]` Điểm mới (đóng góp chính) lớn nhất của đồ án em so với các đồ án LMS sinh viên thường làm là gì?**
> **Gợi ý trả lời:** Đồ án có **03 điểm mới kỹ thuật cốt lõi** đã kiểm chứng bằng số liệu thực: (1) Pipeline ETL XML giải mã ảnh nén JPEG2000 sang ảnh tĩnh tối ưu + Upsert lũy đẳng; (2) Thuật toán đối khớp Excel 04 bậc ưu tiên theo triết lý Precision-first có cờ `AMBIGUOUS` (`FP = 0`); và (3) Cơ chế tính giờ cấp Chương kết hợp Heartbeat 15s chống gian lận 02 lớp (Client Visibility + Server Wall-clock Cap, sai số chỉ `0,31%`).

**Câu 05. `[Cơ bản]` Phạm vi hệ thống của em hỗ trợ những hạng đào tạo và đối tượng người dùng nào?**
> **Gợi ý trả lời:** Hệ thống tập trung vào mảng quản lý đào tạo và học trực tuyến lý thuyết 08 môn cho các hạng `B1`, `B2`, `C1`, phục vụ khép kín **03 nhóm người dùng** trên 03 cổng độc lập: Quản trị viên (`ADMIN`), Giáo viên (`TEACHER`) và Học viên (`STUDENT`), tương thích cả máy tính lẫn trình duyệt điện thoại (`390×844`).

**Câu 06. `[Bẫy phản biện]` Số liệu khảo sát "45–60 phút/khóa" hay "2–3 giờ lập báo cáo" là em tự ước lượng hay đo đạc thật?**
> **Gợi ý trả lời:** Số liệu dựa trên việc trực tiếp quan sát và đối chiếu số lượng trường phải nhập tay trên 01 tệp mẫu 30 học viên (11 trường/học viên = 330 trường dữ liệu + tách ảnh + tạo tài khoản, trung bình ~1,5–2 phút/học viên nên 30 học viên tốn 45–60 phút) kết hợp phỏng vấn nhân viên đào tạo về thời gian tổng hợp bảng Excel 14 cột cuối khóa.

**Câu 07. `[Cơ bản]` Nếu một trung tâm nhỏ chỉ có 1–2 lớp mỗi tháng thì họ có thật sự cần hệ thống này không?**
> **Gợi ý trả lời:** Rất cần, vì ngay cả quy mô 1–2 lớp (30–60 học viên/tháng) vẫn phải chạy đủ 04 bước: nạp hồ sơ XML, phân công giáo viên, theo dõi học lý thuyết 08 môn của từng học viên trên điện thoại và xuất hồ sơ tổng kết. Hơn nữa hệ thống đóng gói gọn nhẹ (SQL Server Express + Node.js), chi phí vận hành rất thấp.

**Câu 08. `[Chuyên sâu]` Đồ án của em giải quyết phần lý thuyết; vậy phần thực hành lái xe (DAT, sa hình) nằm ở đâu trong phạm vi?**
> **Gợi ý trả lời:** Em xác định rõ phạm vi ngay từ Chương 1 là quản lý khóa học, hồ sơ học viên – giáo viên và học trực tuyến lý thuyết 08 môn trên nền tảng web. Dữ liệu thực hành xe gắn thiết bị chuyên dụng nằm ngoài phạm vi phần mềm web này để đảm bảo độ sâu và tính hoàn thiện của các phân hệ lõi.

**Câu 09. `[Cơ bản]` Người dùng lớn tuổi học lái xe thường ngại công nghệ; hệ thống của em hỗ trợ họ thế nào?**
> **Gợi ý trả lời:** Em thiết kế cổng Học viên (`/hoc`) cực kỳ tối giản: đăng nhập trực tiếp bằng **số CCCD** quen thuộc, không cần nhớ username phức tạp; giao diện Responsive ưu tiên khung Video nằm trên cùng trên điện thoại, nút **"Bắt đầu học & Tính giờ"** to rõ, tự động lưu vị trí đang học và hiển thị thanh phần trăm hoàn thành trực quan theo từng chương.

**Câu 10. `[Cơ bản]` Em có tham khảo hệ thống thực tế nào khi thiết kế giao diện và biểu mẫu không?**
> **Gợi ý trả lời:** Em tham khảo trực tiếp bộ 04 biểu mẫu đầu vào/đầu ra thực tế tại trung tâm (`baocao1.xml`, bảng phân công Excel, mẫu bảng tổng hợp khóa học 14 cột và mẫu hồ sơ chi tiết học viên Word) để bảo đảm hệ thống không làm xáo trộn thói quen lưu trữ hồ sơ sẵn có của nhân viên đào tạo.

**Câu 11. `[Bẫy phản biện]` Nếu giáo viên không thích dùng web mà vẫn muốn quản lý bằng file Excel quen thuộc thì hệ thống thuyết phục họ thế nào?**
> **Gợi ý trả lời:** Hệ thống không bắt giáo viên bỏ Excel mà **tích hợp trực tiếp với Excel**: quản trị vẫn nạp file Excel phân công giáo viên như cũ, và trên cổng Giáo viên chỉ cần 1 cú click là tải ngay file Excel 14 cột hoặc Word chi tiết của riêng các học viên mình phụ trách mà không cần cộng công thức thủ công.

---

## NHÓM 2: PHÂN TÍCH NGHIỆP VỤ, USE CASE & ĐẶC TẢ SRS (CÂU 12 – 22)

**Câu 12. `[Cơ bản]` Trong hệ thống có 03 vai trò, hãy nêu ranh giới quyền hạn rõ nhất giữa ADMIN, TEACHER và STUDENT?**
> **Gợi ý trả lời:** `ADMIN` có toàn quyền quản trị người dùng, khóa học, 08 chương, nạp ETL XML/Excel và xem báo cáo toàn trung tâm. `TEACHER` chỉ được xem khóa học/học viên mà mình được phân công phụ trách và xuất báo cáo trong phạm vi đó (không vào được Dashboard tổng, không sửa khóa học). `STUDENT` chỉ được xem khóa học mình đã ghi danh, học bài giảng và xem tiến độ cá nhân.

**Câu 13. `[Chuyên sâu]` Tại sao trong thiết kế nghiệp vụ em tính điều kiện hoàn thành ở cấp Chương thay vì bắt học viên xem đủ 100% từng bài giảng nhỏ?**
> **Gợi ý trả lời:** Vì khung đào tạo lái xe quy định định mức giờ theo **08 môn (08 chương)** chứ không ép cứng từng video bài lẻ. Trong thực tế 1 chương có thể gồm nhiều video dài ngắn khác nhau. Quy tắc của em yêu cầu: học viên phải mở học qua **tất cả bài trong chương** (mỗi bài tối thiểu `5 giây` để tránh bỏ sót bài) **VÀ** tổng thời gian tích lũy toàn chương đạt $\ge 80\%$ định mức chuẩn (`Chuong.PhanTramYeuCau`).

**Câu 14. `[Cơ bản]` Em hãy mô tả ngắn gọn quy trình nghiệp vụ khép kín từ lúc khai giảng khóa mới đến khi kết thúc khóa học?**
> **Gợi ý trả lời:** Gồm 05 bước khép kín: (1) Admin chuẩn bị/kiểm tra khung bài giảng 08 chương theo hạng GPLX; (2) Admin tải tệp Báo cáo 1 `.xml` để tự động tạo lớp, tạo học viên, giải mã ảnh và cấp tài khoản CCCD; (3) Admin tải tệp Excel phân công giáo viên phụ trách; (4) Học viên đăng nhập học trực tuyến tích lũy giờ qua Heartbeat 15s; (5) Giáo viên/Admin theo dõi tiến độ và xuất báo cáo Excel 14 cột + Word kết thúc khóa.

**Câu 15. `[Chuyên sâu]` Một học viên có thể học cùng lúc 02 khóa học khác nhau (ví dụ trước học B2, sau nâng hạng C1) trong hệ thống không?**
> **Gợi ý trả lời:** Hoàn toàn được. Em thiết kế bảng trung gian `HocVienLopHoc` (quan hệ nhiều-nhiều giữa `NguoiDung` và `LopHoc`) và bảng `TienDoHocTap` gắn khóa theo `(MaHocVien, MaBaiGiang, MaLopHoc)`. Nhờ vậy 01 tài khoản CCCD duy nhất có thể ghi danh nhiều lớp ở các thời điểm khác nhau mà tiến độ từng lớp được tách bạch hoàn toàn.

**Câu 16. `[Chuyên sâu]` Nếu một học viên đang học giữa chừng mà giáo viên phụ trách nghỉ việc, chuyển sang giáo viên khác thì tiến độ của học viên có bị mất không?**
> **Gợi ý trả lời:** Không bao giờ mất. Vì `MaGiaoVien` chỉ là thuộc tính phân công nằm trên bảng ghi danh `HocVienLopHoc`, còn tiến độ tích lũy nằm độc lập ở `TienDoHocTap` và `NhatKyPhienHoc` gắn với `(MaHocVien, MaLopHoc)`. Khi đổi giáo viên phụ trách (thủ công hoặc nạp lại Excel phân công), giáo viên mới thấy ngay toàn bộ tiến độ trước đó của học viên.

**Câu 17. `[Cơ bản]` Học viên có bắt buộc phải học tuần tự từ Chương 1 đến Chương 8 hay được chọn môn học tự do?**
> **Gợi ý trả lời:** Hệ thống cho phép học linh hoạt không khóa cứng tuần tự, giúp học viên chủ động phân bổ thời gian rảnh để học bất kỳ chương nào trong 08 chương, miễn là cuối khóa hoàn thành đủ điều kiện của cả 08 chương.

**Câu 18. `[Bẫy phản biện]` Nếu Admin chỉnh sửa lại số giờ chuẩn của Chương 1 (ví dụ tăng từ 100 phút lên 120 phút) sau khi một số học viên đã đạt 80%, hệ thống xử lý ra sao?**
> **Gợi ý trả lời:** Vì báo cáo và trạng thái đạt Chương được tính động dựa trên `SUM(ThoiGianHocGiay)` đối chiếu với `Chuong.ThoiLuongChuanGiay * PhanTramYeuCau` tại thời điểm truy vấn (trong Stored Procedure), trạng thái đạt sẽ tự động cập nhật nhất quán theo định mức mới mà không bị kẹt cờ trạng thái cũ (stale flag).

**Câu 19. `[Cơ bản]` Trong sơ đồ Use Case của em, tác nhân nào không phải con người và tại sao lại đưa vào (hoặc không đưa vào)?**
> **Gợi ý trả lời:** Trong sơ đồ Use Case tổng quát em chỉ mô hình hóa 03 tác nhân con người (`ADMIN`, `TEACHER`, `STUDENT`) theo đúng chuẩn UML. Riêng trong tài liệu phân tích tác nhân mở rộng (`B2`), em có ghi nhận hệ quản trị `SQL Server 2019` như tác nhân hệ thống thứ cấp đảm nhận xử lý Stored Procedures và toàn vẹn giao dịch ACID.

**Câu 20. `[Chuyên sâu]` Yêu cầu phi chức năng nào em đặt lên ưu tiên số 1 trong SRS và em chứng minh đã đạt nó bằng cách nào?**
> **Gợi ý trả lời:** Hai yêu cầu phi chức năng ưu tiên cao nhất là **Độ chính xác dữ liệu (`Precision = 100%`, `0%` sai số báo cáo)** và **Tính trung thực thời lượng học**. Em chứng minh bằng thực nghiệm định lượng: Excel matching `FP = 0`, báo cáo CTE khớp `176/176` (`100%`), đo thời lượng Heartbeat sai số `MAPE = 0,31%`, và độ trễ API P95 chỉ `42 ms` (vượt mục tiêu `< 300 ms`).

**Câu 21. `[Cơ bản]` Chức năng Xóa mềm (Soft Delete) mang lại lợi ích nghiệp vụ gì trong bài toán quản lý đào tạo?**
> **Gợi ý trả lời:** Trong quản lý đào tạo, dữ liệu học viên, lớp học và nhật ký học tập cần được lưu vết để đối soát khi cần thiết. Nếu xóa cứng (`DELETE`), toàn bộ lịch sử tiến độ và nhật ký phiên học sẽ mất vĩnh viễn hoặc gây lỗi khóa ngoại. Xóa mềm (`DaXoa = 1`) ẩn bản ghi khỏi giao diện vận hành nhưng vẫn bảo toàn trọn vẹn dữ liệu lịch sử.

**Câu 22. `[Bẫy phản biện]` Nếu 01 tài khoản học viên bị Admin khóa (`TrangThai = 0`) trong lúc học viên đó đang mở bài giảng và đã có JWT Token còn hạn, điều gì xảy ra?**
> **Gợi ý trả lời:** Khi đăng nhập mới, `sp_KiemTraDangNhap` kiểm tra `TrangThai = 1` nên chặn ngay `401 Unauthorized`. Với phiên đang chạy, ở tầng bảo vệ API nhạy cảm (như Heartbeat / hồ sơ) hệ thống truy vấn trạng thái tài khoản/lớp học đang hoạt động trong CSDL (`TrangThai = 1 AND DaXoa = 0`), nên tài khoản bị khóa sẽ không thể tiếp tục ghi nhận tiến độ.

---

## NHÓM 3: THIẾT KẾ CƠ SỞ DỮ LIỆU SQL SERVER 2019 (CÂU 23 – 33)

**Câu 23. `[Cơ bản]` Tại sao em chọn Microsoft SQL Server 2019 thay vì MySQL, PostgreSQL hay MongoDB?**
> **Gợi ý trả lời:** Dữ liệu đào tạo lái xe có cấu trúc quan hệ chặt chẽ (10 bảng liên kết khóa ngoại) và đòi hỏi giao dịch ACID nghiêm ngặt khi nạp XML hàng loạt và ghi nhận Heartbeat — nên CSDL quan hệ (RDBMS) phù hợp hơn NoSQL/MongoDB. Em chọn SQL Server 2019 vì hỗ trợ mạnh **T-SQL Stored Procedures**, **CTE**, **Filtered Unique Index (`WHERE DaXoa = 0`)** (MySQL không có Filtered Index gốc) và phổ biến tại các trung tâm đào tạo chạy hạ tầng Windows ở Việt Nam.

**Câu 24. `[Chuyên sâu]` Hãy giải thích cách em chuẩn hóa CSDL `QL_DaoTaoLaiXe` đạt chuẩn 3NF (Third Normal Form)?**
> **Gợi ý trả lời:** Tất cả 10 bảng đều đạt 3NF: (1NF) Mỗi cột chỉ chứa giá trị nguyên tử, không lưu danh sách phân tách bằng dấu phẩy; (2NF) Mọi thuộc tính không khóa đều phụ thuộc hoàn toàn vào khóa chính (ví dụ tách `HocVienLopHoc` riêng cho thuộc tính `MaGiaoVien`, `NgayGhiDanh`); (3NF) Không có phụ thuộc bắc cầu — ví dụ thông tin `TenKhoaHoc`, `ThoiLuongChuanGiay` nằm ở `KhoaHoc` và `Chuong`, không lặp lại ở `BaiGiang` hay `TienDoHocTap`.

**Câu 25. `[Chuyên sâu]` Tại sao em dùng kết hợp TypeORM và 16 Stored Procedures thay vì chỉ dùng thuần TypeORM?**
> **Gợi ý trả lời:** TypeORM quản lý rất tốt Connection Pool, cấu hình môi trường và tham số hóa truy vấn. Tuy nhiên với các nghiệp vụ nặng như nạp đồng loạt XML (`sp_TiepNhanBaoCao1XML`), cộng dồn tiến độ nguyên tử (`sp_CapNhatTienDoHocTap`), hay báo cáo tổng hợp 08 môn (`sp_BaoCaoTongQuanKhoaHoc`), dùng **16 Stored Procedures** giúp SQL Server biên dịch sẵn Execution Plan, gom nhiều thao tác vào 1 lần gọi mạng (giảm network round-trip) và đảm bảo giao dịch ACID tuyệt đối.

**Câu 26. `[Chuyên sâu]` Giải thích kỹ thuật Filtered Unique Index (`WHERE DaXoa = 0`)? Nếu thiếu nó sẽ gặp lỗi gì?**
> **Gợi ý trả lời:** Nếu đặt `UNIQUE` thông thường lên `SoCCCD`, `TenDangNhap` hoặc `MaLopHocCode`, thì khi Admin xóa mềm một bản ghi (`DaXoa = 1`) rồi tạo lại học viên/lớp có cùng CCCD hoặc mã lớp đó, SQL Server sẽ báo lỗi vi phạm `UNIQUE KEY`. Nhờ tạo `CREATE UNIQUE INDEX ... WHERE DaXoa = 0`, ràng buộc duy nhất chỉ áp dụng cho bản ghi đang sống — vừa chống trùng tuyệt đối, vừa cho phép tái tạo sau xóa mềm (đã kiểm chứng ở `TC-04`).

**Câu 27. `[Chuyên sâu]` Bảng nào trong 10 bảng của em sẽ tăng trưởng dung lượng nhanh nhất theo thời gian và em tối ưu nó ra sao?**
> **Gợi ý trả lời:** Đó là bảng `NhatKyPhienHoc` (lưu vết từng phiên học kèm IP và số giây ghi nhận) và `NhatKyHeThong` (Audit Log). Em sử dụng khóa chính `BIGINT IDENTITY` để tránh tràn số `INT`, đồng thời tạo **Covering Index** trên `(MaHocVien, MaBaiGiang, ThoiGianCapNhatCuoi)` giúp truy vấn hậu kiểm Heartbeat tìm bản ghi gần nhất chỉ mất vài mili-giây (`P95 = 42 ms`).

**Câu 28. `[Chuyên sâu]` Tại sao em không lưu ảnh chân dung học viên dạng chuỗi Base64 hay `VARBINARY(MAX)` trực tiếp trong SQL Server?**
> **Gợi ý trả lời:** Lưu Base64 trong SQL Server làm phình kích thước dữ liệu thêm ~33%, khiến các truy vấn danh sách học viên phải kéo theo hàng megabyte JSON qua mạng và làm đầy Buffer Pool của SQL Server. Em giải mã và lưu thành tệp JPEG tĩnh tại `/uploads/avatars/*.jpg`, trong bảng `NguoiDung` chỉ lưu đường dẫn `AvatarUrl NVARCHAR(500)` — thực tế đã giải phóng **4,74 MB** ngay trên tập mẫu 16 người dùng.

**Câu 29. `[Chuyên sâu]` Em có nói đến "Connection Pool max 15" và "bật TCP/IP cổng 1433" — trước đó hệ thống gặp vấn đề gì mà phải tối ưu bước này?**
> **Gợi ý trả lời:** Trong quá trình cài đặt SQL Server 2019 mặc định, giao thức TCP/IP 1433 thường bị tắt, khiến kết nối rơi vào cổng quản trị DAC (`58222`) vốn chỉ cho phép đúng **1 kết nối đồng thời**, gây nghẽn ngay khi có 2 request song song. Em đã cấu hình bật TCP/IP cổng `1433` và thiết lập TypeORM Connection Pool (`min: 2, max: 15`) để xử lý đồng thời nhiều học viên gửi Heartbeat mượt mà.

**Câu 30. `[Cơ bản]` Bảng `Chuong` và bảng `BaiGiang` liên kết với nhau và với `KhoaHoc` như thế nào?**
> **Gợi ý trả lời:** Một `KhoaHoc` (theo hạng `B1`, `B2`, `C1`) có nhiều `Chuong` (08 chương chuẩn, quan hệ `1–N`), và mỗi `Chuong` chứa nhiều `BaiGiang` (`1–N`). Bảng `Chuong` nắm `ThoiLuongChuanGiay` và `PhanTramYeuCau` (80%), còn `BaiGiang` lưu `DuongDanVideo`, `TaiLieuDinhKem`, `SoThuTu`.

**Câu 31. `[Chuyên sâu]` Tại sao bảng `HocVienLopHoc` cần có cả `MaHocVien`, `MaLopHoc` và `MaGiaoVien`?**
> **Gợi ý trả lời:** Vì trong một lớp học (ví dụ `C1K02/2026` có 10–30 học viên), các học viên khác nhau trong cùng một lớp có thể được phân công cho các **giáo viên hướng dẫn khác nhau** (như 5 học viên theo thầy HOÀNG NAM, 5 học viên theo thầy CÔNG VINH). Đặt `MaGiaoVien` ngay tại bảng ghi danh `HocVienLopHoc` phản ánh đúng thực tế 1 lớp nhiều giáo viên hướng dẫn.

**Câu 32. `[Chuyên sâu]` Em đã kiểm chứng gói SQL triển khai (`QL_DaoTaoLaiXe.sql`) như thế nào để chắc chắn chạy trên máy Hội đồng không lỗi?**
> **Gợi ý trả lời:** Em hợp nhất toàn bộ schema, 16 Stored Procedures, 05 Filtered Unique Indexes, 11 Covering Indexes và dữ liệu hạt giống vào bộ tập lệnh SQL có bảo vệ `IF NOT EXISTS` / `CREATE OR ALTER PROCEDURE`, và chạy kiểm thử tự động toàn bộ **59/59 batch** trên SQL Server sạch với kết quả **0 lỗi**.

**Câu 33. `[Bẫy phản biện]` Nếu hai học viên cùng lúc gửi Heartbeat vào đúng 1 mili-giây có gây Deadlock trên bảng `TienDoHocTap` không?**
> **Gợi ý trả lời:** Không, vì khóa định danh của `TienDoHocTap` là cặp `(MaHocVien, MaBaiGiang, MaLopHoc)`. Hai học viên khác nhau sẽ thao tác trên hai dòng dữ liệu hoàn toàn khác nhau, SQL Server sử dụng khóa mức dòng (Row-level Lock) nhờ index trên `(MaHocVien, MaBaiGiang)` nên không bao giờ xung đột khóa lẫn nhau.

---

## NHÓM 4: KIẾN TRÚC BACKEND NESTJS & RESTFUL API (CÂU 34 – 44)

**Câu 34. `[Cơ bản]` Tại sao em chọn NestJS thay vì ExpressJS thuần cho tầng Backend?**
> **Gợi ý trả lời:** ExpressJS rất linh hoạt nhưng dễ bị phân mảnh cấu trúc khi dự án lớn lên 50 API. NestJS xây dựng sẵn kiến trúc Modular, Dependency Injection, TypeScript chặt chẽ, tích hợp chuẩn hóa Guards, Pipes, Interceptors, Exception Filters và sinh tài liệu Swagger OpenAPI 3.0 tự động — giúp mã nguồn dễ bảo trì và chuẩn doanh nghiệp hơn hẳn.

**Câu 35. `[Chuyên sâu]` Trình bày vòng đời (Request Lifecycle) của một HTTP Request khi đi vào Backend NestJS của em?**
> **Gợi ý trả lời:** Mỗi request đi tuần tự qua 06 lớp: (1) Middleware nén Gzip & CORS → (2) `JwtAuthGuard` giải mã và xác thực Bearer Token → (3) `RolesGuard` đối chiếu vai trò `@Roles(...)` → (4) `ValidationPipe` kiểm định & chuyển kiểu payload theo 13 DTO (`whitelist: true`) → (5) `Controller` gọi `Service` thực thi nghiệp vụ & SQL Server → (6) `ResponseInterceptor` bọc JSON thống nhất (hoặc `AllExceptionsFilter` bắt mọi lỗi HTTP/SQL trả mã lỗi chuẩn tiếng Việt).

**Câu 36. `[Cơ bản]` Backend của em được chia thành bao nhiêu Module và chức năng từng Module là gì?**
> **Gợi ý trả lời:** Chia làm **07 Modules độc lập** (+ `DatabaseModule`): (1) `AuthModule` (đăng nhập, JWT, hồ sơ); (2) `UsersModule` (CRUD học viên, giáo viên, tài khoản, đổi mật khẩu); (3) `CoursesModule` (khóa học, 08 chương, bài giảng); (4) `ClassesModule` (lớp học thực tế, ghi danh); (5) `AutomationModule` (ETL XML & Excel); (6) `LmsModule` (không gian học, Heartbeat, chống gian lận); (7) `ReportsModule` (Dashboard KPI, báo cáo CTE, xuất Excel/Word).

**Câu 37. `[Chuyên sâu]` Tại sao em phải cấu hình `whitelist: true` trong `ValidationPipe` toàn cục?**
> **Gợi ý trả lời:** `whitelist: true` tự động lọc bỏ mọi thuộc tính lạ không được khai báo trong DTO trước khi dữ liệu chạm tới Service. Đây là lớp phòng thủ chống tấn công **Mass Assignment** (ví dụ kẻ tấn công cố tình chèn thêm trường `"maVaiTro": "ADMIN"` vào body API cập nhật hồ sơ cá nhân).

**Câu 38. `[Chuyên sâu]` Vì sao em tách riêng endpoint `PATCH /api/v1/users/:id/password` thay vì gộp chung vào API `PUT /api/v1/users/:id`?**
> **Gợi ý trả lời:** Trong quá trình kiểm thử thực tế, khi dùng chung API cập nhật người dùng cho thao tác Admin đặt lại mật khẩu, nếu frontend chỉ gửi `matKhau` mà thiếu các trường khác dễ dẫn đến nguy cơ ghi đè `NULL` làm mất `SoCCCD`, ngày sinh hoặc hồ sơ học viên. Tách riêng `PATCH /users/:id/password` bảo đảm chỉ cập nhật duy nhất cột `MatKhauHash`, bảo toàn 100% thông tin hành chính (`TC-03`).

**Câu 39. `[Cơ bản]` `AllExceptionsFilter` trong dự án của em xử lý lỗi từ SQL Server như thế nào?**
> **Gợi ý trả lời:** Khi Stored Procedure phát sinh lỗi nghiệp vụ (như `RAISERROR` trùng mã lớp, thiếu quyền) hoặc lỗi ràng buộc SQL, `AllExceptionsFilter` bắt ngoại lệ đó, ánh xạ sang mã HTTP phù hợp (`400`, `403`, `404`, `409`, `500`) và trả về cấu trúc JSON thống nhất có thông báo tiếng Việt thân thiện, tuyệt đối không để rò rỉ câu truy vấn SQL hay stack trace nhạy cảm ra phía Client.

**Câu 40. `[Chuyên sâu]` Em áp dụng cơ chế Caching (`CacheModule`) và nén (`compression`) trong NestJS để giải quyết bài toán gì?**
> **Gợi ý trả lời:** Middleware `compression` (Gzip/Deflate) giúp giảm 60–75% dung lượng JSON trả về cho các API danh sách học viên, đề cương 08 chương và báo cáo khóa học; còn `CacheModule` hỗ trợ lưu tạm dữ liệu danh mục ít thay đổi (TTL mặc định 5 phút), giảm tải lặp lại lên SQL Server.

**Câu 41. `[Cơ bản]` Tài liệu Swagger `/api/docs` của em có thực sự gọi thử API bảo vệ bằng JWT được không?**
> **Gợi ý trả lời:** Có. Trong `main.ts`, em đã khai báo `.addBearerAuth(..., 'JWT-auth')` và gắn `@ApiBearerAuth('JWT-auth')` trên các Controller. Chỉ cần gọi `/api/v1/auth/login` lấy `accessToken`, dán vào nút **Authorize** trên Swagger UI là có thể kiểm thử trực tiếp toàn bộ 50 API ngay trên trình duyệt.

**Câu 42. `[Chuyên sâu]` Nếu đưa hệ thống lên môi trường Production thật, em có để mở `/api/docs` công khai không?**
> **Gợi ý trả lời:** Không. Swagger UI rất hữu ích cho phát triển, kiểm thử và bảo vệ đồ án, nhưng khi vận hành Production cần điều khiển bằng biến môi trường (ví dụ chỉ khởi tạo `SwaggerModule.setup` khi `NODE_ENV !== 'production'` hoặc `ENABLE_SWAGGER === 'true'`) để tránh lộ sơ đồ 50 endpoints nội bộ ra công chúng.

**Câu 43. `[Cơ bản]` Chuẩn đặt tên và phân loại HTTP Status Code trong 50 RESTful API của em tuân theo quy tắc nào?**
> **Gợi ý trả lời:** Em sử dụng prefix `/api/v1/<resource>`, động từ HTTP đúng ngữ nghĩa (`GET` đọc, `POST` tạo/xử lý hành động, `PUT` cập nhật toàn phần, `PATCH` cập nhật một phần như mật khẩu, `DELETE` xóa mềm), và trả đúng chuẩn HTTP Status: `200/201` thành công, `400` dữ liệu sai, `401` chưa xác thực, `403` không đủ quyền/vượt phạm vi, `404` không tìm thấy, `409` xung đột trùng lặp.

**Câu 44. `[Bẫy phản biện]` Tại sao tệp mã nguồn có `backend/.env` nhưng không đẩy lên Git? Em quản lý cấu hình môi trường như thế nào?**
> **Gợi ý trả lời:** Tệp `.env` chứa thông tin nhạy cảm (`DB_PASSWORD`, `JWT_SECRET`) nên bắt buộc phải nằm trong `.gitignore` để không bao giờ lộ mật khẩu lên kho mã nguồn. Thay vào đó em cung cấp tệp `.env.example` chỉ chứa tên các biến môi trường làm mẫu hướng dẫn cài đặt.

---

## NHÓM 5: TỰ ĐỘNG HÓA ETL — BÁO CÁO 1 `.XML` & GIẢI MÃ JPEG2000 (CÂU 45 – 55)

**Câu 45. `[Cơ bản]` Tệp Báo cáo 1 (`.XML`) đầu vào chứa những thông tin gì và hệ thống của em trích xuất bao nhiêu trường?**
> **Gợi ý trả lời:** Tệp XML chứa thông tin siêu dữ liệu khóa học (mã khóa, tên khóa, hạng đào tạo, ngày khai giảng, bế giảng) và danh sách thẻ học viên. Hệ thống dùng `fast-xml-parser` trích xuất đầy đủ **11 trường/học viên** gồm: Mã ĐK, Họ tên, Ngày sinh, Giới tính, Số CCCD, Địa chỉ thường trú (`NOI_TT`), Số hồ sơ, Hạng GPLX, Ảnh chân dung Base64, Mã lớp và thông tin tài khoản tự sinh.

**Câu 46. `[Chuyên sâu]` Tại sao không thể lấy thẳng chuỗi Base64 ảnh chân dung trong tệp XML gắn vào thẻ `<img src="data:image/...">` trên React?**
> **Gợi ý trả lời:** Vì ảnh chân dung nhúng trong tệp Báo cáo 1 `.xml` được nén theo chuẩn **JPEG2000 (`.jp2` / `.j2k`)** — định dạng ảnh hiệu năng cao nhưng các trình duyệt phổ biến như Chrome, Edge, Firefox không hỗ trợ giải mã trực tiếp. Nếu gắn thẳng vào thẻ `<img>`, ảnh sẽ bị lỗi vỡ hoàn toàn.

**Câu 47. `[Chuyên sâu]` Hãy mô tả chi tiết đường ống giải mã ảnh JPEG2000 sang JPEG trong Backend của em?**
> **Gợi ý trả lời:** Khi đọc chuỗi Base64 từ XML, Backend giải mã sang `Buffer` nhị phân, kiểm tra magic bytes nhận diện định dạng: nếu là JPEG2000 thì đưa qua thư viện `jpeg2000` giải mã ra mảng pixel thô (`width`, `height`, `RGBA/RGB`), sau đó dùng thư viện `sharp` nén lại thành tệp `.jpg` chuẩn web, tối ưu kích thước và lưu tĩnh tại `backend/uploads/avatars/<cccd>.jpg`. Nếu ảnh đã là JPEG/PNG sẵn thì vẫn đi qua `sharp` chuẩn hóa kích thước.

**Câu 48. `[Chuyên sâu]` Điều gì xảy ra nếu Admin vô tình bấm tải lại đúng tệp `baocao1_test_10hv.xml` hai lần liên tiếp?**
> **Gợi ý trả lời:** Hệ thống bảo đảm tính **lũy đẳng (Idempotency)** nhờ `sp_TiepNhanBaoCao1XML`. Ở lần nạp thứ hai, Stored Procedure kiểm tra học viên theo `SoCCCD` và lớp theo `MaLopHocCode`: nếu đã tồn tại thì chỉ cập nhật/bổ sung hồ sơ còn thiếu, **tuyệt đối không tạo trùng học viên**, **không tạo trùng lớp**, và **không ghi đè mật khẩu** mà học viên đã tự đổi trước đó.

**Câu 49. `[Cơ bản]` Tính năng xem trước (Preview) trước khi nạp XML ở Frontend có tác dụng gì?**
> **Gợi ý trả lời:** Trước khi ghi vào SQL Server, trình duyệt phân tích trước metadata của tệp XML để hiển thị tên khóa, mã khóa, hạng đào tạo và số lượng học viên tìm thấy. Nhờ vậy nhân viên đào tạo kiểm tra nhanh xem mình có chọn nhầm tệp của lớp khác không rồi mới bấm nút xác nhận nạp dữ liệu.

**Câu 50. `[Chuyên sâu]` Tệp XML có thể chứa ký tự đặc biệt tiếng Việt hoặc ngày sinh dạng `YYYYMMDD` (ví dụ `19980514`); hệ thống chuẩn hóa ra sao?**
> **Gợi ý trả lời:** `fast-xml-parser` đọc ở chế độ UTF-8 giữ nguyên dấu tiếng Việt, đồng thời tắt tự động ép kiểu số cho các trường định danh (`SoCCCD`, `MaDangKy`, `SoDienThoai`) để **không bị mất số `0` đứng đầu** (ví dụ `079098000101`). Riêng ngày sinh `YYYYMMDD` được hàm chuẩn hóa chuyển về chuẩn ISO `YYYY-MM-DD` hợp lệ cho kiểu `DATE` của SQL Server.

**Câu 51. `[Bẫy phản biện]` Tại sao phải tắt ép kiểu số khi parse XML? Nếu quên tắt thì lỗi gì xảy ra?**
> **Gợi ý trả lời:** Mặc định nhiều thư viện parse XML sẽ thấy `079098000101` toàn chữ số nên ép sang kiểu `Number` của JavaScript → kết quả bị mất số `0` đầu thành `79098000101` (sai số CCCD 12 chữ số!) và mất số `0` đầu số điện thoại. Nhờ cấu hình giữ nguyên chuỗi (`parseTagValue: false` hoặc xử lý chuỗi định danh), CCCD 12 số được bảo toàn chính xác `100%`.

**Câu 52. `[Chuyên sâu]` Khi nạp tệp XML tạo lớp mới hạng `C1` (ví dụ `C1K02/2026`), hệ thống biết lấy khung bài giảng 08 chương nào để gắn vào?**
> **Gợi ý trả lời:** Hệ thống đọc trường hạng đào tạo trong thẻ XML (`HANG_GPLX`), ánh xạ trực tiếp sang bản ghi `KhoaHoc` chuẩn tương ứng (`B1`, `B2`, `C1`) đã có sẵn khung 08 chương và danh mục bài giảng, rồi liên kết `LopHoc.MaKhoaHoc` tới khóa đó. Học viên đăng nhập là thấy ngay đủ 08 chương bài giảng mà Admin không phải thêm tay từng bài.

**Câu 53. `[Bẫy phản biện]` Nếu tệp XML tải lên có 500 học viên kèm 500 ảnh JPEG2000 thì API có bị timeout không?**
> **Gợi ý trả lời:** Với lớp tiêu chuẩn 12–30 học viên, thời gian xử lý thực tế chỉ ~420 ms đến 1,4 giây (rất nhỏ so với ngưỡng timeout 30 giây). Nếu tệp cực lớn hàng trăm học viên, giải mã ảnh tuần tự có thể kéo dài vài chục giây; giải pháp kỹ thuật đã sẵn sàng là tăng `requestTimeout` hoặc tách xử lý ảnh theo batch giới hạn concurrency (ví dụ 5 ảnh song song bằng `Promise.all` theo lô) để giữ RAM ổn định và tăng tốc gấp 3–4 lần.

**Câu 54. `[Cơ bản]` Sau khi nạp XML xong, học viên lấy tên đăng nhập và mật khẩu ở đâu để vào học?**
> **Gợi ý trả lời:** Hệ thống tự động cấp tài khoản theo quy ước thống nhất rất dễ nhớ cho trung tâm: **Tên đăng nhập = chính số CCCD 12 chữ số** của học viên, **Mật khẩu mặc định = `HocVien@123`** (được băm Bcrypt trước khi lưu CSDL), và sau khi đăng nhập học viên có thể tự đổi mật khẩu ngay trên cổng Học viên.

**Câu 55. `[Bẫy phản biện]` Nếu tệp XML bị thiếu ảnh của 01 học viên hoặc chuỗi Base64 ảnh bị lỗi hỏng thì toàn bộ quá trình nạp có bị sập theo không?**
> **Gợi ý trả lời:** Không bị sập. Bộ giải mã ảnh bọc trong khối `try/catch` độc lập cho từng học viên: nếu 01 ảnh bị thiếu hoặc hỏng dữ liệu nhị phân, hệ thống ghi cảnh báo log, đặt `AvatarUrl = NULL` (giao diện tự hiển thị ảnh chữ cái đại diện mặc định) và vẫn hoàn tất tạo hồ sơ hợp lệ cho học viên đó cùng cả lớp.

---

## NHÓM 6: TỰ ĐỘNG HÓA ETL — PHÂN CÔNG GIÁO VIÊN EXCEL ĐA SHEET (CÂU 56 – 66)

**Câu 56. `[Cơ bản]` Khó khăn thực tế lớn nhất của tệp Excel phân công giáo viên tại trung tâm là gì?**
> **Gợi ý trả lời:** Tệp Excel thực tế do nhân viên nhập tay rất "bẩn": có nhiều trang tính (nhiều lớp/nhiều đợt trong 1 workbook), dòng tiêu đề không nằm ở dòng 1 mà bị đẩy xuống dòng 5–7 do có tiêu đề công ty, ô bị gộp (Merged Cells), ngày sinh lưu ở dạng số thực `Excel Serial Date` (như `36526`), tên giáo viên có lẫn tiền tố *"Thầy/Cô"*, và đặc biệt có những sheet thiếu cột CCCD gây trùng họ tên học viên.

**Câu 57. `[Chuyên sâu]` Hãy giải thích thuật toán Phễu so khớp 04 bậc ưu tiên (Precision-first) của em?**
> **Gợi ý trả lời:** Với mỗi dòng học viên đọc từ Excel, hệ thống đối chiếu vào danh sách học viên trong lớp theo thứ tự độ tin cậy giảm dần:
> - **Bậc 1:** Khớp chính xác **Số CCCD** (đã chuẩn hóa bỏ khoảng trắng/ký tự thừa).
> - **Bậc 2:** Nếu thiếu CCCD → khớp **Họ và tên chuẩn hóa + Ngày sinh** (tự chuyển Excel Serial Date sang `YYYY-MM-DD`).
> - **Bậc 3:** Nếu thiếu ngày sinh → khớp **Số điện thoại chuẩn hóa**.
> - **Bậc 4:** Chỉ còn Họ tên → chỉ khớp nếu trong lớp có **duy nhất 01 học viên** mang tên đó. Nếu có $\ge 2$ người trùng tên → gắn cờ **`AMBIGUOUS`** và từ chối gán tự động.

**Câu 58. `[Chuyên sâu]` Tại sao em chọn triết lý "Precision-first" (thà đánh dấu `AMBIGUOUS` chứ tuyệt đối không đoán)?**
> **Gợi ý trả lời:** Trong nghiệp vụ đào tạo, chi phí của một lỗi **False Positive** (gán nhầm học viên của thầy A sang thầy B → dẫn tới rò rỉ dữ liệu học viên qua cổng RBAC và sai tính công giảng dạy) nghiêm trọng hơn nhiều so với **False Negative** (hệ thống báo vàng `AMBIGUOUS` để nhân viên chỉ mất 5 giây chọn tay đúng 1 dòng đó). Vì vậy giữ `Precision = 100%` (`FP = 0`) là lựa chọn đúng đắn nhất.

**Câu 59. `[Chuyên sâu]` Hệ thống xử lý "Excel Serial Date" (ví dụ số `35929`) như thế nào để khớp được với kiểu `DATE` trong SQL Server?**
> **Gợi ý trả lời:** Trong Excel, ngày tháng thực chất được lưu bằng số ngày đếm từ mốc `30/12/1899` (tính cả lỗi năm nhuận 1900 của Excel). Khi đọc ô ngày sinh qua `xlsx`, nếu kiểu dữ liệu là số (`typeof val === 'number'`), hàm chuẩn hóa chuyển đổi trực tiếp sang đối tượng ngày chuẩn UTC (`YYYY-MM-DD`); còn nếu là chuỗi dạng `DD/MM/YYYY` hay `D-M-YYYY` thì tách bằng regex về cùng định dạng `YYYY-MM-DD` trước khi so khớp.

**Câu 60. `[Chuyên sâu]` Hệ thống làm sao biết dòng nào là dòng tiêu đề (Header) khi tệp Excel có 5 dòng tiêu đề trung tâm ở trên cùng?**
> **Gợi ý trả lời:** Em viết bộ **Header Detection động** quét các dòng đầu tiên của từng sheet, chuẩn hóa chuỗi tiếng Việt về chữ thường không dấu (dùng `normalize('NFD')` bỏ dấu thanh) và dò tìm hàng chứa đồng thời các từ khóa đặc trưng như `ho ten` / `hoc vien`, `cccd` / `cmnd`, `giao vien` / `gv`. Nhờ đó nhân viên có chèn thêm tiêu đề hay đảo thứ tự cột hệ thống vẫn đọc chính xác.

**Câu 61. `[Chuyên sâu]` Nếu trong Excel ghi tên giáo viên là `"Thầy Hoàng Nam"` hoặc `"HOÀNG   NAM"` còn trong CSDL lưu là `"HOÀNG NAM"` thì có khớp được không?**
> **Gợi ý trả lời:** Khớp chính xác. Trước khi đối chiếu giáo viên, hàm chuẩn hóa sẽ chuyển chữ thường, loại bỏ dấu tiếng Việt, gỡ bỏ các tiền tố chức danh thường gặp (`thay`, `co`, `gv`, `giao vien`), và gom nhiều khoảng trắng liên tiếp thành 1 khoảng trắng đơn. Nhờ đó `"Thầy  Hoàng   Nam"` và `"HOÀNG NAM"` đều quy về cùng khóa `"hoang nam"`.

**Câu 62. `[Cơ bản]` Nếu trong một workbook Excel có 3 sheet nhưng Admin chỉ muốn áp dụng phân công của Sheet 1 thì có làm được không?**
> **Gợi ý trả lời:** Được. Khi tải tệp `.xlsx` lên, hệ thống đọc danh sách tên tất cả các sheet trả về giao diện; Admin có thể chọn trên dropdown **chỉ 1 sheet cụ thể** hoặc chọn **toàn bộ Workbook**, xem trước bảng đối soát màu sắc rõ ràng (`MATCHED` xanh, `AMBIGUOUS` vàng, `NOT_FOUND` đỏ) rồi mới bấm xác nhận lưu.

**Câu 63. `[Chuyên sâu]` Khi bấm xác nhận phân công 30 học viên, nếu học viên thứ 25 gặp lỗi SQL thì 24 học viên trước đó có bị lưu dở dang không?**
> **Gợi ý trả lời:** Không. Toàn bộ chuỗi lệnh cập nhật `HocVienLopHoc.MaGiaoVien` cho đợt phân công đó được bọc trong **duy nhất 01 SQL Transaction (ACID)**. Nếu bất kỳ bản ghi nào gặp lỗi nghiêm trọng, toàn bộ giao dịch sẽ `ROLLBACK` về trạng thái ban đầu, bảo đảm dữ liệu lớp học luôn nhất quán (tất cả cùng thành công hoặc không có bản ghi nào bị sửa nửa chừng).

**Câu 64. `[Bẫy phản biện]` Trong bảng đánh giá độ chính xác khớp Excel `N = 40`, tại sao có `FN = 1` (`Recall = 95,83%`) mà không đạt `100%`?**
> **Gợi ý trả lời:** Đây là ca kiểm thử em cố ý đưa vào để kiểm chứng ranh giới an toàn của thuật toán: dòng đó vừa bị bỏ trống số CCCD, vừa gõ sai chính tả/ngày sinh so với hồ sơ gốc. Thay vì dùng fuzzy matching đoán bừa dễ gây gán nhầm, thuật toán chủ động xếp vào nhóm từ chối gán (`FN = 1`) để bảo vệ tuyệt đối chỉ tiêu `FP = 0` (`Precision = 100%`).

**Câu 65. `[Bẫy phản biện]` Nếu giáo viên trong tệp Excel là giáo viên mới chưa từng tạo trong hệ thống thì sao?**
> **Gợi ý trả lời:** Hệ thống không tự ý tạo rác tài khoản giáo viên từ tên gõ tay trong Excel (vì rất dễ gõ sai chính tả tạo ra 2 giáo viên trùng nhau). Dòng đó sẽ được đánh dấu trạng thái **`TEACHER_NOT_FOUND`** kèm tên giáo viên chưa khớp và số dòng trong Excel để Admin kiểm tra/tạo đúng hồ sơ giáo viên trước rồi chạy lại.

**Câu 66. `[Cơ bản]` Em đã kiểm thử thực tế chức năng này với bộ dữ liệu nào và kết quả ra sao?**
> **Gợi ý trả lời:** Ngoài bộ dữ liệu thử thách 40 dòng (gồm Sheet 2 có 8 dòng trùng tên bị bắt đủ 8/8 `AMBIGUOUS`), em còn xây dựng bộ kiểm thử đầu cuối độc lập gồm `baocao1_test_10hv.xml` (10 học viên lớp `C1K02/2026`) và `PHAN_GIAO_VIEN_TEST_10HV.xlsx` — hệ thống khớp sạch **10/10 học viên** qua Bậc 1 CCCD (5 HV cho thầy HOÀNG NAM, 5 HV cho thầy CÔNG VINH) trong vòng ~215 ms.

---

## NHÓM 7: HỌC TRỰC TUYẾN LMS, HEARTBEAT 15s & CHỐNG GIAN LẬN (CÂU 67 – 77)

**Câu 67. `[Cơ bản]` Cơ chế Heartbeat 15 giây trong cổng Học viên hoạt động cụ thể như thế nào?**
> **Gợi ý trả lời:** Khi học viên mở bài giảng, đồng hồ **không tự chạy** cho tới khi nhấn phát video / bấm *"Bắt đầu học & Tính giờ"*. Khi video đang phát và tab đang hiển thị (`isPlaying && !document.hidden`), bộ đếm cục bộ tăng từng giây và cứ mỗi **15 giây** tự động gửi gói `POST /api/v1/lms/heartbeat` mang số giây tích lũy về máy chủ. Ngoài ra khi học viên bấm tạm dừng, chuyển bài hoặc rời trang, số giây lẻ chưa tới 15s cũng được gửi bù ngay lập tức.

**Câu 68. `[Chuyên sâu]` Vì sao em chọn chu kỳ Heartbeat là 15 giây mà không phải 1 giây, 5 giây hay 60 giây?**
> **Gợi ý trả lời:** Đây là điểm cân bằng tối ưu giữa **độ chính xác đo thời lượng** và **tải máy chủ**. Nếu 1 giây/lần thì 500 học viên sẽ tạo 500 req/s gây quá tải SQL Server; còn nếu 60 giây/lần thì khi học viên rớt mạng hoặc tắt đột ngột sẽ mất tới gần 1 phút học hợp lệ. Với **15 giây/lần** (kèm gửi bù khi dừng), 500 học viên chỉ tạo ~33 req/s, độ trễ P95 là `42 ms` và sai số đo thực tế chỉ `MAE = 1,18 giây` (`MAPE = 0,31%`).

**Câu 69. `[Chuyên sâu]` Nếu học viên mở DevTools hoặc dùng Postman tự bắn API Heartbeat với `thoiGianHocThem = 3600` (1 tiếng) thì hệ thống chặn thế nào?**
> **Gợi ý trả lời:** Máy chủ áp dụng nguyên tắc **Zero Trust** — tuyệt đối không tin con số Client gửi lên. Server đọc mốc `ThoiGianCapNhatCuoi` của phiên học gần nhất trong bảng `NhatKyPhienHoc`, tính khoảng thời gian vật lý thực tế đã trôi qua theo đồng hồ máy chủ (`elapsedWallClock`), rồi áp dụng công thức **Wall-clock Cap**:
> $$\text{acceptedSeconds} = \max\!\big(0,\ \min(\text{payload},\ \text{elapsedWallClock} + 3,\ 45)\big)$$
> Thực tế ở ca kiểm thử `TC-12`, payload giả mạo `3600` giây gửi sau 15 giây bị máy chủ lập tức cắt xuống còn `18` giây.

**Câu 70. `[Chuyên sâu]` Tại sao trong công thức Wall-clock Cap lại cộng thêm `+ 3` giây và chặn trần tối đa `45` giây?**
> **Gợi ý trả lời:** Biên độ **`+3s`** là khoảng dung sai bù trễ mạng (`network jitter`) hoặc độ trễ `setInterval` của trình duyệt để không cắt oan thời gian của học viên học thật (`FP = 0`). Ngưỡng trần **`45s`** tương đương tối đa 3 chu kỳ Heartbeat phòng trường hợp mạng Wi-Fi học viên chập chờn tạm thời rồi kết nối lại, đồng thời chặn đứng việc ai đó chờ 1 tiếng không học rồi gửi 1 gói tin `3600s`.

**Câu 71. `[Cơ bản]` Làm sao hệ thống phát hiện được học viên mở bài giảng rồi chuyển sang tab YouTube/Facebook hay thu nhỏ cửa sổ?**
> **Gợi ý trả lời:** Thành phần `StudentStudyWorkspacePage` lắng nghe hai sự kiện chuẩn trình duyệt là **`document.visibilitychange`** (kiểm tra `document.hidden`) và **`window.blur`**. Ngay khoảnh khắc học viên chuyển tab, thu nhỏ trình duyệt hoặc khóa màn hình điện thoại, hệ thống tự động tạm dừng video, dừng đồng hồ đếm và hiện cảnh báo yêu cầu quay lại màn hình học.

**Câu 72. `[Bẫy phản biện]` Nếu học viên mở Chrome ở chế độ chia đôi màn hình (nửa trái chạy video học, nửa phải đọc báo) hoặc bật máy rồi đi chỗ khác thì sao?**
> **Gợi ý trả lời:** Em ghi nhận rất trung thực tình huống này ngay trong tập kiểm thử 50 kịch bản chống gian lận — đó chính là **01 ca `FN`** duy nhất (`Recall = 96,67%`, `F1 = 98,31%`). Khi cửa sổ trình duyệt vẫn đang hiển thị trên nửa màn hình và người dùng không chuyển focus, trình duyệt không có cảm biến camera để biết mắt người học có nhìn vào màn hình không. Tuy nhiên hành vi click sang nửa màn hình bên kia vẫn kích hoạt sự kiện `window.blur` và bị hệ thống tạm dừng đếm giờ ngay.

**Câu 73. `[Chuyên sâu]` Nếu học viên đăng nhập cùng 1 tài khoản trên 2 máy tính (hoặc 2 tab) mở 2 bài giảng khác nhau cùng lúc để nhân đôi thời gian học thì sao?**
> **Gợi ý trả lời:** Ở phía Server, bảng `NhatKyPhienHoc` lưu vết theo `MaHocVien`, thời gian bắt đầu/cập nhật cuối và địa chỉ IP thực của từng yêu cầu (`DiaChiIP`). Khoảng thời gian vật lý `elapsedWallClock` được hậu kiểm theo đồng hồ máy chủ giúp chặn bơm tốc độ bất thường trên cùng bài giảng, đồng thời nhật ký `NhatKyPhienHoc` hiển thị rõ dấu hiệu trùng khung giờ hoặc đa địa chỉ IP để quản trị/giáo viên phát hiện ngay.

**Câu 74. `[Cơ bản]` Điều kiện để một học viên được hệ thống công nhận "Hoàn thành Chương" và "Hoàn thành Khóa học" là gì?**
> **Gợi ý trả lời:** Một **Chương** đạt khi: (1) Mọi bài giảng thuộc chương đều đã được học tối thiểu `5 giây`, VÀ (2) Tổng thời gian tích lũy toàn chương $\ge$ tỷ lệ yêu cầu của chương (mặc định `80%` của `ThoiLuongChuanGiay`). Học viên hoàn thành **Khóa học** khi đạt đủ toàn bộ **08/08 chương** trong chương trình của lớp đó.

**Câu 75. `[Chuyên sâu]` Nếu học viên đang học thì mạng Wi-Fi bị rớt 20 giây rồi có lại, thời gian học của học viên xử lý thế nào?**
> **Gợi ý trả lời:** Khi 1 gói Heartbeat thất bại do rớt mạng, Client không vội xóa số giây tích lũy cục bộ mà giữ lại để gửi gộp ở chu kỳ kế tiếp. Nhờ ngưỡng trần `45s` ở công thức Wall-clock Cap, khi mạng khôi phục trong vòng 45 giây, Server vẫn tiếp nhận đầy đủ thời gian học hợp lệ mà học viên không bị mất công.

**Câu 76. `[Cơ bản]` Khi học viên học dở nửa video rồi thoát ra, hôm sau vào lại có phải học lại từ 0 giây không?**
> **Gợi ý trả lời:** Không. Toàn bộ thời gian học đã đồng bộ qua Heartbeat đều được cộng dồn bền vững trong bảng `TienDoHocTap` của SQL Server. Hôm sau đăng nhập lại (kể cả trên thiết bị khác như từ máy tính chuyển sang điện thoại), hệ thống tải đúng số giây đã tích lũy và tiếp tục cộng dồn từ mốc đó.

**Câu 77. `[Chuyên sâu]` Trên điện thoại iPhone (Safari iOS), bình thường bấm phát thẻ `<video>` là nó tự bung toàn màn hình làm mất giao diện web; em xử lý việc này thế nào?**
> **Gợi ý trả lời:** Em bổ sung thuộc tính **`playsInline`** (kết hợp `controlsList="nodownload"`) trên thẻ `<video>` trong `StudentStudyWorkspacePage.tsx`. Nhờ `playsInline`, Safari iOS phát video trực tiếp ngay trong khung bài giảng của trang web, giữ nguyên thanh tiến độ, nút điều khiển và bộ đếm Heartbeat hoạt động liên tục không bị gián đoạn.

---

## NHÓM 8: BẢO MẬT, XÁC THỰC JWT & PHÂN QUYỀN RBAC (CÂU 78 – 88)

**Câu 78. `[Cơ bản]` Tại sao em chọn băm mật khẩu bằng Bcrypt (10 vòng salt) thay vì MD5 hay SHA-256?**
> **Gợi ý trả lời:** MD5 và SHA-256 là hàm băm nhanh dùng để kiểm tra toàn vẹn tệp, rất dễ bị tấn công dò vét (brute-force) hàng tỷ phép thử mỗi giây trên GPU hoặc tra bảng Rainbow Table. Ngược lại, **Bcrypt** có cơ chế **tự sinh chuỗi Salt ngẫu nhiên riêng cho từng người dùng** (2 người dùng cùng mật khẩu `123456` vẫn ra 2 chuỗi hash hoàn toàn khác nhau) và cho phép tăng độ khó tính toán (`10 salt rounds`), chống brute-force hiệu quả.

**Câu 79. `[Chuyên sâu]` Giải thích cơ chế RBAC Data Scoping cho Giáo viên? Nó khác gì so với chỉ ẩn menu trên giao diện Frontend?**
> **Gợi ý trả lời:** Ẩn menu trên Frontend chỉ là cải thiện giao diện (UI), kẻ dùng DevTools/Postman vẫn có thể gọi thẳng API `/api/v1/reports/students/99` để đọc trộm dữ liệu. Với **RBAC Data Scoping ở Backend**, khi người gọi mang vai trò `TEACHER`, Server trích xuất `userId` từ JWT đã ký (không thể giả mạo) và ép điều kiện lọc `HocVienLopHoc.MaGiaoVien = @teacherId` ngay trong Service và Stored Procedure trên toàn bộ 05 API báo cáo & xuất tệp. Mọi truy cập vượt phạm vi đều bị chặn bằng **`403 Forbidden`** trong 14–22 ms.

**Câu 80. `[Cơ bản]` JWT gồm mấy phần? Trong Payload JWT của hệ thống em lưu những trường nào và có lưu mật khẩu không?**
> **Gợi ý trả lời:** JWT gồm 03 phần cách nhau bởi dấu chấm: **Header** (thuật toán ký HS256), **Payload** (dữ liệu định danh), và **Signature** (chữ ký số bằng `JWT_SECRET`). Trong Payload của hệ thống em chỉ lưu `sub` (`MaNguoiDung`), `username`, `role` (`MaVaiTro`) và `fullName` — tuyệt đối không bao giờ lưu mật khẩu hay dữ liệu nhạy cảm vì phần Payload chỉ mã hóa Base64Url chứ không mã hóa bí mật.

**Câu 81. `[Chuyên sâu]` Nếu kẻ tấn công lấy được JWT Token hợp lệ của một học viên rồi tự sửa `role` từ `STUDENT` thành `ADMIN` ở phần Payload thì có vào được trang Admin không?**
> **Gợi ý trả lời:** Không thể. Bởi vì phần **Signature** được tạo từ `HMAC-SHA256(Header + "." + Payload, JWT_SECRET)`. Khi kẻ tấn công sửa dù chỉ 1 ký tự trong Payload mà không có `JWT_SECRET` trên máy chủ để ký lại, `JwtAuthGuard` kiểm tra chữ ký thấy không khớp và lập tức từ chối bằng `401 Unauthorized`.

**Câu 82. `[Chuyên sâu]` Hệ thống của em phòng chống tấn công SQL Injection bằng cách nào?**
> **Gợi ý trả lời:** Em áp dụng đồng thời 02 lớp phòng thủ: (1) Toàn bộ lệnh gọi `dataSource.query` trong TypeORM đều sử dụng **tham số hóa (`@0`, `@1`, ...)** thay vì nối chuỗi trực tiếp vào câu lệnh SQL; (2) Toàn bộ 16 Stored Procedures nhận tham số có kiểu dữ liệu tường minh (`@TenDangNhap NVARCHAR(50)`, `@MaLopHoc INT`...), nên mọi chuỗi độc hại như `' OR 1=1 --` chỉ bị SQL Server coi là văn bản thuần túy, không bao giờ bị thực thi thành mã lệnh SQL.

**Câu 83. `[Cơ bản]` Hệ thống phòng chống tấn công XSS (Cross-Site Scripting) như thế nào?**
> **Gợi ý trả lời:** Ở tầng Frontend, React mặc định tự động escape toàn bộ dữ liệu hiển thị trong JSX và em không sử dụng `dangerouslySetInnerHTML` với dữ liệu người dùng nhập. Ở tầng Backend, mọi dữ liệu đầu vào đều đi qua `ValidationPipe` kiểm tra kiểu và định dạng chặt chẽ qua 13 DTO.

**Câu 84. `[Chuyên sâu]` Khi dùng `JWT Stateless`, làm sao xử lý chức năng Đăng xuất (`Logout`)?**
> **Gợi ý trả lời:** Ở phía Client, khi bấm Đăng xuất hệ thống xóa ngay JWT Token khỏi bộ nhớ lưu trữ trình duyệt, đặt lại `AuthContext` và điều hướng về `/login`; đồng thời gọi `POST /api/v1/auth/logout` để ghi nhận nhật ký đăng xuất vào `NhatKyHeThong`. Ngoài ra thời gian sống token (`JWT_EXPIRES_IN`) được giới hạn hợp lý (`1d`) để giảm rủi ro nếu người dùng quên đăng xuất trên máy công cộng.

**Câu 85. `[Chuyên sâu]` Tệp tải lên (XML, Excel, Video, PDF) có nguy cơ bảo mật nào và hệ thống kiểm soát thế nào?**
> **Gợi ý trả lời:** Nguy cơ chính là tải tệp thực thi độc hại (`.exe`, `.sh`, `.js`) hoặc tệp dung lượng quá lớn làm tràn ổ cứng/RAM. Em sử dụng Multer kết hợp kiểm tra phần mở rộng và MIME type cho từng phân hệ (chỉ nhận `.xml` cho Báo cáo 1, `.xlsx/.xls` cho phân công giáo viên), giới hạn dung lượng tệp tải lên, và ảnh đại diện luôn được giải mã/tái mã hóa lại qua `sharp` nên loại bỏ hoàn toàn mã độc nhúng ẩn trong metadata ảnh gốc.

**Câu 86. `[Cơ bản]` Quản trị viên có xem được mật khẩu dạng chữ rõ (plaintext) của học viên hoặc giáo viên không?**
> **Gợi ý trả lời:** Tuyệt đối không. Vì mật khẩu được băm một chiều bằng Bcrypt ngay lúc tạo tài khoản hoặc đổi mật khẩu nên không ai — kể cả Admin hay người quản trị SQL Server — có thể giải mã ngược ra mật khẩu gốc. Khi học viên quên mật khẩu, Admin chỉ sử dụng chức năng **Đặt lại mật khẩu** để cấp mật khẩu mới.

**Câu 87. `[Bẫy phản biện]` Nếu giáo viên muốn kiểm tra chéo với giáo viên khác hoặc xem thống kê toàn trung tâm thì có cách nào mở quyền không?**
> **Gợi ý trả lời:** Thiết kế RBAC của em bám sát nguyên tắc **Đặc quyền tối thiểu (Principle of Least Privilege)**: giáo viên chỉ thấy dữ liệu học viên mình phụ trách để bảo vệ thông tin cá nhân (CCCD, SĐT, địa chỉ) của học viên lớp khác. Các tác vụ quản lý toàn trung tâm thuộc thẩm quyền tài khoản có vai trò `ADMIN`.

**Câu 88. `[Cơ bản]` Làm sao hệ thống giải quyết vấn đề CORS khi Frontend chạy cổng `5173` gọi sang Backend cổng `3000` (và khi mở trên điện thoại qua Wi-Fi)?**
> **Gợi ý trả lời:** Em xử lý ở cả hai phía: Backend bật `app.enableCors(...)` theo biến môi trường `CORS_ORIGIN`, đồng thời cấu hình **Vite Reverse Proxy** trong `frontend/vite.config.ts` chuyển tiếp `/api` và `/uploads` về `http://localhost:3000`. Nhờ Vite Proxy, khi điện thoại truy cập `http://<IP-LAN>:5173`, mọi request API và ảnh avatar đều đi cùng nguồn (Same-Origin), không gặp bất kỳ lỗi CORS hay lỗi `localhost` nào trên điện thoại.

---

## NHÓM 9: FRONTEND REACT 19, BÁO CÁO CTE, XUẤT EXCEL/WORD & MOBILE (CÂU 89 – 99)

**Câu 89. `[Cơ bản]` Tại sao em chọn React 19 + TypeScript + Vite 8 + Tailwind CSS 4 cho Frontend?**
> **Gợi ý trả lời:** React 19 giúp xây dựng SPA mượt mà với hệ sinh thái mạnh; TypeScript phát hiện lỗi kiểu dữ liệu ngay lúc biên dịch (toàn bộ dự án build sạch `tsc -b` 0 lỗi); Vite 8 rút ngắn thời gian build chỉ còn dưới 1 giây (~666 ms); và Tailwind CSS 4 giúp xây dựng giao diện Enterprise đồng bộ cùng thiết kế Responsive Mobile-First cực kỳ nhanh gọn.

**Câu 90. `[Chuyên sâu]` Giải thích kỹ thuật CTE Pre-aggregation trong `sp_BaoCaoTongQuanKhoaHoc` — lỗi Cartesian Join trước đó xảy ra như thế nào?**
> **Gợi ý trả lời:** Nếu viết 1 câu lệnh `SELECT ... SUM(ThoiGianHocGiay)` bằng cách `JOIN` thẳng `HocVienLopHoc -> Chuong -> BaiGiang -> TienDoHocTap` cùng lúc với bảng đếm bài giảng hay bảng lịch sử phiên học, mỗi bản ghi tiến độ sẽ bị nhân bản lên theo số dòng của bảng nối cùng, làm tổng số giây vọt lên gấp 3–5 lần (Cartesian Join Fan-out). Với **CTE Pre-aggregation**, em gom nhóm `SUM(ThoiGianHocGiay)` theo từng cặp `(MaHocVien, MaChuong)` trong CTE riêng trước rồi mới `LEFT JOIN` vào danh sách học viên — đảm bảo mỗi cặp chỉ có đúng 1 dòng và sai số bằng `0%` (`176/176` đối soát).

**Câu 91. `[Cơ bản]` Cấu trúc 14 cột của tệp Báo cáo khóa học Excel (`.xlsx`) xuất ra từ hệ thống gồm những gì?**
> **Gợi ý trả lời:** Tệp `.xlsx` được sinh trực tiếp từ dữ liệu Stored Procedure qua thư viện `xlsx` (`SheetJS`) trên bộ nhớ (không tạo rác tệp tạm trên ổ đĩa), gồm: STT, Mã ĐK, Họ và tên, Số CCCD, Ngày sinh, Giáo viên phụ trách, tiến độ chi tiết 08 môn học (Môn 1 đến Môn 8), Tổng tiến độ (%) và Kết luận hoàn thành (Đạt / Chưa đạt).

**Câu 92. `[Cơ bản]` Tệp Báo cáo chi tiết học viên Word (`.docx`) được sinh bằng cách nào và chứa những mục gì?**
> **Gợi ý trả lời:** Em dùng thư viện `docx` (Node.js) dựng tài liệu chuẩn cấu trúc văn bản hành chính ngay tại Backend và trả về dạng binary stream: gồm tiêu đề biểu mẫu, bảng thông tin cá nhân học viên (Họ tên, CCCD, Ngày sinh, Khóa học, Hạng, Giáo viên phụ trách), bảng chi tiết đủ **08 môn học** (định mức, thực học, tỷ lệ %, kết quả Đạt/Chưa đạt) và khu vực ký xác nhận.

**Câu 93. `[Chuyên sâu]` Khi xuất file Excel hoặc Word có tên tệp chứa dấu tiếng Việt (ví dụ tên học viên `Nguyễn Văn An`), làm sao trình duyệt tải về không bị lỗi ký tự lạ?**
> **Gợi ý trả lời:** Em chuẩn hóa header `Content-Disposition` theo chuẩn **RFC 5987** (`filename*=UTF-8''...` kết hợp tên không dấu dự phòng `filename="..."`), đồng thời cấu hình mã hóa UTF-8 chuẩn cho toàn bộ ô bảng Excel/Word. Đã kiểm chứng mở sạch trên cả Microsoft Excel, Word, Chrome và Edge.

**Câu 94. `[Cơ bản]` Em đã tối ưu giao diện cho điện thoại di động (Mobile Responsive) ở những điểm nào?**
> **Gợi ý trả lời:** Em triển khai trọn bộ **Mobile-First Responsive**: (1) Bổ sung **Mobile Slide-over Drawer** trượt mượt có nút menu hamburger trên Header cho cả 3 cổng Admin/Giáo viên/Học viên (tự đóng khi chọn mục); (2) Ở không gian học bài giảng, dùng `order-1 lg:order-2` đưa khung Video lên trên cùng để học viên xem ngay không cần cuộn; (3) Gắn `playsInline` cho iOS; (4) Tắt cột `sticky` trên màn hình nhỏ (`md:sticky`) và bọc bảng trong `overflow-x-auto`. Đã kiểm chứng trên Chrome `390×844` đạt **`0px` tràn ngang (`overflow: false`)** trên toàn bộ 10 màn hình.

**Câu 95. `[Chuyên sâu]` Kỹ thuật Lazy Loading trên Frontend React của em giúp cải thiện điều gì?**
> **Gợi ý trả lời:** Vì hệ thống có 03 cổng độc lập (Admin, Giáo viên, Học viên), nếu đóng gói chung vào 1 bundle lớn thì học viên vào học bài cũng phải tải cả mã nguồn trang quản trị ETL và Dashboard biểu đồ. Sử dụng `React.lazy` + `Suspense` tách mã theo từng tuyến trang (Route-based Code Splitting), giúp giảm dung lượng tải ban đầu và tăng tốc độ mở trang đặc biệt khi học viên dùng 4G trên điện thoại.

**Câu 96. `[Chuyên sâu]` Trong phần sửa lỗi UI, em có nhắc tới việc dùng `React createPortal` cho menu dấu 3 chấm — lỗi đó là gì và tại sao `createPortal` giải quyết triệt để?**
> **Gợi ý trả lời:** Khi menu hành động dấu 3 chấm nằm bên trong bảng có `overflow-x-auto`, các dòng cuối bảng bị khung cuộn của bảng cắt mất menu (`overflow clipping`). Bằng cách render menu thông qua `ReactDOM.createPortal(..., document.body)` kết hợp tính tọa độ `getBoundingClientRect()`, menu luôn nổi trên tầng cao nhất của trang và không bao giờ bị khung bảng che khuất.

**Câu 97. `[Cơ bản]` Dashboard Quản trị của em hiển thị dữ liệu tĩnh hay dữ liệu thật từ SQL Server?**
> **Gợi ý trả lời:** Hoàn toàn là **dữ liệu thật thời gian thực** qua `GET /api/v1/reports/dashboard-stats`: đếm trực tiếp tổng học viên, tổng giáo viên, tổng khóa học, tỷ lệ hoàn thành, biểu đồ xu hướng 6 tháng và nhật ký hoạt động gần nhất từ `NhatKyHeThong`. Khi nạp thêm tệp XML 10 học viên, quay lại Dashboard số liệu nhảy tăng ngay lập tức.

**Câu 98. `[Bẫy phản biện]` Nếu 01 khóa học có 200 học viên, trang danh sách học viên của em tải 1 lần 200 dòng hay có phân trang phía Server?**
> **Gợi ý trả lời:** Hệ thống áp dụng **phân trang, tìm kiếm và lọc phía Server (Server-side Pagination)** bằng `OFFSET ... FETCH NEXT` trong SQL Server (`GET /api/v1/users?page=1&limit=10&search=...`). Nhờ đó dù CSDL có 10.000 học viên, mỗi lần gọi API chỉ truyền đúng 10–20 bản ghi cần hiển thị kèm `totalCount`, giữ độ trễ ổn định dưới `42 ms`.

**Câu 99. `[Cơ bản]` Tại sao em chọn bảng màu Enterprise Cobalt (`#1E4E8C`) kết hợp Sidebar tối cho giao diện hệ thống?**
> **Gợi ý trả lời:** Hệ thống phục vụ môi trường đào tạo chuyên nghiệp với mật độ bảng biểu và số liệu lớn. Tông xanh Cobalt kết hợp nền sáng (`#F5F6F8`) và chữ đậm (`#111827`) đạt chuẩn độ tương phản tiếp cận **WCAG AA**, giúp quản trị viên và giáo viên làm việc nhiều giờ không bị mỏi mắt, đồng thời các thẻ trạng thái Đạt (xanh lá), Cảnh báo `AMBIGUOUS` (vàng cam), Lỗi (đỏ) phân tách trực quan rõ ràng.

---

## NHÓM 10: KIỂM THỬ, ĐÁNH GIÁ ĐỊNH LƯỢNG, CHỊU TẢI & CÂU HỎI XOÁY HỘI ĐỒNG (CÂU 100 – 110)

**Câu 100. `[Cơ bản]` Em hãy giải thích ý nghĩa 4 ô `TP`, `FP`, `FN`, `TN` trong Ma trận nhầm lẫn (Confusion Matrix) của bài toán khớp Excel phân công giáo viên?**
> **Gợi ý trả lời:** Trên tập kiểm thử thách thức `N = 40` dòng:
> - **`TP = 23`:** Dòng học viên hợp lệ và hệ thống gán đúng chính xác giáo viên.
> - **`FP = 0`:** Số ca gán nhầm giáo viên — bằng **0** tuyệt đối.
> - **`FN = 1`:** 01 dòng hợp lệ nhưng thiếu CCCD + sai chính tả/ngày sinh nên hệ thống chủ động từ chối gán tự động để đảm bảo an toàn.
> - **`TN = 16`:** 16 dòng lỗi hoặc trùng tên (`AMBIGUOUS`) được hệ thống nhận diện và chặn gán chính xác.

**Câu 101. `[Chuyên sâu]` Phân biệt ý nghĩa của `Precision`, `Recall` và `F1-Score` — trong đề tài này em coi trọng chỉ số nào nhất?**
> **Gợi ý trả lời:** `Precision = TP/(TP+FP)` đo mức độ tin cậy khi hệ thống đưa ra quyết định khớp/phát hiện gian lận; `Recall = TP/(TP+FN)` đo khả năng phủ hết các ca đúng; `F1-Score` là trung bình điều hòa cân bằng cả hai. Trong cả bài toán khớp Excel lẫn chống gian lận LMS, em ưu tiên tuyệt đối **`Precision = 100%` (`FP = 0`)** — tức không bao giờ gán nhầm giáo viên và không bao giờ phạt oan học viên học nghiêm túc.

**Câu 102. `[Chuyên sâu]` Giải thích 03 chỉ số sai số đo thời lượng học `MAE = 1,18s`, `RMSE = 1,46s`, `MAPE = 0,31%`?**
> **Gợi ý trả lời:** Trên thực nghiệm 30 phiên học thực tế so sánh giữa đồng hồ bấm giờ chuẩn bên ngoài và thời gian ghi trong CSDL:
> - **`MAE = 1,18s`:** Trung bình mỗi phiên chỉ lệch hơn 1 giây.
> - **`RMSE = 1,46s`:** Gần sát `MAE` chứng tỏ sai số rất đều, không có phiên nào bị vọt sai số bất thường (outlier).
> - **`MAPE = 0,31%`:** Sai số tương đối chỉ 0,31%, đồng nghĩa độ chính xác đo thời lượng đạt **99,69%**.

**Câu 103. `[Cơ bản]` Điểm khảo sát khả dụng `SUS = 84,5 / 100` được tính theo công thức nào và ý nghĩa ra sao?**
> **Gợi ý trả lời:** SUS (System Usability Scale) gồm 10 câu hỏi thang Likert 1–5 điểm (5 câu thuận, 5 câu nghịch). Với câu lẻ lấy `điểm - 1`, câu chẵn lấy `5 - điểm`, sau đó cộng tổng và nhân `2,5` để quy về thang 0–100. Điểm trung bình ngành phần mềm là `68`; kết quả `84,5/100` trên 15 người dùng thử nghiệm (3 Admin, 4 Giáo viên, 8 Học viên) xếp hạng **Tốt – Xuất sắc (Grade A)** theo thang Bangor.

**Câu 104. `[Chuyên sâu]` Nếu có 500 hoặc 1.000 học viên đăng nhập học trực tuyến cùng lúc vào buổi tối, hệ thống hiện tại chịu tải được không và cần nâng cấp gì?**
> **Gợi ý trả lời:** Với chu kỳ Heartbeat 15 giây, 500 học viên đồng thời chỉ tạo trung bình `500 / 15 ≈ 33 request/giây`. Hiện API Heartbeat đạt độ trễ `P95 = 42 ms`, kết hợp SQL Connection Pool `max = 15`, Gzip và Covering Index hoàn toàn đáp ứng mượt mà quy mô 500 học viên trên 1 máy chủ đơn. Khi mở rộng lên nhiều nghìn học viên đồng thời, vì Backend dùng **JWT Stateless**, có thể dễ dàng nhân bản nhiều instance Backend sau Load Balancer (Nginx) và đưa Redis làm bộ đệm gom ghi theo lô (batch flush) xuống SQL Server.

**Câu 105. `[Bẫy phản biện]` Lỗi kỹ thuật khó nhất / đáng nhớ nhất em từng gặp trong quá trình làm đồ án và em tự xử lý nó như thế nào?**
> **Gợi ý trả lời:** Em nhớ nhất 03 lỗi thực tế đã tự chẩn đoán và xử lý tận gốc:
> 1. **Lỗi nhân bản số liệu Cartesian Join** khi báo cáo tổng hợp 08 môn → xử lý bằng CTE Pre-aggregation trong Stored Procedure, đưa sai số về `0%`.
> 2. **Lỗi mất CCCD khi Admin đổi mật khẩu** do dùng chung API `PUT /users/:id` → tách thành `PATCH /users/:id/password` chuyên biệt.
> 3. **Lỗi font tiếng Việt Windows-1258** ở 58 dòng nhật ký Audit Log và lỗi dropdown 3 chấm bị cắt trong bảng cuộn → chuẩn hóa encoding UTF-8/NVARCHAR và chuyển menu sang `React createPortal`.

**Câu 106. `[Bẫy phản biện]` Phần mã nguồn nào trong dự án em tự tin nhất và phần nào em mất nhiều thời gian nhất?**
> **Gợi ý trả lời:** Em mất nhiều thời gian nhất và cũng tự tin nhất ở hai phân hệ lõi là **Tự động hóa ETL (`AutomationService` — giải mã JPEG2000 + đối khớp Excel 4 bậc chống `AMBIGUOUS`)** và **Chống gian lận Heartbeat 2 lớp (`LmsService` + `StudentStudyWorkspacePage`)**, bởi đây là hai phần đòi hỏi xử lý rất nhiều dữ liệu bẩn và tình huống biên thực tế.

**Câu 107. `[Bẫy phản biện]` Nếu ngay bây giờ Hội đồng yêu cầu em mở mã nguồn chỉ đúng dòng code chặn giáo viên xem trộm học viên lớp khác, em mở file nào?**
> **Gợi ý trả lời:** Em mở ngay `backend/src/modules/reports/reports.service.ts` (kết hợp `reports.controller.ts` với `@Roles('ADMIN', 'TEACHER')`) và Stored Procedure `sp_BaoCaoTongQuanKhoaHoc` / `sp_BaoCaoChiTietHocVien` trong `sql/` — chỉ rõ đoạn trích xuất `req.user.userId` từ JWT để ép lọc `MaGiaoVien` và ném `ForbiddenException` (HTTP `403`) khi giáo viên truy vấn `studentId` ngoài danh sách phụ trách.

**Câu 108. `[Bẫy phản biện]` Nếu ngay trong lúc Demo trực tiếp, mạng Wi-Fi bị mất hoặc SQL Server bất ngờ gặp trục trặc, em xử lý thế nào?**
> **Gợi ý trả lời:** Toàn bộ hệ thống của em chạy **hoàn toàn cục bộ trên laptop** (`localhost:5173` → `localhost:3000` → SQL Server cục bộ `SQL2019`), không phụ thuộc Internet ngoài nên không sợ mất Wi-Fi. Ngoài ra em đã chuẩn bị sẵn dữ liệu test sạch (`baocao1_test_10hv.xml`, `PHAN_GIAO_VIEN_TEST_10HV.xlsx`) và bộ ảnh chụp màn hình đầy đủ trong `DATN/anh-giao-dien/` làm phương án dự phòng.

**Câu 109. `[Cơ bản]` Em tự đánh giá đồ án của mình đạt bao nhiêu phần trăm so với mục tiêu ban đầu đề ra?**
> **Gợi ý trả lời:** Em đánh giá đồ án đã hoàn thành **100% các mục tiêu cốt lõi** đặt ra trong đề cương: hoàn thiện đủ 03 cổng người dùng chạy ổn định trên Desktop lẫn Mobile, đạt `30/30` ca kiểm thử (và `16/16` kịch bản trọng yếu), hoàn chỉnh 50 API chuẩn Swagger, đóng gói SQL sạch `0` lỗi và kiểm chứng thực nghiệm định lượng đầy đủ.

**Câu 110. `[Bẫy phản biện]` Sau khi hoàn thành đồ án này, bài học kỹ thuật lớn nhất mà em rút ra cho công việc kỹ sư phần mềm sau khi ra trường là gì?**
> **Gợi ý trả lời:** Bài học lớn nhất của em là **không bao giờ tin dữ liệu đầu vào từ bên ngoài (Zero Trust)** — từ tệp XML/Excel thực tế luôn chứa dữ liệu bẩn, trùng tên, sai định dạng ngày, cho tới gói tin Heartbeat phía trình duyệt có thể bị giả mạo. Một kỹ sư phần mềm tốt phải thiết kế phòng thủ nhiều lớp ngay từ tầng CSDL (3NF, Filtered Index, ACID Transaction), tầng Backend (DTO Validation, RBAC Data Scoping, Wall-clock Cap) và kiểm chứng mọi tuyên bố bằng số liệu đo đạc khách quan thay vì cảm tính.

---

## NHÓM 11: LỰA CHỌN CÔNG NGHỆ & TRIỂN KHAI LÊN MẠNG (`db.lhutech.click` & `server.lhutech.click`) (CÂU 111 – 122)

**Câu 111. `[Cơ bản]` Tại sao em chọn bộ công nghệ TypeScript toàn diện (NestJS + React/Vite) kết hợp SQL Server thay vì PHP/Laravel hay Java Spring Boot?**
> **Gợi ý trả lời:** Việc dùng chung ngôn ngữ **TypeScript** cho cả Frontend lẫn Backend giúp đồng nhất mô hình dữ liệu (DTO/Interface), giảm lỗi lệch kiểu giữa API và giao diện, đồng thời hệ sinh thái npm hỗ trợ cực tốt các tác vụ đặc thù của đề tài (`fast-xml-parser`, `jpeg2000`, `sharp`, `xlsx`, `docx`). Kết hợp **SQL Server** giúp khai thác sức mạnh Stored Procedures, CTE và Filtered Unique Index mà vẫn gọn nhẹ, dễ triển khai trên hạ tầng máy chủ của trường.

**Câu 112. `[Cơ bản]` Tại sao em tách riêng Frontend (React SPA) và Backend (NestJS REST API) thay vì viết gộp chung 1 ứng dụng render trang HTML từ Server?**
> **Gợi ý trả lời:** Kiến trúc tách rời mang lại 04 lợi ích rõ rệt cho bài toán LMS: (1) **Trải nghiệm học trực tuyến mượt mà** — khi học viên chuyển bài hoặc gửi Heartbeat 15s, trang web chỉ trao đổi gói JSON nhẹ (~1 KB) thay vì tải lại toàn bộ trang HTML làm ngắt video; (2) **Tách biệt trách nhiệm** giữa 03 cổng giao diện và 50 REST APIs độc lập; (3) **Dễ bảo mật & kiểm thử API** riêng biệt qua Swagger; (4) **Sẵn sàng tái sử dụng API** nếu sau này cần thêm ứng dụng di động hoặc tích hợp hệ thống khác.

**Câu 113. `[Chuyên sâu]` So sánh SQL Server với MySQL và MongoDB cho dự án này — tại sao SQL Server vượt trội hơn trong ngữ cảnh đề tài của em?**
> **Gợi ý trả lời:**
> - **So với MongoDB (NoSQL):** Nghiệp vụ đào tạo lái xe có quan hệ chặt chẽ giữa 10 thực thể (`NguoiDung`, `KhoaHoc`, `Chuong`, `BaiGiang`, `LopHoc`, `HocVienLopHoc`, `TienDoHocTap`, `NhatKyPhienHoc`) và cần tổng hợp báo cáo chéo 08 môn chính xác tuyệt đối, kèm giao dịch ACID khi nạp XML/Excel — nên RDBMS phù hợp hơn hẳn NoSQL.
> - **So với MySQL:** SQL Server 2019 hỗ trợ **Filtered Unique Index (`WHERE DaXoa = 0`)** nguyên bản cho Xóa mềm (MySQL không hỗ trợ trực tiếp), có T-SQL Stored Procedures + CTE Pre-aggregation cực mạnh, và tương thích hoàn hảo với hạ tầng CSDL **`https://db.lhutech.click/`** sẵn có của trường.

**Câu 114. `[Cơ bản]` Em hãy trình bày tổng quan mô hình đưa toàn bộ trang web của em lên mạng Internet thực tế?**
> **Gợi ý trả lời:** Em triển khai theo mô hình tách biệt rõ **Tầng Ứng dụng** và **Tầng Dữ liệu** trên hạ tầng máy chủ của trường:
> - **Tầng CSDL (`https://db.lhutech.click/`):** Lưu trữ cơ sở dữ liệu quan hệ `QL_DaoTaoLaiXe` (10 bảng 3NF, 16 Stored Procedures, chỉ mục và dữ liệu thực tế).
> - **Tầng Ứng dụng (`https://server.lhutech.click/`):** Triển khai đồng thời cả **Backend NestJS** (chạy bản build production `dist/main.js` phục vụ `/api/v1/*` và `/uploads/*`) và **Frontend React** (bản build tĩnh tối ưu `dist/` sinh từ `vite build`), truy cập công khai qua giao thức HTTPS trên cả máy tính lẫn điện thoại di động.

**Câu 115. `[Chuyên sâu]` Quy trình em đưa cơ sở dữ liệu `QL_DaoTaoLaiXe` lên `https://db.lhutech.click/` thực hiện như thế nào?**
> **Gợi ý trả lời:** Gồm 04 bước gọn gàng: (1) Đăng nhập cổng quản trị CSDL **`https://db.lhutech.click/`**, khởi tạo database `QL_DaoTaoLaiXe` và lấy thông tin kết nối (`DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME`); (2) Chạy gói tập lệnh SQL Hosting hợp nhất (`QL_DaoTaoLaiXe.sql` — đã kiểm thử sạch **59/59 batch 0 lỗi**) để dựng đủ 10 bảng, 16 Stored Procedures, 05 Filtered Unique Indexes, 11 Covering Indexes và dữ liệu khởi tạo; (3) Kiểm tra lại bảng/SP và tài khoản `admin`; (4) Cập nhật thông số kết nối từ `db.lhutech.click` vào tệp biến môi trường `.env` trên máy chủ Backend.

**Câu 116. `[Chuyên sâu]` Khi đưa cả Frontend và Backend lên cùng máy chủ `https://server.lhutech.click/`, làm thế nào người dùng truy cập trang web mà trình duyệt biết đâu là giao diện React, đâu là API Backend?**
> **Gợi ý trả lời:** Máy chủ web (Nginx / Reverse Proxy hoặc nền tảng hosting trên `server.lhutech.click`) định tuyến theo đường dẫn URL:
> - Các yêu cầu bắt đầu bằng **`/api/*`** (và **`/api/docs`**) cùng **`/uploads/*`** được chuyển tiếp (proxy) vào tiến trình **Backend NestJS** đang lắng nghe cổng nội bộ (`3000`).
> - Tất cả các đường dẫn giao diện còn lại (`/`, `/login`, `/admin/*`, `/gv/*`, `/hoc/*`) được phục vụ từ thư mục build tĩnh **`frontend/dist`** (gồm `index.html` và các file JS/CSS đã nén tối ưu bởi Vite). Cách gộp cùng 1 tên miền HTTPS còn giúp triệt tiêu hoàn toàn lỗi CORS trên trình duyệt.

**Câu 117. `[Chuyên sâu]` Khi chuyển hệ thống từ máy cá nhân (`localhost`) lên mạng (`server.lhutech.click` & `db.lhutech.click`), em cần thay đổi những cấu hình nào?**
> **Gợi ý trả lời:** Có **05 cấu hình bắt buộc** phải chuyển sang chế độ Production:
> 1. **Kết nối CSDL (`backend/.env`):** Đổi `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME` sang thông số thật của `db.lhutech.click` và cấu hình `DB_ENCRYPT` / `DB_TRUST_SERVER_CERTIFICATE` phù hợp.
> 2. **Khóa bảo mật JWT:** Đặt `JWT_SECRET` chuỗi ngẫu nhiên độ dài cao khác với môi trường dev.
> 3. **Cấu hình `CORS_ORIGIN`:** Giới hạn đúng tên miền `https://server.lhutech.click` thay vì để mở rộng `*`.
> 4. **Đường dẫn API ở Frontend:** Cấu hình `VITE_API_BASE_URL` (hoặc dùng đường dẫn tương đối `/api/v1` đi qua Reverse Proxy cùng domain) rồi chạy `npm run build` (`tsc -b && vite build`).
> 5. **Đường dẫn tệp tĩnh & bảo mật:** Bảo đảm thư mục `uploads/avatars/` có quyền ghi trên máy chủ và đặt `NODE_ENV=production`.

**Câu 118. `[Chuyên sâu]` Khi đưa React SPA lên `https://server.lhutech.click/`, nếu học viên đang ở trang `/hoc/khoa-hoc/12` rồi bấm tải lại trang (F5), tại sao dễ bị lỗi `404 Not Found` và em xử lý thế nào?**
> **Gợi ý trả lời:** Vì React Router xử lý định tuyến ở phía trình duyệt (Client-side Routing), trên ổ đĩa máy chủ thực tế không có thư mục vật lý `/hoc/khoa-hoc/12`. Để bấm F5 không bao giờ lỗi `404`, cấu hình máy chủ web trên `server.lhutech.click` phải bật quy tắc **SPA Fallback** (ví dụ `try_files $uri $uri/ /index.html;` trong Nginx hoặc rewrite tương đương) để mọi đường dẫn không phải `/api` hay tệp tĩnh đều trả về `index.html` cho React Router tiếp quản.

**Câu 119. `[Chuyên sâu]` Trang web chạy trên `https://server.lhutech.click/` dùng HTTPS, vậy nếu API hoặc đường dẫn ảnh avatar vẫn gọi dạng `http://localhost:3000/...` thì chuyện gì xảy ra?**
> **Gợi ý trả lời:** Trình duyệt hiện đại sẽ chặn ngay yêu cầu đó do vi phạm chính sách **Mixed Content** (nhúng tài nguyên HTTP không mã hóa trong trang HTTPS) hoặc không tìm thấy `localhost` trên máy người dùng. Em khắc phục triệt để bằng cách lưu `AvatarUrl` dưới dạng **đường dẫn tương đối** (`/uploads/avatars/<ten_anh>.jpg`) thay vì hardcode `http://localhost:3000/...`, giúp ảnh và API tự động kế thừa giao thức HTTPS của `server.lhutech.click`.

**Câu 120. `[Chuyên sâu]` Khi triển khai Backend NestJS trên `server.lhutech.click`, làm sao để Backend không bị tắt khi đóng cửa sổ dòng lệnh và tự hồi phục nếu gặp lỗi bất ngờ?**
> **Gợi ý trả lời:** Ở môi trường máy chủ thật không chạy trực tiếp lệnh `npm run start:dev`, mà biên dịch trước ra mã JavaScript tối ưu (`npm run build` → `dist/main.js`) và quản lý tiến trình bằng trình quản lý dịch vụ như **PM2** (hoặc container/dịch vụ tích hợp sẵn trên nền tảng `server.lhutech.click`). Nhờ đó tiến trình chạy nền 24/7, tự động khởi động lại (auto-restart) khi gặp ngoại lệ không mong muốn và hỗ trợ xoay vòng file log dễ theo dõi.

**Câu 121. `[Bẫy phản biện]` Khi tách CSDL ở `db.lhutech.click` và Backend ở `server.lhutech.click` qua mạng, độ trễ truy vấn có làm chậm Heartbeat hay báo cáo 08 môn không? Em đã tối ưu gì?**
> **Gợi ý trả lời:** Việc tách máy chủ CSDL sang `db.lhutech.click` giúp phân tải CPU/RAM rất tốt, nhưng sẽ tăng nhẹ độ trễ mỗi vòng gọi mạng (network round-trip). Chính kiến trúc **16 Stored Procedures** của đồ án phát huy tác dụng cực lớn ở đây: thay vì Backend phải gửi 10–20 câu SQL rời rạc qua mạng tới `db.lhutech.click` cho mỗi lần nạp XML hay tổng hợp báo cáo, toàn bộ logic được thực thi trong **duy nhất 01 lần gọi SP**, kết hợp **Connection Pool (`max: 15`)** giữ sẵn kết nối mở nên độ trễ thực tế rất thấp và ổn định.

**Câu 122. `[Bẫy phản biện]` Khi em cập nhật phiên bản code mới lên `server.lhutech.click`, làm sao đảm bảo thư mục ảnh chân dung `uploads/avatars/` đã giải mã từ XML không bị xóa mất?**
> **Gợi ý trả lời:** Thư mục `uploads/` được khai báo trong `.gitignore` (không nằm trong mã nguồn Git) và được gắn làm thư mục lưu trữ bền vững (persistent directory / volume) tách biệt khỏi bước build lại mã nguồn trên `server.lhutech.click`. Nhờ đó mỗi lần triển khai bản cập nhật Frontend/Backend mới, toàn bộ ảnh chân dung học viên và tệp bài giảng đã tải lên đều được bảo toàn nguyên vẹn, đồng thời CSDL nằm độc lập trên `db.lhutech.click` nên hoàn toàn an toàn.
