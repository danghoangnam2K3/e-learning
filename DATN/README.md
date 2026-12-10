# Đồ án tốt nghiệp CNTT — Hệ thống Quản lý Đào tạo Lái xe & Học trực tuyến (E-Learning LMS)

> Bộ hồ sơ tài liệu kỹ thuật đầy đủ cho dự án **Hệ thống Quản lý Đào tạo Lái xe & E-Learning (LMS)** (`QL_DaoTaoLaiXe`).
> Tổ chức theo chuẩn **5 bước phân tích (`B1`–`B5`)**, **bộ module kỹ thuật (`M0`–`M9`)**, đặc tả **SRS** và các tài liệu nền.

---

## 1. Kiến trúc & Công nghệ hiện hành

| Hạng mục | Công nghệ triển khai | Ghi chú |
|---|---|---|
| **CSDL** | **Microsoft SQL Server 2019** (`QL_DaoTaoLaiXe`) | 10 bảng chuẩn 3NF, 16 Stored Procedures, 05 Filtered Unique Index |
| **Backend** | **NestJS 10 + TypeScript + TypeORM** (Port `3000`) | 07 modules, 50 RESTful API, OpenAPI/Swagger `/api/docs` |
| **Frontend** | **React 19 + TypeScript + Vite 8 + Tailwind CSS 4** (Port `5173`) | 03 cổng người dùng tách biệt + Responsive Mobile Drawer (`390×844`) |
| **Bảo mật** | **JWT + bcryptjs + RBAC Data Scoping** | Phân quyền chặt cả Endpoint và phạm vi dữ liệu Giáo viên/Học viên |
| **ETL & Biểu mẫu** | `fast-xml-parser`, `jpeg2000`, `sharp`, `xlsx`, `docx` | Tự động nạp Báo cáo 1 `.xml`, phân công `.xlsx`, xuất Excel 14 cột & Word `.docx` |

---

## 2. Cấu trúc thư mục tài liệu `DATN/`

### A. Nhóm tài liệu nền
| File | Nội dung |
|---|---|
| [`OVERVIEW.md`](OVERVIEW.md) | Tổng quan đề tài, đặt vấn đề, mục tiêu, phạm vi, tác nhân và giá trị học thuật |
| [`TECH_STACK.md`](TECH_STACK.md) | Kiến trúc 3 tầng, bảng công nghệ sử dụng, lý do lựa chọn và công cụ phát triển |
| [`DATABASE.md`](DATABASE.md) | Thiết kế CSDL quan hệ `QL_DaoTaoLaiXe`, 10 bảng 3NF, 16 Stored Procedures & ràng buộc |
| [`PLAN.md`](PLAN.md) | Lộ trình triển khai dự án theo 9 giai đoạn (`M0`–`M9`), tiến độ và quản lý rủi ro |
| [`TASKS.md`](TASKS.md) | Checklist công việc chi tiết từng phân hệ (trạng thái hoàn thành thực tế) |
| [`HUONG-DAN-CAI-DAT.md`](HUONG-DAN-CAI-DAT.md) | Hướng dẫn cài đặt, cấu hình `.env`, chạy Backend/Frontend và mở thử trên điện thoại LAN |

### B. Hồ sơ phân tích nghiệp vụ (5 bước & SRS)
| File | Nội dung |
|---|---|
| [`B1-y-tuong-kha-thi.md`](B1-y-tuong-kha-thi.md) | Định hình ý tưởng (4 thành tố), chỉ số đo được `K1`–`K7` và đánh giá khả thi |
| [`B2-actor-behavior.md`](B2-actor-behavior.md) | Bảng tác nhân (`ADMIN`, `TEACHER`, `STUDENT`, `SQL Server`) & ma trận phân định quyền |
| [`B3-user-stories.md`](B3-user-stories.md) | 22 User Stories đầy đủ theo 03 vai trò kèm tiêu chí chấp nhận (Acceptance Criteria) |
| [`B4-user-flow.md`](B4-user-flow.md) | 04 luồng người dùng cốt lõi (Mermaid) kèm điểm rẽ nhánh và vòng lặp lỗi |
| [`B5-module-ipo.md`](B5-module-ipo.md) | Phân tích Input – Process – Output (IPO) cho toàn bộ 07 modules Backend & 50 API |
| [`SRS.md`](SRS.md) | Tài liệu Đặc tả Yêu cầu Phần mềm (Software Requirements Specification — IEEE 830) |

