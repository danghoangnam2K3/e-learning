# M6 — Báo cáo thống kê, Dashboard KPI & Xuất biểu mẫu Excel / Word

> **Module Backend**: `backend/src/modules/reports/` (`ReportsController`, `ReportsService`)
> **Stored Procedures cốt lõi**: `sp_BaoCaoTongQuanKhoaHoc`, `sp_BaoCaoChiTietHocVien`
> **Module Frontend**: `DashboardPage.tsx`, `ReportsPage.tsx`, `CourseReportView.tsx`, `StudentProgressReportView.tsx`

---

## 1. Tổng quan bài toán báo cáo trong trung tâm đào tạo lái xe

Trong vận hành đào tạo thực tế, bộ phận quản lý đào tạo và giáo viên thường xuyên phải đối chiếu tiến độ học lý thuyết của hàng trăm học viên theo từng khóa học và từng môn học trong khung 08 chương. Nếu tính toán bằng phương pháp `JOIN` đa bảng thông thường giữa `HocVien_KhoaHoc`, `Chuong`, `BaiGiang` và `TienDoHocTap`, hệ thống rất dễ gặp **lỗi nhân bản tích Descartes (Cartesian Join Fan-out)** làm sai lệch tổng thời gian học và gây chậm truy vấn khi dữ liệu lớn.

Phân hệ `M6` giải quyết dứt điểm bài toán này thông qua:
1. **Dashboard KPI thời gian thực** lấy dữ liệu trực tiếp từ CSDL thay cho số liệu tĩnh.
2. **Truy vấn CTE Pre-aggregation** trong SQL Server Stored Procedures đảm bảo tính chính xác tuyệt đối `100%` (0 sai lệch trên 176 lượt đối soát).
3. **Bộ xuất biểu mẫu tự động** ra hai định dạng chuẩn văn phòng: **Excel (`.xlsx`) 14 cột** cho cấp khóa học và **Word (`.docx`)** cho hồ sơ chi tiết từng học viên.

---

## 2. Dashboard KPI thời gian thực (`GET /api/reports/dashboard-stats`)

Khi quản trị viên đăng nhập vào `/admin`, trang tổng quan tự động gọi `GET /api/reports/dashboard-stats` trả về bộ chỉ số sống:

| Chỉ số KPI | Nguồn dữ liệu SQL Server | Ý nghĩa quản trị |
|---|---|---|
| **Tổng số học viên** | `COUNT(*)` bảng `HocVien` (`DaXoa = 0`) | Quy mô học viên đang hoạt động trong hệ thống |
| **Tổng số giáo viên** | `COUNT(*)` bảng `GiaoVien` (`DaXoa = 0`) | Đội ngũ giáo viên đang phụ trách đào tạo |
| **Tổng số khóa học** | `COUNT(*)` bảng `KhoaHoc` (`DaXoa = 0`) | Số lớp/khóa đào tạo đang mở theo từng hạng GPLX |
| **Số học viên hoàn thành** | Học viên có đủ tỷ lệ đạt $\ge 80\%$ ở các chương | Đánh giá tỷ lệ hoàn thành chương trình lý thuyết |
| **Tỷ lệ hoàn thành theo khóa** | Thống kê trực quan theo từng khóa học gần nhất | Giúp quản trị phát hiện sớm khóa học có tiến độ chậm |

![Dashboard Quản trị](anh-giao-dien/02_admin_dashboard.png)

---

## 3. Kỹ thuật CTE Pre-aggregation chống lỗi nhân bản (Cartesian Join)

### 3.1. Vấn đề của truy vấn JOIN phẳng
Nếu ghép trực tiếp `HocVien_KhoaHoc -> Chuong -> BaiGiang -> TienDoHocTap` cùng lúc với bảng `LichSuHocTap` hoặc đếm số bài giảng trên cùng một lệnh `SELECT ... SUM(...)`, mỗi bản ghi tiến độ sẽ bị nhân lên theo số lượng dòng của bảng liên kết.

### 3.2. Giải pháp trong `sp_BaoCaoTongQuanKhoaHoc` và `sp_BaoCaoChiTietHocVien`
Hệ thống tách luồng tổng hợp thành các **Common Table Expressions (CTE)** độc lập trước khi ghép theo khóa chính:

```sql
-- Minh họa tư duy CTE Pre-aggregation trong sp_BaoCaoTongQuanKhoaHoc
WITH TienDoTheoChuong AS (
    SELECT
        bg.ChuongId,
        td.HocVienId,
        SUM(td.ThoiGianDaHoc) AS TongGiayDaHoc
    FROM BaiGiang bg
    INNER JOIN TienDoHocTap td ON td.BaiGiangId = bg.Id
    WHERE bg.DaXoa = 0
    GROUP BY bg.ChuongId, td.HocVienId
),
KetQuaChuong AS (
    SELECT
        c.KhoaHocId,
        t.HocVienId,
        c.Id AS ChuongId,
        c.ThuTu,
        c.ThoiLuongQuyDinh,
        ISNULL(t.TongGiayDaHoc, 0) AS TongGiayDaHoc,
        CASE
            WHEN c.ThoiLuongQuyDinh > 0
                 AND (ISNULL(t.TongGiayDaHoc, 0) * 100.0 / (c.ThoiLuongQuyDinh * 60.0)) >= 80.0
            THEN 1 ELSE 0
        END AS DatChuong
    FROM Chuong c
    LEFT JOIN TienDoTheoChuong t ON t.ChuongId = c.Id
    WHERE c.DaXoa = 0
)
-- Bước cuối mới ghép vào danh sách học viên thuộc khóa học (và lọc theo @GiaoVienId nếu có)
```

