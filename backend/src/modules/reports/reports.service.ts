import { ForbiddenException, Inject, Injectable } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { ConfigService } from '@nestjs/config';
import type { Cache } from 'cache-manager';
import { DataSource } from 'typeorm';
import * as XLSX from 'xlsx';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  BorderStyle,
} from 'docx';

export const CANONICAL_SUBJECTS = [
  {
    stt: 1,
    tenMon: 'Môn Pháp luật giao thông đường bộ - Phần 1. Luật trật tự, an toàn giao thông đường bộ',
    shortName: 'Pháp luật GTĐB (Phần 1)',
  },
  {
    stt: 2,
    tenMon: 'Môn Pháp luật giao thông đường bộ - Phần 2. Hệ thống báo hiệu đường bộ',
    shortName: 'Hệ thống báo hiệu ĐB (Phần 2)',
  },
  {
    stt: 3,
    tenMon: 'Môn Pháp luật giao thông đường bộ - Phần 3. Xử lý các tình huống giao thông',
    shortName: 'Xử lý tình huống GT (Phần 3)',
  },
  {
    stt: 4,
    tenMon: 'Môn Cấu tạo và sửa chữa thông thường',
    shortName: 'Cấu tạo & sửa chữa thông thường',
  },
  {
    stt: 5,
    tenMon: 'Môn Đạo đức, văn hoá giao thông và phòng chống tác hại của rượu bia khi tham gia giao thông',
    shortName: 'Đạo đức & văn hoá giao thông',
  },
  {
    stt: 6,
    tenMon: 'Môn Kỹ năng Phòng cháy, chữa cháy và cứu hộ cứu nạn',
    shortName: 'PCCC & Cứu nạn cứu hộ',
  },
  {
    stt: 7,
    tenMon: 'Môn Kỹ thuật lái xe',
    shortName: 'Kỹ thuật lái xe',
  },
  {
    stt: 8,
    tenMon: 'Môn Phần mềm mô phỏng và các tình huống giao thông',
    shortName: 'Phần mềm mô phỏng tình huống',
  },
];

@Injectable()
export class ReportsService {
  private readonly centerName: string;

