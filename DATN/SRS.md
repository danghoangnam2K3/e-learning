# SRS — ĐẶC TẢ YÊU CẦU PHẦN MỀM (SOFTWARE REQUIREMENTS SPECIFICATION)

**Dự án:** Hệ thống Quản lý Đào tạo Lái xe và Học trực tuyến (E-Learning LMS) tích hợp Tự động hóa dữ liệu
**Phiên bản:** 2.0
**Chuẩn áp dụng:** IEEE 830 (rút gọn thực tiễn cho Đồ án Tốt nghiệp CNTT)

---

## 1. Giới thiệu
### 1.1. Mục đích
Tài liệu này mô tả đầy đủ các yêu cầu chức năng, yêu cầu phi chức năng, giao diện ngoài, ràng buộc dữ liệu và tiêu chí kiểm thử của Hệ thống Quản lý Đào tạo Lái xe & E-Learning (`QL_DaoTaoLaiXe`), làm căn cứ thống nhất cho thiết kế, lập trình, kiểm thử và bảo vệ đồ án.

### 1.2. Phạm vi sản phẩm
Hệ thống số hóa toàn bộ quy trình đào tạo lý thuyết lái xe các hạng `B1`, `B2`, `C1` gồm:
- Quản trị tập trung Học viên, Giáo viên, Tài khoản, Khóa học thực tế và Khung bài giảng chuẩn 08 chương.
- Tự động hóa nạp tệp Báo cáo 1 (`.XML`) kèm giải mã ảnh chân dung JPEG2000 và tự động phân công giáo viên từ bảng tính Excel (`.XLSX`) đa trang tính.
- Cổng Giáo viên giám sát lớp và học viên phụ trách theo phạm vi phân quyền chặt.
- Cổng Học viên học trực tuyến với cơ chế Heartbeat 15 giây chống gian lận hai lớp và tương thích trình duyệt điện thoại.
- Tổng hợp Dashboard thời gian thực và xuất biểu mẫu báo cáo chuẩn Excel 14 cột & Word `.docx`.

---

## 2. Mô tả tổng quan
### 2.1. Kiến trúc sản phẩm
- **Tầng trình bày (Client):** React 19 SPA + TypeScript + Tailwind CSS 4 (hỗ trợ Desktop `≥ 1024px` và Mobile Drawer `< 1024px`).
- **Tầng ứng dụng (Server):** NestJS 10 RESTful API (07 modules, 50 endpoints, tài liệu Swagger OpenAPI 3.0 tại `/api/docs`).
- **Tầng dữ liệu (Database & Media):** Microsoft SQL Server 2019 (10 bảng chuẩn 3NF, 16 Stored Procedures) và kho ảnh tĩnh `/uploads/avatars/`.

### 2.2. Nhóm người dùng
1. **Quản trị viên (`ADMIN`):** Quản lý toàn hệ thống, tự động hóa ETL và báo cáo tổng hợp.
2. **Giáo viên (`TEACHER`):** Giám sát tiến độ lớp học và nhóm học viên được phân công.
3. **Học viên (`STUDENT`):** Tự học lý thuyết trực tuyến, tích lũy giờ học theo 08 chương và theo dõi điều kiện hoàn thành.

---

## 3. Yêu cầu chức năng (Functional Requirements)

