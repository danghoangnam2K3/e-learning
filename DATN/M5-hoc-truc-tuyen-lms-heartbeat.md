# M5 — Học trực tuyến (E-Learning LMS), Heartbeat chống gian lận & Giao diện Mobile

> **Module Backend**: `backend/src/modules/learning/` (`LearningController`, `LearningService`)
> **Module Frontend**:
> - Cổng Học viên (`/hoc/*`): `StudentLayout.tsx`, `StudentCoursesPage.tsx`, `StudentCourseDetailPage.tsx`, `StudentStudyWorkspacePage.tsx`
> - Cổng Giáo viên (`/gv/*`): `TeacherLayout.tsx`, `TeacherCoursesPage.tsx`, `TeacherStudentsPage.tsx`
> - Responsive Mobile Drawer dùng chung: `MainLayout.tsx`, `Sidebar.tsx`, `Header.tsx`, `AuthContext.tsx`, `index.css`
> **Lưu đồ tham chiếu**: ![Lưu đồ thuật toán Heartbeat & Chống gian lận](diagrams/diag_05_heartbeat_flow.png)

---

## 1. Phạm vi nghiệp vụ & Tách biệt 03 cổng người dùng

Phân hệ `M5` phục vụ trực tiếp hai nhóm người dùng vận hành hằng ngày là **Học viên (`STUDENT`)** và **Giáo viên (`TEACHER`)**, hoàn toàn tách biệt với giao diện quản trị (`ADMIN`):

| Vai trò | Đường dẫn gốc | Layout riêng | Quyền truy cập dữ liệu |
|---|---|---|---|
| **Học viên** | `/hoc/khoa-hoc`, `/hoc/khoa-hoc/:id`, `/hoc/bai-giang/:id` | `StudentLayout` | Chỉ xem các khóa học mình đã ghi danh (`HocVien_KhoaHoc.HocVienId = user.hocVienId`) và tự tích lũy tiến độ |
| **Giáo viên** | `/gv/khoa-hoc`, `/gv/hoc-vien` | `TeacherLayout` | Chỉ xem danh sách khóa học có học viên được phân công phụ trách và xem/xuất báo cáo trong phạm vi `GiaoVienId = user.giaoVienId` |

Việc tách Layout và Route Guard theo vai trò giúp học viên không bao giờ nhìn thấy menu quản trị hệ thống, đồng thời tối ưu không gian hiển thị cho việc xem video bài giảng và đọc slide trực tuyến.

---

## 2. Mô hình tính tiến độ và quy tắc hoàn thành theo cấp Chương

Thay vì ép buộc học viên phải học từng bài giảng nhỏ với định mức thời gian cứng nhắc, hệ thống tổ chức tính thời lượng theo **08 Chương (Môn học)** của khóa đào tạo:

1. **Tổng thời lượng thực học của Chương**:
   $$\text{ThoiGianDaHoc\_Chuong} = \sum_{b \in \text{Chuong}} \text{TienDoHocTap}(b).\text{ThoiGianDaHoc}$$
2. **Tỷ lệ hoàn thành của Chương**:
   $$\text{TyLeHoanThanh} = \min\!\left(100\%,\ \frac{\text{ThoiGianDaHoc\_Chuong}}{\text{ThoiLuongQuyDinh\_Chuong}} \times 100\%\right)$$
3. **Ngưỡng đạt chuẩn môn học**:
   - Một chương được đánh dấu **Đạt (`HoanThanh = 1`)** khi tỷ lệ hoàn thành $\ge 80\%$ định mức phút quy định của chương đó (ví dụ chương định mức 480 phút sẽ đạt khi tích lũy $\ge 384$ phút = 23.040 giây).
   - Một bài giảng thành phần (`BaiGiang`) cũng được đánh dấu hoàn thành riêng khi đạt đủ ngưỡng quy định của bài giảng đó hoặc khi học viên xem hết nội dung video/tài liệu.
4. **Học linh hoạt không khóa tuần tự**: Học viên có thể chuyển qua lại giữa các bài giảng trong chương, học nhiều phiên trong ngày và hệ thống tự động cộng dồn chính xác từng giây vào bảng `TienDoHocTap`.

---

## 3. Cơ chế Heartbeat 15 giây & Chống gian lận 02 lớp

### 3.1. Kiến trúc bảo vệ đồng bộ Client + Server