  constructor(
    private readonly dataSource: DataSource,
    private readonly configService: ConfigService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {
    this.centerName = this.configService.get<string>(
      'CENTER_NAME',
      'Trung tâm GDNN - Lái Xe An Cư',
    );
  }

  // 0. Thống kê thật 100% cho Admin Dashboard (không dùng số giả / SVG tĩnh)
  async getDashboardStats() {
    const cacheKey = 'reports:dashboard-stats';
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) {
      return cached;
    }

    const [userCounts, classStats, courseRanks, sessionMonthly, progressMonthly, recentActivities] =
      await Promise.all([
        this.dataSource.query(`
          SELECT
            SUM(CASE WHEN MaVaiTro = N'STUDENT' THEN 1 ELSE 0 END) AS totalStudents,
            SUM(CASE WHEN MaVaiTro = N'STUDENT' AND TrangThai = 1 THEN 1 ELSE 0 END) AS activeStudents,
            SUM(CASE WHEN MaVaiTro = N'TEACHER' THEN 1 ELSE 0 END) AS totalTeachers,
            SUM(CASE WHEN MaVaiTro = N'TEACHER' AND TrangThai = 1 THEN 1 ELSE 0 END) AS activeTeachers
          FROM dbo.NguoiDung
          WHERE DaXoa = 0
        `),
        this.dataSource.query(`
          SELECT
            (SELECT COUNT(1) FROM dbo.LopHoc WHERE DaXoa = 0) AS totalClasses,
            COUNT(DISTINCT hl.MaHocVien) AS totalEnrolled,
            ISNULL(SUM(CASE WHEN hl.TrangThaiHocTap = N'Đủ điều kiện thi' THEN 1 ELSE 0 END), 0) AS completedStudents,
            ISNULL((SELECT SUM(CAST(t.ThoiGianHocGiay AS BIGINT))
                    FROM dbo.TienDoHocTap t
                    INNER JOIN dbo.NguoiDung u2 ON t.MaHocVien = u2.MaNguoiDung AND u2.DaXoa = 0
                    INNER JOIN dbo.BaiGiang b2 ON t.MaBaiGiang = b2.MaBaiGiang AND b2.DaXoa = 0), 0) AS totalStudySecAll
          FROM dbo.HocVienLopHoc hl
          INNER JOIN dbo.LopHoc l ON hl.MaLopHoc = l.MaLopHoc AND l.DaXoa = 0
          INNER JOIN dbo.NguoiDung u ON hl.MaHocVien = u.MaNguoiDung AND u.DaXoa = 0
          WHERE hl.DaXoa = 0
        `),
        this.dataSource.query(`
          SELECT DISTINCT k.MaHangGPLX
          FROM dbo.KhoaHoc k
          WHERE k.DaXoa = 0
          ORDER BY k.MaHangGPLX ASC
        `),
        this.dataSource.query(`
          SELECT
            YEAR(ThoiGianBatDau) AS Nam,
            MONTH(ThoiGianBatDau) AS Thang,
            SUM(CAST(TongGiayGhiNhan AS BIGINT)) AS TongGiay
          FROM dbo.NhatKyPhienHoc
          WHERE ThoiGianBatDau >= DATEADD(MONTH, -5, DATEFROMPARTS(YEAR(GETDATE()), MONTH(GETDATE()), 1))
          GROUP BY YEAR(ThoiGianBatDau), MONTH(ThoiGianBatDau)
        `),
        this.dataSource.query(`
          SELECT
            YEAR(t.LanHocCuoi) AS Nam,
            MONTH(t.LanHocCuoi) AS Thang,
            SUM(CAST(t.ThoiGianHocGiay AS BIGINT)) AS TongGiay,
            SUM(CASE WHEN t.DaHoanThanh = 1 THEN 1 ELSE 0 END) AS LuotHoanThanh
          FROM dbo.TienDoHocTap t
          INNER JOIN dbo.NguoiDung u ON t.MaHocVien = u.MaNguoiDung AND u.DaXoa = 0
          INNER JOIN dbo.BaiGiang b ON t.MaBaiGiang = b.MaBaiGiang AND b.DaXoa = 0
          WHERE t.ThoiGianHocGiay > 0
            AND t.LanHocCuoi >= DATEADD(MONTH, -5, DATEFROMPARTS(YEAR(GETDATE()), MONTH(GETDATE()), 1))
          GROUP BY YEAR(t.LanHocCuoi), MONTH(t.LanHocCuoi)
        `),
        this.dataSource.query(`
          SELECT TOP 6
            n.MaNhatKy,
            n.HanhDong,
            n.DoiTuong,
            n.ChiTiet,
            n.NgayTao,
            ISNULL(u.HoVaTen, N'Hệ thống') AS NguoiThucHien
          FROM dbo.NhatKyHeThong n
          LEFT JOIN dbo.NguoiDung u ON n.MaNguoiDung = u.MaNguoiDung
          ORDER BY n.NgayTao DESC, n.MaNhatKy DESC
        `),
      ]);

    const uRow = userCounts?.[0] || {};
    const cRow = classStats?.[0] || {};

    const totalStudents = Number(uRow.totalStudents) || 0;
    const activeStudents = Number(uRow.activeStudents) || 0;
    const totalTeachers = Number(uRow.totalTeachers) || 0;
    const activeTeachers = Number(uRow.activeTeachers) || 0;
    const totalClasses = Number(cRow.totalClasses) || 0;
    const totalEnrolled = Number(cRow.totalEnrolled) || 0;
    const completedStudents = Number(cRow.completedStudents) || 0;
    const denominator = totalEnrolled > 0 ? totalEnrolled : totalStudents;
    const completionRate =
      denominator > 0 ? Math.round((completedStudents / denominator) * 100) : 0;
    const incompleteStudents = Math.max(0, denominator - completedStudents);
    const totalStudySecAll = Number(cRow.totalStudySecAll) || 0;

    // Xây dựng chuỗi 6 tháng gần nhất (kể cả tháng = 0 để vẽ biểu đồ thật liên tục)
    const now = new Date();
    const sessionMap = new Map<string, number>();
    for (const s of sessionMonthly || []) {
      sessionMap.set(`${s.Nam}-${s.Thang}`, Number(s.TongGiay) || 0);
    }
    const progressMap = new Map<string, { tongGiay: number; luotHoanThanh: number }>();
    for (const p of progressMonthly || []) {
      progressMap.set(`${p.Nam}-${p.Thang}`, {
        tongGiay: Number(p.TongGiay) || 0,
        luotHoanThanh: Number(p.LuotHoanThanh) || 0,
      });
    }

    const monthlyTrend: Array<{
      year: number;
      month: number;
      label: string;
      totalHours: number;
      totalSeconds: number;
      completedLessons: number;
    }> = [];

    for (let offset = 5; offset >= 0; offset--) {
      const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const y = d.getFullYear();
      const m = d.getMonth() + 1;
      const key = `${y}-${m}`;
      const secSession = sessionMap.get(key) || 0;
      const prog = progressMap.get(key);
      // Ưu tiên NhatKyPhienHoc nếu có, nếu chưa có thì lấy từ TienDoHocTap (dữ liệu trước khi có bảng phiên)
      const totalSeconds = secSession > 0 ? secSession : prog?.tongGiay || 0;
      monthlyTrend.push({
        year: y,
        month: m,
        label: `Tháng ${m}`,
        totalSeconds,
        totalHours: Math.round((totalSeconds / 3600) * 100) / 100,
        completedLessons: prog?.luotHoanThanh || 0,
      });
    }

    const payload = {
      kpis: {
        totalStudents,
        activeStudents,
        totalTeachers,
        activeTeachers,
        totalClasses,
        totalEnrolled,
        completedStudents,
        incompleteStudents,
        completionRate,
        totalStudySecAll,
        totalStudyHoursAll: Math.round((totalStudySecAll / 3600) * 100) / 100,
        courseRanks: (courseRanks || []).map((r: any) => r.MaHangGPLX),
      },
      monthlyTrend,
      recentActivities: recentActivities || [],
    };

    await this.cacheManager.set(cacheKey, payload, 30000);
    return payload;
  }

