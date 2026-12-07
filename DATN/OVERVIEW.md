# OVERVIEW — Tổng quan đề tài

## 1. Tên đề tài
**Xây dựng Hệ thống Quản lý Đào tạo Lái xe và Học trực tuyến (E-Learning LMS) tích hợp Tự động hóa dữ liệu.**

## 2. Đặt vấn đề (Hiện trạng)
Qua khảo sát thực tế quy trình vận hành đào tạo lý thuyết tại trung tâm đào tạo lái xe (4 phương thức: phỏng vấn cán bộ/giáo viên, quan sát tác nghiệp, phân tích 04 tệp mẫu gốc và khảo sát 20 học viên), quy trình quản lý hiện nay gặp 04 điểm nghẽn chính:

- **Nhập liệu đầu khóa thủ công từ tệp XML:** Tệp `baocao1.xml` chứa thông tin lớp, danh sách học viên và ảnh chân dung nén Base64 JPEG2000; nhập tay tốn 45–60 phút/lớp 30 học viên và dễ sai sót CCCD/ngày sinh.
- **Phân công giáo viên bằng bảng tính Excel rời rạc:** Tệp `PHAN_GIAO_VIEN.xlsx` nhiều trang tính, ngày sinh dạng Excel Serial Date, dễ xảy ra trùng họ tên hoặc tiền tố “Thầy/Cô” gây gán nhầm giáo viên.
- **Không kiểm soát được thời lượng học lý thuyết thực tế:** Khi gửi video rời rạc hoặc dùng công cụ phổ thông, không thể phát hiện học viên chuyển tab trình duyệt “treo giờ” hay tự cộng dồn chính xác thời lượng ở cấp Chương (08 môn chuẩn).
- **Lập báo cáo cuối khóa tốn 2–3 giờ thủ công:** Cộng dồn bằng tay để lập `Báo cáo khóa học.xlsx` (14 cột) và `báo cáo chi tiết học viên.docx` dễ phát sinh sai lệch giữa bảng tổng hợp và hồ sơ từng học viên.

## 3. Mục tiêu
Xây dựng nền tảng ứng dụng web tập trung (hỗ trợ cả máy tính và trình duyệt điện thoại) giải quyết trọn vẹn 06 mục tiêu:

1. Thiết kế **CSDL quan hệ chuẩn hóa 3NF** trên Microsoft SQL Server 2019 (10 bảng, 16 Stored Procedures, Filtered Unique Index, Soft Delete).
2. Xây dựng **Backend RESTful API** theo kiến trúc Modular với NestJS (07 phân hệ, 50 endpoints, tài liệu Swagger OpenAPI 3.0) kèm xác thực JWT & phân quyền RBAC 03 vai trò có giới hạn phạm vi dữ liệu.
3. **Tự động hóa nạp Báo cáo 1 (`.XML`):** tự động tạo lớp thực tế, ánh xạ khung 08 chương theo hạng GPLX (`B1`, `B2`, `C1`), giải mã ảnh chân dung JPEG2000 sang tệp JPEG tĩnh tối ưu và cấp tài khoản hàng loạt bằng số CCCD.
4. **Tự động đối soát & phân công giáo viên từ Excel (`.XLSX`):** hỗ trợ đa trang tính, so khớp 04 tầng ưu tiên (CCCD → Tên + Ngày sinh → SĐT → Tên duy nhất), cô lập trùng tên (`AMBIGUOUS`) trong 01 SQL Transaction.
5. **Không gian học trực tuyến LMS chống gian lận hai lớp:** tính thời lượng cấp Chương (đủ bài & ≥ 80% thời lượng chuẩn), Heartbeat 15 giây kết hợp Page Visibility phía Client và Wall-clock Cap phía Server; tối ưu Responsive Mobile Drawer trên điện thoại.
6. **Báo cáo thời gian thực & Xuất biểu mẫu chuẩn:** Dashboard KPI thực tế, xuất tự động Excel 14 cột và Word `.docx` chi tiết 08 môn với sai số `0%`.

## 4. Phạm vi
- **Trong phạm vi:** Toàn bộ nghiệp vụ quản lý đào tạo và học trực tuyến lý thuyết các hạng GPLX `B1`, `B2`, `C1` (08 chương/môn học chuẩn), 03 cổng người dùng (`ADMIN`, `TEACHER`, `STUDENT`), tự động hóa XML/Excel, xuất Excel/Word và hiển thị Responsive trên trình duyệt di động.
- **Ngoài phạm vi:** Không can thiệp phần cứng giám sát hành trình thực hành (DAT) trên xe tập lái.

## 5. Đối tượng sử dụng (Actors)

| Vai trò | Mã vai trò | Nhiệm vụ và phạm vi quyền hạn |
|---|---|---|
| **Quản trị viên** | `ADMIN` | Toàn quyền quản trị Dashboard, Học viên, Giáo viên, Tài khoản, Khóa học, Khung bài giảng 08 chương, Tự động hóa XML/Excel và toàn bộ Báo cáo. |
| **Giáo viên** | `TEACHER` | Truy cập Cổng Giáo viên (`/gv`), chỉ xem lớp học và nhóm học viên do mình phụ trách, theo dõi tiến độ từng em và xuất báo cáo trong đúng phạm vi được phân công. |
| **Học viên** | `STUDENT` | Truy cập Cổng Học viên (`/hoc`) bằng số CCCD, xem đề cương 08 chương, học video bài giảng trực tuyến, tích lũy giờ học qua Heartbeat 15s và quản lý hồ sơ cá nhân. |

## 6. Điểm nổi bật (Giá trị học thuật & thực tiễn)
- **Tự động hóa ETL trọn gói:** Giải mã ảnh sinh trắc JPEG2000 từ XML sang tệp tĩnh tối ưu (giảm tải CSDL) và khởi tạo toàn bộ lớp/tài khoản trong dưới 0,5 giây.
- **Thuật toán đối soát chống gán nhầm (Precision-first):** Chuẩn hóa tiếng Việt Unicode NFD + đối soát 04 tầng + cô lập `AMBIGUOUS` đạt **Precision = 100%, FP = 0**.
- **Chống gian lận thời lượng hai lớp:** Kết hợp Page Visibility API trên trình duyệt và giới hạn đồng hồ thực tế trên máy chủ (`Wall-clock Cap`), sai số đo thời lượng **MAPE = 0,31%**.
- **Báo cáo không lặp dòng & đa nền tảng:** Dùng CTE Pre-aggregation trên SQL Server (sai số `0%`) và giao diện Responsive Mobile Drawer (`0px overflow` trên `390×844`).