### C. Các module kỹ thuật (`M0`–`M9`)
| Module | File | Nội dung chính |
|---|---|---|
| **M0** | [`M0-phan-tich-thiet-ke.md`](M0-phan-tich-thiet-ke.md) | Khảo sát 04 phương thức, kiến trúc 3 tầng, Use Case, ma trận API & luồng nghiệp vụ |
| **M0** | [`M0-tu-dien-du-lieu.md`](M0-tu-dien-du-lieu.md) | Từ điển dữ liệu đầy đủ 10 bảng trong `QL_DaoTaoLaiXe` |
| **M1** | [`M1-nen-tang-du-an.md`](M1-nen-tang-du-an.md) | Cấu trúc mã nguồn, kết nối SQL Server, Pipes/Filters/Interceptors & Swagger 3.0 |
| **M2** | [`M2-xac-thuc-phan-quyen.md`](M2-xac-thuc-phan-quyen.md) | Xác thực JWT, Bcrypt, Guards, RBAC Data Scoping & đổi mật khẩu độc lập |
| **M3** | [`M3-quan-ly-nguoi-dung-khoa-hoc.md`](M3-quan-ly-nguoi-dung-khoa-hoc.md) | Quản trị Học viên, Giáo viên, Tài khoản, Khóa học & Khung bài giảng 08 chương |
| **M4** | [`M4-tu-dong-hoa-etl-xml-excel.md`](M4-tu-dong-hoa-etl-xml-excel.md) | Tự động hóa ETL: Báo cáo 1 `.xml` (JP2 → JPEG) & Phân công Excel 04 tầng chống `AMBIGUOUS` |
| **M5** | [`M5-hoc-truc-tuyen-lms-heartbeat.md`](M5-hoc-truc-tuyen-lms-heartbeat.md) | Không gian học LMS, Heartbeat 15s, chống gian lận 2 lớp & Responsive Mobile Drawer |
| **M6** | [`M6-bao-cao-thong-ke-xuat-bieu-mau.md`](M6-bao-cao-thong-ke-xuat-bieu-mau.md) | Dashboard KPI thực, CTE Pre-aggregation, xuất Excel 14 cột & Word `.docx` |
| **M8** | [`M8-bang-ca-kiem-thu.md`](M8-bang-ca-kiem-thu.md) | 30 ca kiểm thử chi tiết (chức năng, ETL, LMS, RBAC 403, Responsive `390×844`) |
| **M8** | [`M8-do-hieu-nang.md`](M8-do-hieu-nang.md) | Đo hiệu năng API & đánh giá định lượng (Confusion Matrix, F1, MAE/MAPE, SUS) |
| **M9** | [`M9-bao-cao-bao-ve.md`](M9-bao-cao-bao-ve.md) | Ánh xạ cấu trúc cuốn báo cáo, slide 15 phút, checklist nộp & 15 câu hỏi phản biện |
| **Q&A** | [`Bo_110_Cau_Hoi_Phan_Bien_Hoi_Dong.md`](Bo_110_Cau_Hoi_Phan_Bien_Hoi_Dong.md) | Ngân hàng 122 câu hỏi phản biện Hội đồng chia 11 nhóm (gồm công nghệ & triển khai `lhutech.click`) |

### D. Thư mục tài nguyên đính kèm
- `anh-giao-dien/` — 28 ảnh chụp thực tế màn hình sản phẩm (18 màn hình Desktop + 10 màn hình kiểm chứng Mobile `390×844`).
- `diagrams/` — 10 sơ đồ độ phân giải cao (Kiến trúc tổng thể, Deployment, Use Case, ERD, Lược đồ quan hệ 3NF, Lưu đồ ETL, Lưu đồ Heartbeat, Biểu đồ đánh giá độ chính xác, Ghép 3 màn hình điện thoại).
- `sql/` — Toàn bộ 09 tập lệnh SQL khởi tạo schema, Stored Procedures, seed data và migration.