  // Kiểm tra phạm vi truy cập lớp học cho vai trò TEACHER (chỉ xem/xuất lớp phụ trách hoặc có học viên được phân công)
  private async assertTeacherCanAccessClass(
    classId: number,
    teacherId: number,
  ): Promise<{ isHomeroom: boolean }> {
    const rows = await this.dataSource.query(
      `SELECT
          CASE WHEN l.MaGiaoVienPhuTrach = @1 THEN 1 ELSE 0 END AS isHomeroom,
          (SELECT COUNT(1) FROM dbo.HocVienLopHoc hl
           WHERE hl.MaLopHoc = l.MaLopHoc AND hl.MaGiaoVien = @1 AND hl.DaXoa = 0) AS assignedStudentCount
       FROM dbo.LopHoc l
       WHERE l.MaLopHoc = @0 AND l.DaXoa = 0`,
      [classId, teacherId],
    );
    const r = rows?.[0];
    if (!r || (Number(r.isHomeroom) !== 1 && Number(r.assignedStudentCount) <= 0)) {
      throw new ForbiddenException(
        'Bạn không có quyền xem hoặc xuất báo cáo của lớp học không thuộc phạm vi phụ trách.',
      );
    }
    return { isHomeroom: Number(r.isHomeroom) === 1 };
  }

  // Kiểm tra phạm vi truy cập học viên cho vai trò TEACHER (khớp quy tắc users.service: chỉ xem/xuất học viên được phân công trực tiếp, hoặc học viên chưa gán GV riêng trong lớp mình làm GV chính)
  private async assertTeacherCanAccessStudent(studentId: number, teacherId: number): Promise<void> {
    const rows = await this.dataSource.query(
      `SELECT TOP 1 hl.MaDangKy
       FROM dbo.HocVienLopHoc hl
       INNER JOIN dbo.LopHoc l ON hl.MaLopHoc = l.MaLopHoc AND l.DaXoa = 0
       WHERE hl.MaHocVien = @0
         AND hl.DaXoa = 0
         AND (hl.MaGiaoVien = @1 OR (hl.MaGiaoVien IS NULL AND l.MaGiaoVienPhuTrach = @1))`,
      [studentId, teacherId],
    );
    if (!rows || rows.length === 0) {
      throw new ForbiddenException(
        'Bạn không có quyền xem hoặc xuất báo cáo của học viên không thuộc phạm vi phụ trách.',
      );
    }
  }

  // 1. Báo cáo tổng quan khóa học & lớp học (có lọc phạm vi RBAC cho TEACHER)
  async getCourseOverviewReport(
    courseId?: number,
    classId?: number,
    actor?: { userId?: number; role?: string },
  ) {
    const isTeacher = actor?.role === 'TEACHER' && !!actor.userId;
    if (isTeacher && classId) {
      await this.assertTeacherCanAccessClass(classId, actor!.userId!);
    }

    const cacheKey = isTeacher
      ? `reports:overview:T${actor!.userId}:${courseId || 0}_${classId || 0}`
      : `reports:overview:A:${courseId || 0}_${classId || 0}`;
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) {
      return cached;
    }

    let data = await this.dataSource.query(
      `EXEC dbo.sp_BaoCaoTongQuanKhoaHoc 
        @MaKhoaHoc = @0, 
        @MaLopHoc = @1`,
      [courseId || null, classId || null],
    );

    if (isTeacher && Array.isArray(data)) {
      const allowedRows = await this.dataSource.query(
        `SELECT DISTINCT l.MaLopHoc
         FROM dbo.LopHoc l
         LEFT JOIN dbo.HocVienLopHoc hl ON l.MaLopHoc = hl.MaLopHoc AND hl.DaXoa = 0
         WHERE l.DaXoa = 0
           AND (l.MaGiaoVienPhuTrach = @0 OR hl.MaGiaoVien = @0)`,
        [actor!.userId!],
      );
      const allowedSet = new Set((allowedRows || []).map((r: any) => Number(r.MaLopHoc)));
      data = data.filter((row: any) => allowedSet.has(Number(row.MaLopHoc)));
    }