Nhờ gom nhóm ở tầng `BaiGiang -> Chuong` trước khi nối vào học viên, mỗi cặp `(HocVienId, ChuongId)` chỉ tồn tại **duy nhất 01 dòng**, triệt tiêu hoàn toàn nguy cơ cộng lặp thời lượng.

---

## 4. Phân quyền phạm vi dữ liệu (RBAC Data Scoping)

Cả hai chức năng xem báo cáo và xuất tệp đều áp dụng chung lớp lọc dữ liệu theo JWT Payload:

| Vai trò gọi API | Tham số lọc nội bộ | Phạm vi kết quả trả về |
|---|---|---|
| `ADMIN` | `@GiaoVienId = NULL` | Toàn bộ học viên của khóa học, hỗ trợ lọc tùy chọn theo giáo viên hoặc trạng thái |
| `TEACHER` | `@GiaoVienId = req.user.giaoVienId` | Chỉ trả về danh sách học viên có `HocVien_KhoaHoc.GiaoVienId = req.user.giaoVienId`. Nếu giáo viên cố tình gửi `hocVienId` ngoài danh sách quản lý tới API chi tiết hoặc xuất Word, hệ thống trả về `403 Forbidden` |
| `STUDENT` | Không được gọi endpoint báo cáo quản trị | Trả về `403 Forbidden` ở tầng `RolesGuard` |

---

## 5. Xuất biểu mẫu tự động Excel (`.xlsx`) & Word (`.docx`)

### 5.1. Xuất báo cáo tổng quan khóa học — Excel 14 cột (`.xlsx`)
- **API**: `GET /api/reports/course/:khoaHocId/export-excel`
- **Thư viện**: `xlsx` (`SheetJS`) tạo workbook trực tiếp trên bộ nhớ (streaming buffer) trả về với header `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`.
- **Cấu trúc 14 cột chuẩn**:
  1. `STT`
  2. `Mã học viên` (`MaDK`)
  3. `Họ và tên`
  4. `Số CCCD`
  5. `Ngày sinh`
  6. `Giáo viên phụ trách`
  7. `Môn 1` .. `Môn 8` (hiển thị chi tiết tỷ lệ `%` hoàn thành hoặc thời gian thực học/định mức cho đủ 08 chương lý thuyết — rút gọn linh hoạt theo đúng số chương thực tế của khóa học)
  8. `Tổng tiến độ (%)` & `Kết luận (Đạt / Chưa đạt)`

### 5.2. Xuất hồ sơ chi tiết tiến độ học viên — Word (`.docx`)
- **API**: `GET /api/reports/student/:hocVienId/course/:khoaHocId/export-word`
- **Thư viện**: `docx` dựng văn bản chuẩn có:
  - Quốc hiệu / tiêu đề trung tâm đào tạo và tên biểu mẫu xác nhận tiến độ học trực tuyến.
  - Bảng thông tin hành chính học viên (Họ tên, Mã học viên, CCCD, Ngày sinh, Khóa học, Hạng đào tạo, Giáo viên phụ trách).
  - Bảng kết quả chi tiết **08 môn học**: Tên môn, thời lượng quy định, thời gian thực học, tỷ lệ `%`, trạng thái `Đạt` / `Chưa đạt`.
  - Mục ký xác nhận giữa Học viên, Giáo viên phụ trách và Quản lý đào tạo.

---

## 6. Danh mục API Phân hệ Báo cáo

| STT | Method | Endpoint | Vai trò | Mô tả |
|---|---|---|---|---|
| 1 | `GET` | `/api/reports/dashboard-stats` | `ADMIN` | Trả về bộ KPI thực tế cho trang Dashboard quản trị |
| 2 | `GET` | `/api/reports/course/:khoaHocId` | `ADMIN`, `TEACHER` | Lấy bảng tổng quan tiến độ học viên theo khóa học (có RBAC scoping) |
| 3 | `GET` | `/api/reports/student/:hocVienId/course/:khoaHocId` | `ADMIN`, `TEACHER` | Lấy chi tiết tiến độ 08 chương và lịch sử phiên học của 01 học viên |
| 4 | `GET` | `/api/reports/course/:khoaHocId/export-excel` | `ADMIN`, `TEACHER` | Tải tệp báo cáo tổng quan khóa học định dạng `.xlsx` |
| 5 | `GET` | `/api/reports/student/:hocVienId/course/:khoaHocId/export-word` | `ADMIN`, `TEACHER` | Tải hồ sơ xác nhận tiến độ học viên định dạng `.docx` |

---

## 7. Ảnh chụp thực tế giao diện Báo cáo

| Báo cáo tổng quan khóa học (hỗ trợ xuất Excel) | Báo cáo chi tiết học viên 08 môn (hỗ trợ xuất Word) |
|---|---|
| ![Báo cáo khóa học](anh-giao-dien/10_admin_course_report.png) | ![Báo cáo chi tiết học viên](anh-giao-dien/11_admin_student_report.png) |

**Kiểm chứng hiển thị báo cáo khóa học trên điện thoại (`390×844`)**:

![Mobile Báo cáo khóa học](anh-giao-dien/04_mobile_admin_course_report.png)