Để ngăn chặn các hành vi gian lận phổ biến trên các hệ thống E-Learning (mở nhiều tab treo máy, chuyển sang ứng dụng khác để video tự chạy nền, tua thanh thời gian hoặc dùng công cụ DevTools/Postman gửi giả mạo `thoiGianHocThem` hàng nghìn giây), hệ thống áp dụng **cơ chế kiểm soát 02 lớp**:

#### Lớp 1 — Kiểm soát tại trình duyệt (`StudentStudyWorkspacePage.tsx`)
- **Chu kỳ Heartbeat 15 giây**: Khi bài giảng đang phát video (`isPlaying === true`) hoặc đang xem tài liệu PDF/Slide tích cực, bộ đếm tăng từng giây trên bộ nhớ cục bộ và tự động gọi `POST /api/learning/heartbeat` mỗi `15` giây.
- **Lắng nghe `Page Visibility API` (`document.visibilitychange`) & `window.blur`**:
  - Ngay khi học viên chuyển sang tab trình duyệt khác, thu nhỏ cửa sổ hoặc khóa màn hình điện thoại (`document.hidden === true`), hệ thống **lập tức tạm dừng video**, **dừng bộ đếm tích lũy** và hiển thị cảnh báo trực quan yêu cầu quay lại màn hình học.
- **Tích hợp `navigator.sendBeacon` / Flush khi rời trang**: Khi học viên bấm chuyển bài hoặc đóng tab, số giây lẻ chưa tới chu kỳ 15 giây (ví dụ 8 giây cuối) được gửi bổ sung trước khi hủy phiên để không làm mất thời gian học hợp lệ.

#### Lớp 2 — Hậu kiểm thời gian thực tại Máy chủ (`LearningService.recordHeartbeat`)
Mọi gói tin gửi lên đều bị coi là **không đáng tin cậy (Zero Trust)** và phải đi qua thuật toán giới hạn thời gian thực (`Wall-clock Cap`):

```text
Đầu vào từ Client: { baiGiangId, thoiGianHocThem, viTriVideo }
Dữ liệu từ CSDL:   lastPing = TienDoHocTap.LanCapNhatCuoi (hoặc thời điểm bắt đầu phiên)
Thời điểm máy chủ: now = Server UTC Timestamp

1. Kiểm tra quyền ghi danh: Học viên có thuộc khóa học chứa baiGiangId không? (Sai -> 403 Forbidden)
2. Tính khoảng thời gian vật lý thực tế trôi qua kể từ lần ping trước:
   elapsed = floor((now - lastPing) / 1000)
3. Áp dụng công thức trần kép (Double Wall-clock Cap):
   effectiveDelta = max(0, min(thoiGianHocThem, elapsed + 3, 45))
   - Chặn gian lận gửi payload lớn (vd: thoiGianHocThem = 3600 -> bị cắt xuống tối đa 45s)
   - Chặn spam nhiều request liên tiếp trong 1 giây (elapsed = 0 -> cộng tối đa biên độ bù trễ mạng)
4. Ghi nhận nhật ký kiểm toán vào LichSuHocTap (IP, User-Agent, ThoiGianBatDau, ThoiGianKetThuc, SoGiayGhiNhan)
5. Gọi Stored Procedure sp_CapNhatTienDoHocTap cộng dồn an toàn vào TienDoHocTap.
```

> **Ý nghĩa của biên độ `+3s` và trần `45s`**:
> - `+3s` cho phép bù sai số độ trễ mạng (`network jitter`) giữa các gói tin 15s mà không làm học viên bị mất giây hợp lệ.
> - `45s` là ngưỡng chặn tối đa cho một gói tin đơn lẻ (tương đương 3 chu kỳ Heartbeat nếu mạng chập chờn tạm thời), loại bỏ hoàn toàn khả năng bơm dữ liệu hàng loạt qua API.

---

## 4. Danh mục API Phân hệ Học trực tuyến