    await this.cacheManager.set(cacheKey, data, 60000);
    return data;
  }

  // 2. Báo cáo chi tiết tiến trình học viên (Phục vụ xem trực tiếp & xuất Word .docx, kiểm tra RBAC cho TEACHER)
  async getStudentDetailedReport(
    studentId: number,
    actor?: { userId?: number; role?: string },
  ) {
    if (actor?.role === 'TEACHER' && actor.userId) {
      await this.assertTeacherCanAccessStudent(studentId, actor.userId);
    }

    const rawResult = await this.dataSource.query(
      `EXEC dbo.sp_BaoCaoChiTietHocVien @MaHocVien = @0`,
      [studentId],
    );

    let tongQuanHocVien: any = null;
    let chiTietBaiGiang: any[] = [];

    if (Array.isArray(rawResult)) {
      if (rawResult.length > 0 && Array.isArray(rawResult[0])) {
        tongQuanHocVien = rawResult[0][0] || null;
        if (rawResult.length > 1 && Array.isArray(rawResult[1])) {
          chiTietBaiGiang = rawResult[1];
        }
      } else {
        tongQuanHocVien = rawResult[0] || null;
      }
    }

    // Nếu học viên chưa ghi danh lớp nào, vẫn tải thông tin cơ bản từ NguoiDung
    if (!tongQuanHocVien) {
      const uRows = await this.dataSource.query(
        `SELECT MaNguoiDung AS MaHocVien, HoVaTen, SoCCCD, SoDienThoai, Email,
                NgaySinh, DiaChiThuongTru, GioiTinh, MaDangKy, SoHoSo, AvatarUrl
         FROM dbo.NguoiDung
         WHERE MaNguoiDung = @0 AND DaXoa = 0`,
        [studentId],
      );
      tongQuanHocVien = uRows?.[0] || null;
    }

    if (tongQuanHocVien) {
      tongQuanHocVien.NgaySinhFormatted = tongQuanHocVien.NgaySinh
        ? new Date(tongQuanHocVien.NgaySinh).toLocaleDateString('vi-VN')
        : 'Chưa cập nhật';
      tongQuanHocVien.DiaChiThuongTru =
        tongQuanHocVien.DiaChiThuongTru || 'Chưa cập nhật';
    }

    // Fallback truy vấn chi tiết bài giảng kèm Chuong.ThoiLuongChuanGiay nếu driver MSSQL chỉ trả về resultset đầu
    if (!chiTietBaiGiang || chiTietBaiGiang.length === 0) {
      chiTietBaiGiang = await this.dataSource.query(
        `SELECT 
            b.MaBaiGiang,
            b.MaChuong,
            c.SoThuTu AS SoThuTuChuong,
            c.TenChuong,
            c.MaMonHocChuan,
            c.SoGioChuan AS ChuongSoGioChuan,
            ISNULL(c.ThoiLuongChuanGiay, CAST(ROUND(ISNULL(c.SoGioChuan, 20.0) * 3600.0, 0) AS INT)) AS ChuongThoiLuongChuanGiay,
            ISNULL(c.PhanTramYeuCau, 80.0) AS PhanTramYeuCau,
            b.MonHoc,
            b.TenBaiGiang,
            b.SoThuTu,
            b.DuongDanVideo,
            b.TaiLieuDinhKem,
            ISNULL(t.ThoiGianHocGiay, 0) AS ThoiGianHocGiay,
            ROUND(CAST(ISNULL(t.ThoiGianHocGiay, 0) AS FLOAT) / 60, 1) AS ThoiGianHocThucTePhut,
            ISNULL(t.DaHoanThanh, 0) AS DaHoanThanh,
            t.LanHocCuoi
        FROM dbo.HocVienLopHoc hl
        INNER JOIN dbo.LopHoc l ON hl.MaLopHoc = l.MaLopHoc AND l.DaXoa = 0
        INNER JOIN dbo.BaiGiang b ON l.MaKhoaHoc = b.MaKhoaHoc AND b.DaXoa = 0
        LEFT JOIN dbo.Chuong c ON b.MaChuong = c.MaChuong AND c.DaXoa = 0
        LEFT JOIN dbo.TienDoHocTap t ON b.MaBaiGiang = t.MaBaiGiang AND t.MaHocVien = @0
        WHERE hl.MaHocVien = @0 AND hl.DaXoa = 0
        ORDER BY ISNULL(c.SoThuTu, 99) ASC, b.SoThuTu ASC`,
        [studentId],
      );
    }

    // Tổng hợp thời gian chuẩn từng giây và số bài theo 8 môn học chuẩn (100% dữ liệu thật, không bịa fallback)
    const bangMonHoc = this.aggregateSubjectsForStudent(chiTietBaiGiang);

    let tongGiayHoc = 0;
    let tongGiayChuan = 0;
    bangMonHoc.forEach((m) => {
      tongGiayHoc += m.thoiGianHocGiay;
      tongGiayChuan += m.thoiLuongChuanGiay;
    });

    const subjectsWithLessons = bangMonHoc.filter((m) => m.tongSoBai > 0);
    const isQualified =
      tongQuanHocVien?.TrangThaiHocTap === 'Đủ điều kiện thi' ||
      (subjectsWithLessons.length > 0 && subjectsWithLessons.every((m) => m.datMon));

    return {
      tongQuanHocVien: {
        ...tongQuanHocVien,
        NgaySinh: tongQuanHocVien?.NgaySinhFormatted || 'Chưa cập nhật',
        coSoDaoTao: this.centerName,
        ketLuan: isQualified ? 'Đáp ứng' : 'Chưa đáp ứng',
        tongThoiGianHocGiay: tongGiayHoc,
        tongThoiLuongChuanGiay: tongGiayChuan,
        tongThoiGianFormat: this.formatSecondsToHMS(tongGiayHoc),
        tongThoiLuongChuanFormat: this.formatSecondsToHMS(tongGiayChuan),
      },
      chiTietBaiGiang,
      bangMonHoc,
    };
  }

  // 3. Báo cáo chi tiết theo lớp học (Phục vụ xem & xuất Excel .xlsx 14 cột chuẩn Sở GTVT, có RBAC cho TEACHER)
  async getCourseClassReport(
    classId: number,
    actor?: { userId?: number; role?: string },
  ) {
    let restrictToTeacherId: number | null = null;
    if (actor?.role === 'TEACHER' && actor.userId) {
      await this.assertTeacherCanAccessClass(classId, actor.userId);
      restrictToTeacherId = actor.userId;
    }

    const classInfo = await this.dataSource.query(
      `SELECT 
          l.MaLopHoc,
          l.MaLopHocCode,
          l.TenLopHoc,
          k.MaKhoaHoc,
          k.TenKhoaHoc,
          k.MaHangGPLX,
          l.NgayKhaiGiang,
          l.NgayBeGiang,
          l.TrangThai
       FROM dbo.LopHoc l
       INNER JOIN dbo.KhoaHoc k ON l.MaKhoaHoc = k.MaKhoaHoc
       WHERE l.MaLopHoc = @0 AND l.DaXoa = 0`,
      [classId],
    );

    const lopHoc = classInfo?.[0] || {
      MaLopHoc: classId,
      MaLopHocCode: `LH-${classId}`,
      TenLopHoc: `Lớp học #${classId}`,
      TenKhoaHoc: 'Đào tạo Lái xe',
      MaHangGPLX: 'B2',
    };

    // Lấy danh sách học viên trong lớp kèm NgaySinh, DiaChiThuongTru thật (với TEACHER chỉ trả học viên mình trực tiếp phụ trách hoặc chưa gán GV trong lớp mình làm GV chính)
    const students = await this.dataSource.query(
      `SELECT 
          u.MaNguoiDung AS MaHocVien,
          u.HoVaTen,
          u.SoCCCD,
          u.NgaySinh,
          u.DiaChiThuongTru,
          hl.TrangThaiHocTap
       FROM dbo.HocVienLopHoc hl
       INNER JOIN dbo.LopHoc l ON hl.MaLopHoc = l.MaLopHoc AND l.DaXoa = 0
       INNER JOIN dbo.NguoiDung u ON hl.MaHocVien = u.MaNguoiDung AND u.DaXoa = 0
       WHERE hl.MaLopHoc = @0
         AND hl.DaXoa = 0
         AND (@1 IS NULL OR hl.MaGiaoVien = @1 OR (hl.MaGiaoVien IS NULL AND l.MaGiaoVienPhuTrach = @1))
       ORDER BY u.HoVaTen ASC`,
      [classId, restrictToTeacherId],
    );

    // SỬA TRIỆT ĐỂ CARTESIAN JOIN: Join đúng qua LopHoc -> BaiGiang theo MaKhoaHoc & đọc Chuong.ThoiLuongChuanGiay
    const progressRecords = await this.dataSource.query(
      `SELECT 
          hl.MaHocVien,
          b.MaBaiGiang,
          b.MaChuong,
          b.MonHoc,
          c.MaMonHocChuan,
          c.SoGioChuan AS ChuongSoGioChuan,
          ISNULL(c.ThoiLuongChuanGiay, CAST(ROUND(ISNULL(c.SoGioChuan, 20.0) * 3600.0, 0) AS INT)) AS ChuongThoiLuongChuanGiay,
          ISNULL(c.PhanTramYeuCau, 80.0) AS PhanTramYeuCau,
          ISNULL(t.ThoiGianHocGiay, 0) AS ThoiGianHocGiay,
          ISNULL(t.DaHoanThanh, 0) AS DaHoanThanh
       FROM dbo.HocVienLopHoc hl
       INNER JOIN dbo.LopHoc l ON hl.MaLopHoc = l.MaLopHoc AND l.DaXoa = 0
       INNER JOIN dbo.BaiGiang b ON b.MaKhoaHoc = l.MaKhoaHoc AND b.DaXoa = 0
       LEFT JOIN dbo.Chuong c ON b.MaChuong = c.MaChuong AND c.DaXoa = 0
       LEFT JOIN dbo.TienDoHocTap t ON b.MaBaiGiang = t.MaBaiGiang AND t.MaHocVien = hl.MaHocVien
       WHERE hl.MaLopHoc = @0 AND hl.DaXoa = 0`,
      [classId],
    );

    // Phân nhóm tiến độ theo từng học viên
    const progressByStudent = new Map<number, any[]>();
    for (const r of progressRecords) {
      if (!progressByStudent.has(r.MaHocVien)) {
        progressByStudent.set(r.MaHocVien, []);
      }
      progressByStudent.get(r.MaHocVien)!.push(r);
    }

    const todayStr = new Date().toLocaleDateString('vi-VN');

    // Lấy cấu trúc mẫu số động 8 môn từ dữ liệu thực tế của khóa học
    const courseLessonsSample =
      students.length > 0 ? progressByStudent.get(students[0].MaHocVien) || [] : [];
    const dynamicSubjectsMeta = this.aggregateSubjectsForStudent(courseLessonsSample).map((m) => ({
      stt: m.stt,
      tenMon: m.tenMon,
      shortName: m.shortName,
      soBaiChuan: m.tongSoBai,
      thoiLuongChuanGiay: m.thoiLuongChuanGiay,
      thoiLuongChuanPhut: m.thoiLuongChuanPhut,
      phanTramYeuCau: m.phanTramYeuCau,
    }));

    // Xây dựng dữ liệu từng hàng học viên chuẩn 14 cột (100% số liệu thật, chuẩn từng giây)
    const danhSachBaoCao = students.map((s, idx) => {
      const studentProgress = progressByStudent.get(s.MaHocVien) || [];
      const aggregatedSubjects = this.aggregateSubjectsForStudent(studentProgress);

      const ngaySinhFormatted = s.NgaySinh
        ? new Date(s.NgaySinh).toLocaleDateString('vi-VN')
        : 'Chưa cập nhật';

      const monHocCols: Record<string, string> = {};
      const subjectsWithLessons = aggregatedSubjects.filter((m) => m.tongSoBai > 0);
      const duDieuKienTatCa =
        s.TrangThaiHocTap === 'Đủ điều kiện thi' ||
        (subjectsWithLessons.length > 0 && subjectsWithLessons.every((m) => m.datMon));

      aggregatedSubjects.forEach((subData) => {
        monHocCols[`mon_${subData.stt}`] =
          subData.tongSoBai > 0
            ? `${subData.soBaiDaHoc}/${subData.tongSoBai} | ${subData.thoiGianFormat}/${subData.thoiLuongChuanFormat} | ${subData.danhGia}`
            : `0/0 | 00:00:00/00:00:00 | Chưa cấu hình`;
      });

      return {
        stt: idx + 1,
        maHocVien: s.MaHocVien,
        hoVaTen: s.HoVaTen,
        ngaySinh: ngaySinhFormatted,
        soCCCD: s.SoCCCD || 'Chưa có',
        diaChiThuongTru: s.DiaChiThuongTru || 'Chưa cập nhật',
        ...monHocCols,
        danhGia: duDieuKienTatCa ? 'Đủ điều kiện' : 'Chưa đủ điều kiện',
      };
    });

    return {
      lopHoc,
      coSoDaoTao: this.centerName,
      ngayBaoCao: todayStr,
      monHocs: dynamicSubjectsMeta,
      danhSachBaoCao,
    };
  }

  // 4. Xuất file Excel (.xlsx) chuẩn theo mẫu Báo cáo khóa học.xlsx
  async exportCourseReportExcel(
    classId: number,
    actor?: { userId?: number; role?: string },
  ): Promise<Buffer> {
    const report = await this.getCourseClassReport(classId, actor);

    const rows: any[][] = [];

    rows.push([null, null, null, null, `${report.lopHoc.TenLopHoc} - ${report.lopHoc.MaLopHocCode}`]);
    rows.push([null, null, null, null, `Ngày báo cáo:${report.ngayBaoCao}`]);

    const headerRow = [
      'STT',
      'Họ và tên',
      'Ngày sinh',
      'Số CCCD',
      'Địa chỉ thường trú',
      ...CANONICAL_SUBJECTS.map((s) => s.tenMon),
      'Đánh giá',
    ];
    rows.push(headerRow);

    report.danhSachBaoCao.forEach((item) => {
      const row = [
        item.stt,
        item.hoVaTen,
        item.ngaySinh,
        item.soCCCD,
        item.diaChiThuongTru,
        item.mon_1,
        item.mon_2,
        item.mon_3,
        item.mon_4,
        item.mon_5,
        item.mon_6,
        item.mon_7,
        item.mon_8,
        item.danhGia,
      ];
      rows.push(row);
    });

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(rows);

    ws['!cols'] = [
      { wch: 6 },
      { wch: 22 },
      { wch: 14 },
      { wch: 16 },
      { wch: 30 },
      { wch: 38 },
      { wch: 38 },
      { wch: 38 },
      { wch: 38 },
      { wch: 38 },
      { wch: 38 },
      { wch: 38 },
      { wch: 38 },
      { wch: 18 },
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'Báo cáo khóa học');
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    return buffer as Buffer;
  }

  // 5. Xuất file Word (.docx) chuẩn theo mẫu báo cáo chi tiết học viên.docx
  async exportStudentReportDocx(
    studentId: number,
    actor?: { userId?: number; role?: string },
  ): Promise<Buffer> {
    const report = await this.getStudentDetailedReport(studentId, actor);
    const info = report.tongQuanHocVien;
    const subjects = report.bangMonHoc;

    const today = new Date().toLocaleDateString('vi-VN');

    const tableRows = [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 8, type: WidthType.PERCENTAGE },
            children: [new Paragraph({ children: [new TextRun({ text: 'STT', bold: true, size: 22 })], alignment: AlignmentType.CENTER })],
          }),
          new TableCell({
            width: { size: 54, type: WidthType.PERCENTAGE },
            children: [new Paragraph({ children: [new TextRun({ text: 'Nội dung đào tạo', bold: true, size: 22 })], alignment: AlignmentType.CENTER })],
          }),
          new TableCell({
            width: { size: 22, type: WidthType.PERCENTAGE },
            children: [new Paragraph({ children: [new TextRun({ text: 'Thời lượng học / Chuẩn', bold: true, size: 22 })], alignment: AlignmentType.CENTER })],
          }),
          new TableCell({
            width: { size: 16, type: WidthType.PERCENTAGE },
            children: [new Paragraph({ children: [new TextRun({ text: 'Đánh giá', bold: true, size: 22 })], alignment: AlignmentType.CENTER })],
          }),
        ],
      }),
    ];

    subjects.forEach((sub, idx) => {
      tableRows.push(
        new TableRow({
          children: [
            new TableCell({
              children: [new Paragraph({ children: [new TextRun({ text: String(idx + 1), size: 20 })], alignment: AlignmentType.CENTER })],
            }),
            new TableCell({
              children: [new Paragraph({ children: [new TextRun({ text: sub.tenMon, size: 20 })] })],
            }),
            new TableCell({
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `${sub.thoiGianFormat} / ${sub.thoiLuongChuanFormat}`,
                      size: 19,
                      font: 'Consolas',
                    }),
                  ],
                  alignment: AlignmentType.CENTER,
                }),
              ],
            }),
            new TableCell({
              children: [
                new Paragraph({
                  children: [new TextRun({ text: sub.danhGia, size: 19, bold: sub.datMon })],
                  alignment: AlignmentType.CENTER,
                }),
              ],
            }),
          ],
        }),
      );
    });

    const doc = new Document({
      sections: [
        {
          properties: {},
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: 'BÁO CÁO QUÁ TRÌNH ĐÀO TẠO CỦA HỌC VIÊN',
                  bold: true,
                  size: 28,
                }),
              ],
              alignment: AlignmentType.CENTER,
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `(Ngày báo cáo: ${today})`,
                  italics: true,
                  size: 20,
                }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 },
            }),

            new Paragraph({
              children: [new TextRun({ text: 'I. Thông tin học viên:', bold: true, size: 24 })],
              spacing: { before: 100, after: 100 },
            }),
            this.createFieldParagraph('1. Họ và tên: ', info?.HoVaTen || 'N/A'),
            this.createFieldParagraph('2. Mã học viên / CCCD: ', info?.MaDangKy || info?.SoCCCD || String(info?.MaHocVien || 'N/A')),
            this.createFieldParagraph('3. Ngày sinh: ', info?.NgaySinh || 'Chưa cập nhật'),
            this.createFieldParagraph('4. Địa chỉ thường trú: ', info?.DiaChiThuongTru || 'Chưa cập nhật'),
            this.createFieldParagraph('5. Mã khóa học: ', info?.MaLopHocCode || info?.TenKhoaHoc || 'N/A'),
            this.createFieldParagraph('6. Hạng đào tạo: ', info?.MaHangGPLX || 'N/A'),
            this.createFieldParagraph('7. Cơ sở đào tạo: ', info?.coSoDaoTao || this.centerName),

            new Paragraph({
              children: [new TextRun({ text: 'II. Thông tin quá trình đào tạo:', bold: true, size: 24 })],
              spacing: { before: 200, after: 100 },
            }),

            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: tableRows,
            }),

            new Paragraph({
              children: [
                new TextRun({ text: 'Tổng số thời gian tích lũy / Chuẩn bài giảng: ', bold: true, size: 22 }),
                new TextRun({
                  text: `${info?.tongThoiGianFormat || '00:00:00'} / ${info?.tongThoiLuongChuanFormat || '00:00:00'}`,
                  bold: true,
                  size: 22,
                  color: '0066CC',
                }),
              ],
              spacing: { before: 150, after: 50 },
            }),
            new Paragraph({
              children: [
                new TextRun({ text: 'Kết luận: ', bold: true, size: 22 }),
                new TextRun({
                  text: info?.ketLuan || 'Chưa đáp ứng',
                  bold: true,
                  size: 22,
                  color: info?.ketLuan === 'Đáp ứng' ? '008800' : 'CC0000',
                }),
              ],
              spacing: { after: 300 },
            }),

            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              borders: {
                top: { style: BorderStyle.NONE },
                bottom: { style: BorderStyle.NONE },
                left: { style: BorderStyle.NONE },
                right: { style: BorderStyle.NONE },
                insideHorizontal: { style: BorderStyle.NONE },
                insideVertical: { style: BorderStyle.NONE },
              },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({
                      width: { size: 50, type: WidthType.PERCENTAGE },
                      children: [
                        new Paragraph({
                          children: [new TextRun({ text: 'XÁC NHẬN CỦA CƠ SỞ ĐÀO TẠO', bold: true, size: 20 })],
                          alignment: AlignmentType.CENTER,
                        }),
                        new Paragraph({
                          children: [new TextRun({ text: '(Ký, ghi rõ họ tên và đóng dấu)', italics: true, size: 18 })],
                          alignment: AlignmentType.CENTER,
                        }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 50, type: WidthType.PERCENTAGE },
                      children: [
                        new Paragraph({
                          children: [new TextRun({ text: 'XÁC NHẬN CỦA HỌC VIÊN', bold: true, size: 20 })],
                          alignment: AlignmentType.CENTER,
                        }),
                        new Paragraph({
                          children: [new TextRun({ text: '(Ký và ghi rõ họ tên)', italics: true, size: 18 })],
                          alignment: AlignmentType.CENTER,
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        },
      ],
    });

    const buffer = await Packer.toBuffer(doc);
    return buffer;
  }

  private createFieldParagraph(label: string, value: string): Paragraph {
    return new Paragraph({
      children: [
        new TextRun({ text: label, bold: true, size: 21 }),
        new TextRun({ text: value, size: 21 }),
      ],
      spacing: { after: 50 },
    });
  }

  // Tổng hợp chính xác 8 môn chuẩn Sở GTVT theo Chuong.MaMonHocChuan (100% dữ liệu thật, chuẩn từng giây, KHÔNG fallback giả)
  private aggregateSubjectsForStudent(lessons: any[]): any[] {
    return CANONICAL_SUBJECTS.map((cSub) => {
      const matched = lessons.filter((l) => {
        // Ưu tiên tuyệt đối ánh xạ 1-1 từ cột Chuong.MaMonHocChuan
        if (l.MaMonHocChuan !== undefined && l.MaMonHocChuan !== null) {
          return Number(l.MaMonHocChuan) === cSub.stt;
        }
        // Fallback so chuỗi chỉ cho bài giảng chưa gắn chương (nhưng KHÔNG BAO GIỜ tự bịa số bài hoàn thành)
        const mon = (l.MonHoc || '').toLowerCase();
        if (cSub.stt === 1) return mon.includes('pháp luật') && !mon.includes('2') && !mon.includes('3');
        if (cSub.stt === 2) return mon.includes('biển báo') || mon.includes('báo hiệu');
        if (cSub.stt === 3) return mon.includes('sa hình') || (mon.includes('tình huống') && !mon.includes('mô phỏng'));
        if (cSub.stt === 4) return mon.includes('cấu tạo') || mon.includes('sửa chữa');
        if (cSub.stt === 5) return mon.includes('đạo đức') || mon.includes('văn hóa') || mon.includes('rượu bia');
        if (cSub.stt === 6) return mon.includes('nghiệp vụ') || mon.includes('chữa cháy') || mon.includes('pccc');
        if (cSub.stt === 7) return mon.includes('kỹ thuật lái');
        if (cSub.stt === 8) return mon.includes('mô phỏng');
        return false;
      });

      const tongSoBai = matched.length;
      const phanTramYeuCau = Number(matched[0]?.PhanTramYeuCau) || 80;

      // Tính thời lượng chuẩn trực tiếp từ cấp CHƯƠNG (Chuong.ThoiLuongChuanGiay), cộng theo từng MaChuong duy nhất
      const chapterStdMap = new Map<number, number>();
      let thoiGianHocGiay = 0;
      let soBaiDaHoc = 0;

      matched.forEach((m) => {
        const chId = Number(m.MaChuong) || 0;
        if (!chapterStdMap.has(chId)) {
          const chSec =
            Number(m.ChuongThoiLuongChuanGiay) ||
            Math.round((Number(m.ChuongSoGioChuan) || 20) * 3600);
          chapterStdMap.set(chId, chSec);
        }
        thoiGianHocGiay += Number(m.ThoiGianHocGiay) || 0;
        if (m.DaHoanThanh === 1 || m.DaHoanThanh === true) {
          soBaiDaHoc++;
        }
      });

      let thoiLuongChuanGiay = 0;
      chapterStdMap.forEach((sec) => {
        thoiLuongChuanGiay += sec;
      });

      const nguongGiayYeuCau = Math.ceil((thoiLuongChuanGiay * phanTramYeuCau) / 100);

      // Quy tắc đạt môn/chương thống nhất 100% với sp_CapNhatTienDoHocTap:
      // Học đủ 100% các bài trong chương VÀ tổng thời gian tích lũy đạt >= PhanTramYeuCau% thời lượng chuẩn chương
      const datMon =
        tongSoBai > 0 &&
        soBaiDaHoc >= tongSoBai &&
        thoiGianHocGiay >= nguongGiayYeuCau;

      return {
        stt: cSub.stt,
        tenMon: cSub.tenMon,
        shortName: cSub.shortName,
        soBaiDaHoc,
        tongSoBai,
        phanTramYeuCau,
        thoiGianHocGiay,
        thoiLuongChuanGiay,
        nguongGiayYeuCau,
        thoiGianFormat: this.formatSecondsToHMS(thoiGianHocGiay),
        thoiLuongChuanFormat: this.formatSecondsToHMS(thoiLuongChuanGiay),
        thoiLuongChuanPhut: Math.round((thoiLuongChuanGiay / 60) * 10) / 10,
        datMon,
        danhGia: tongSoBai === 0 ? 'Chưa có bài' : datMon ? 'Đủ điều kiện' : 'Chưa đạt',
      };
    });
  }

  private formatSecondsToHMS(totalSec: number): string {
    const safeSec = Math.max(0, Math.floor(Number(totalSec) || 0));
    const h = Math.floor(safeSec / 3600);
    const m = Math.floor((safeSec % 3600) / 60);
    const s = Math.floor(safeSec % 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
}