| Mã FR | Tên yêu cầu | Mô tả tóm tắt | Tham chiếu |
|---|---|---|---|
| `FR-01` | Xác thực JWT & điều hướng 03 vai trò | Đăng nhập 1 cổng chung, băm Bcrypt, điều hướng tự động `/`, `/gv`, `/hoc` | `US-CH-01` |
| `FR-02` | Hồ sơ cá nhân & đổi mật khẩu | Cập nhật ảnh đại diện tĩnh `<= 2MB`, đổi mật khẩu cá nhân | `US-CH-02` |
| `FR-03` | Dashboard KPI thời gian thực | Hiển thị 04 KPI, biểu đồ 06 tháng, tỷ lệ đủ ĐK và Nhật ký hệ thống | `US-AD-01` |
| `FR-04` | Quản lý Người dùng (CRUD + Reset MK) | Tìm kiếm debounce, phân trang server, reset MK độc lập `PATCH`, xóa mềm | `US-AD-02..04` |
| `FR-05` | Quản lý Khóa học & Khung 08 chương | Tách Lớp thực tế và Khung bài giảng mẫu; cấu hình giây chuẩn & % đạt từng chương | `US-AD-05..06` |
| `FR-06` | Tự động hóa nạp Báo cáo 1 `.XML` | Xem trước XML, giải mã ảnh JP2/JPEG, tạo lớp + 32 bài + tài khoản theo CCCD trong SQL Tx | `US-AD-07` |
| `FR-07` | Tự động hóa Phân công GV qua Excel | Đọc đa sheet, chuẩn hóa Unicode NFD, đối soát 04 tầng, cô lập `AMBIGUOUS`, lưu SQL Tx | `US-AD-08` |
| `FR-08` | Báo cáo 14 cột & Xuất Excel / Word | Tổng hợp CTE không lặp dòng; xuất `.xlsx` 14 cột và `.docx` 08 môn sai số `0%` | `US-AD-09..10` |
| `FR-09` | Cổng Giáo viên & Data Scoping | Chỉ truy xuất lớp và học viên được phân công; vượt phạm vi trả `403` | `US-GV-01..05` |
| `FR-10` | Cổng Học viên & Heartbeat 15s | Xem video HTML5/YouTube (`playsInline`), tích lũy cấp Chương, dừng khi rời tab + Wall-clock Cap | `US-HV-01..05` |

---

## 4. Yêu cầu phi chức năng (Non-Functional Requirements)

| Mã NFR | Tiêu chí | Yêu cầu cụ thể & ngưỡng kiểm chứng |
|---|---|---|
| `NFR-01` | **Bảo mật** | Mật khẩu Bcrypt (10 salt rounds); Bearer JWT; 100% SQL tham số hóa; kiểm tra RBAC & Data Scoping tại Backend (`403` khi vượt quyền). |
| `NFR-02` | **Hiệu năng** | Thời gian phản hồi trung bình API tra cứu và Heartbeat `< 150 ms`; nạp XML 10–12 HV `< 500 ms`; xuất Excel/Word `< 350 ms`. |
| `NFR-03` | **Độ chính xác** | Bóc tách XML đạt `100%`; đối soát Excel đạt `Precision = 100%` (`FP = 0`); sai số đo thời lượng Heartbeat `MAPE < 1%`; báo cáo sai lệch `0%`. |
| `NFR-04` | **Toàn vẹn dữ liệu** | CSDL chuẩn 3NF, 05 Filtered Unique Indexes hỗ trợ Soft Delete (`DaXoa = 0/1`), tác vụ hàng loạt bọc trong giao dịch ACID. |
| `NFR-05` | **Đa nền tảng & UI/UX** | Giao diện chuẩn tương phản WCAG AA, điểm khả dụng `SUS >= 80/100`, hiển thị tốt trên Desktop (`1440×900`) và Mobile (`390×844`, `0px overflow`). |

---

## 5. Tài liệu liên kết trong hồ sơ `DATN/`
- Phân tích chi tiết: [`B1-y-tuong-kha-thi.md`](B1-y-tuong-kha-thi.md) → [`B5-module-ipo.md`](B5-module-ipo.md)
- Thiết kế CSDL & Từ điển dữ liệu: [`DATABASE.md`](DATABASE.md), [`M0-tu-dien-du-lieu.md`](M0-tu-dien-du-lieu.md)
- Kiểm thử & Đo lường: [`M8-bang-ca-kiem-thu.md`](M8-bang-ca-kiem-thu.md), [`M8-do-hieu-nang.md`](M8-do-hieu-nang.md)