| STT | Method | Endpoint | Vai trò | Mô tả xử lý |
|---|---|---|---|---|
| 1 | `GET` | `/api/learning/my-courses` | `STUDENT` | Danh sách khóa học học viên đang theo học kèm tiến độ tổng quan |
| 2 | `GET` | `/api/learning/courses/:id` | `STUDENT` | Chi tiết khóa học, 08 chương, tỷ lệ `%` hoàn thành từng chương và danh sách bài giảng |
| 3 | `GET` | `/api/learning/lessons/:id` | `STUDENT` | Tải nội dung chi tiết bài giảng (Video/PDF/Text), vị trí xem dở gần nhất (`ViTriVideo`) |
| 4 | `POST` | `/api/learning/heartbeat` | `STUDENT` | Ghi nhận Heartbeat 15s, hậu kiểm Wall-clock Cap, lưu `LichSuHocTap` & cập nhật `TienDoHocTap` |
| 5 | `GET` | `/api/learning/teacher/courses` | `TEACHER` | Danh sách khóa học có học viên thuộc phạm vi giáo viên phụ trách |
| 6 | `GET` | `/api/learning/teacher/students` | `TEACHER` | Danh sách học viên được phân công cho giáo viên kèm tiến độ học tập tổng hợp |

---

## 5. Thiết kế Responsive Mobile-First & Mobile Slide-over Drawer (`390×844`)

Nhằm phục vụ học viên học trực tuyến trực tiếp trên điện thoại di động và giáo viên/quản trị viên tra cứu nhanh trên trình duyệt di động, toàn bộ giao diện được tối ưu theo chuẩn Responsive:

| Thành phần | Cải tiến kỹ thuật triển khai | Tệp mã nguồn |
|---|---|---|
| **Mobile Slide-over Drawer** | Ẩn Sidebar cố định trên màn hình `< 768px` (`hidden md:flex`), bổ sung nút menu hamburger trên `Header` mở ngăn kéo trượt mượt (`translate-x-0` / `-translate-x-full`) có lớp phủ tối `backdrop` và tự động đóng khi chuyển trang | `MainLayout.tsx`, `Sidebar.tsx`, `Header.tsx`, `StudentLayout.tsx`, `TeacherLayout.tsx` |
| **Ưu tiên Video trên di động** | Ở không gian học bài giảng, sử dụng `flex-col lg:flex-row` kết hợp `order-1 lg:order-2` để khung trình chiếu Video/PDF hiển thị ngay trên cùng, danh sách bài giảng xếp gọn bên dưới | `StudentStudyWorkspacePage.tsx` |
| **Phát video mượt trên iOS/Android** | Bổ sung thuộc tính `playsInline` và `controlsList="nodownload"` trên thẻ `<video>` để trình duyệt Safari iOS phát video trực tiếp trong khung bài giảng mà không bị bật toàn màn hình ép buộc (giúp Heartbeat không bị ngắt) | `StudentStudyWorkspacePage.tsx` |
| **Bảng cuộn ngang mượt** | Bọc bảng dữ liệu trong container `overflow-x-auto`, bỏ `sticky` cột ngang ở chế độ mobile (`md:sticky`) tránh che khuất dữ liệu trên màn hình 390px | `CourseReportView.tsx`, `StudentProgressReportView.tsx`, `index.css` |
| **Truy cập trực tiếp qua mạng LAN** | Cấu hình `server: { host: true }` trong `vite.config.ts` giúp điện thoại cùng Wi-Fi truy cập trực tiếp bằng địa chỉ IP máy chủ nội bộ | `frontend/vite.config.ts` |

---

## 6. Ảnh chụp thực tế giao diện Desktop & Mobile

### 6.1. Cổng Giáo viên & Học viên (Desktop)

| Cổng Giáo viên — Khóa học phụ trách | Cổng Giáo viên — Học viên phụ trách |
|---|---|
| ![Cổng giáo viên - khóa học](anh-giao-dien/13_teacher_courses.png) | ![Cổng giáo viên - học viên](anh-giao-dien/14_teacher_students.png) |

| Cổng Học viên — Khóa học của tôi | Cổng Học viên — Chi tiết 08 chương |
|---|---|
| ![Học viên - khóa học](anh-giao-dien/15_student_courses.png) | ![Học viên - chi tiết khóa học](anh-giao-dien/16_student_course_detail.png) |

**Không gian học tập trực tuyến tích hợp Heartbeat 15s**:

![Không gian học tập LMS](anh-giao-dien/17_student_workspace.png)

### 6.2. Kiểm chứng giao diện Mobile (`390×844` — `0px` tràn ngang)

![Tổng hợp giao diện di động 3 cổng](diagrams/diag_10_mobile_composite.png)

| Mobile — Học viên xem bài giảng | Mobile — Giáo viên mở Drawer |
|---|---|
| ![Mobile Student Workspace](anh-giao-dien/08_mobile_student_study_workspace.png) | ![Mobile Teacher Drawer](anh-giao-dien/10_mobile_teacher_drawer_open.png) |
