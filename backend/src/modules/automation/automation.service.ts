import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { XMLParser } from 'fast-xml-parser';
import * as XLSX from 'xlsx';
import * as bcrypt from 'bcryptjs';
import * as path from 'path';
import * as fs from 'fs';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const sharp = require('sharp');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { JpxImage } = require('jpeg2000');
import { ImportStudentsDto, StudentRecordDto } from './dto/import-students.dto';

@Injectable()
export class AutomationService {
  private readonly logger = new Logger(AutomationService.name);

  constructor(private readonly dataSource: DataSource) {}

  // 1. Nhập trực tiếp qua JSON
  async importStudentsFromJson(dto: ImportStudentsDto, executorId: number) {
    const { maLopHoc, danhSachHocVien } = dto;
    return this.executeImport(maLopHoc, danhSachHocVien, executorId);
  }

  // 2. Phân tích cú pháp tệp XML Báo cáo 1 để TỰ ĐỘNG tạo Khóa học thực tế, gán bài giảng mẫu và nạp học viên
  async importStudentsFromFile(
    file: Express.Multer.File,
    classId: number | undefined,
    executorId: number,
  ) {
    if (!file) {
      throw new BadRequestException('Vui lòng tải lên tệp báo cáo (Excel hoặc XML).');
    }

    const ext = file.originalname.split('.').pop()?.toLowerCase();

    // Trường hợp 1: Tệp XML chuẩn Báo cáo 1 (DANG_KY_KHOA_HOC)
    if (ext === 'xml') {
      const xmlContent = file.buffer.toString('utf-8');
      const parser = new XMLParser({ ignoreAttributes: false, trimValues: true, parseTagValue: false });
      const jsonObj = parser.parse(xmlContent);

      // Nhận diện tệp XML Báo Cáo 1 Đăng ký Khóa học
      if (jsonObj?.DANG_KY_KHOA_HOC?.DATA) {
        return this.processReport1Xml(jsonObj.DANG_KY_KHOA_HOC.DATA, executorId);
      }

      // XML dạng danh sách học viên thông thường
      const students = this.parseXml(xmlContent);
      if (!students || students.length === 0) {
        throw new BadRequestException('Không tìm thấy bản ghi học viên hợp lệ trong tệp XML.');
      }
      if (!classId) {
        throw new BadRequestException('Vui lòng chọn lớp học để gán danh sách học viên này.');
      }
      return this.executeImport(classId, students, executorId);
    }

    // Trường hợp 2: Tệp Excel (.xlsx, .xls)
    if (ext === 'xlsx' || ext === 'xls') {
      const students = this.parseExcel(file.buffer);
      if (!students || students.length === 0) {
        throw new BadRequestException('Không tìm thấy bản ghi học viên hợp lệ trong tệp Excel.');
      }
      if (!classId) {
        throw new BadRequestException('Vui lòng chọn lớp học để gán danh sách học viên từ Excel.');
      }
      return this.executeImport(classId, students, executorId);
    }

    throw new BadRequestException('Định dạng tệp không được hỗ trợ. Vui lòng chọn file .xml hoặc .xlsx.');
  }

  // Tự động bóc tách và giải mã ảnh chân dung học viên từ Base64 (JP2 / JPEG / PNG) và lưu vào ổ đĩa máy chủ
  private async saveStudentPhoto(base64Str: string | undefined, cccd: string): Promise<string | null> {
    if (!base64Str || typeof base64Str !== 'string' || base64Str.trim().length === 0) {
      return null;
    }

    try {
      const uploadDir = path.join(process.cwd(), 'uploads', 'avatars');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const cleanBase64 = base64Str.replace(/^data:image\/[a-z]+;base64,/, '').trim();
      const buf = Buffer.from(cleanBase64, 'base64');
      if (buf.length < 10) {
        return null;
      }

      const safeCccd = cccd.replace(/[^a-zA-Z0-9_-]/g, '');
      const fileName = `avatar-${safeCccd}-${Date.now()}.jpg`;
      const targetPath = path.join(uploadDir, fileName);

      // Kiểm tra định dạng ảnh JPEG 2000 (JP2 sinh trắc học chuẩn Tổng cục Đường bộ Việt Nam)
      // File JP2 bắt đầu bằng 0x00 0x00 0x00 0x0C 0x6A 0x50 0x20 0x20
      const isJp2 = buf.length > 12 && buf[0] === 0x00 && buf[1] === 0x00 && buf[2] === 0x00 && buf[3] === 0x0C && buf[4] === 0x6A && buf[5] === 0x50;

      if (isJp2) {
        const jpx = new JpxImage();
        jpx.parse(buf);
        const rawPixels = Buffer.from(jpx.tiles[0].items);
        await sharp(rawPixels, {
          raw: {
            width: jpx.width,
            height: jpx.height,
            channels: (jpx.componentsCount || 3) as 1 | 2 | 3 | 4,
          },
        })
          .jpeg({ quality: 85 })
          .toFile(targetPath);
      } else {
        // Ảnh định dạng thông thường (JPEG, PNG, WEBP)
        await sharp(buf)
          .jpeg({ quality: 85 })
          .toFile(targetPath);
      }

      this.logger.log(`Đã trích xuất & lưu thành công ảnh học viên CCCD: ${cccd} -> /uploads/avatars/${fileName}`);
      return `/uploads/avatars/${fileName}`;
    } catch (error: any) {
      this.logger.warn(`Không thể giải mã ảnh học viên CCCD ${cccd}: ${error?.message || error}`);
      return null;
    }
  }

  // Chuẩn hóa ngày sinh (hỗ trợ YYYYMMDD, YYYY-MM-DD, DD/MM/YYYY, Excel serial date, Date)
  private parseBirthDate(val: any): string | null {
    if (val === null || val === undefined || val === '') return null;

    if (val instanceof Date && !isNaN(val.getTime())) {
      const y = val.getFullYear();
      const m = String(val.getMonth() + 1).padStart(2, '0');
      const d = String(val.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }

    // Số serial Excel (ví dụ 32967 -> 1990-04-03, 38004 -> 2004-01-18)
    const numericVal = typeof val === 'number' ? val : (/^\d{5}(\.\d+)?$/.test(String(val).trim()) ? Number(val) : NaN);
    if (!isNaN(numericVal) && numericVal >= 10000 && numericVal <= 70000) {
      const parsed = XLSX.SSF?.parse_date_code?.(numericVal);
      if (parsed && parsed.y >= 1900 && parsed.y <= 2100 && parsed.m >= 1 && parsed.m <= 12 && parsed.d >= 1 && parsed.d <= 31) {
        return `${parsed.y}-${String(parsed.m).padStart(2, '0')}-${String(parsed.d).padStart(2, '0')}`;
      }
      // Fallback UTC epoch 1899-12-30
      const ms = Math.round((numericVal - 25569) * 86400 * 1000);
      const dt = new Date(ms);
      if (!isNaN(dt.getTime())) {
        return dt.toISOString().slice(0, 10);
      }
    }

    const s = String(val).trim();
    if (!s) return null;

    // YYYYMMDD (chuẩn XML Báo cáo 1: 20040118)
    const mCompact = s.match(/^(\d{4})(\d{2})(\d{2})$/);
    if (mCompact) {
      const [, y, m, d] = mCompact;
      const yn = Number(y), mn = Number(m), dn = Number(d);
      if (yn >= 1900 && yn <= 2100 && mn >= 1 && mn <= 12 && dn >= 1 && dn <= 31) {
        return `${y}-${m}-${d}`;
      }
    }

    // YYYY-MM-DD hoặc YYYY/MM/DD (có thể kèm T...)
    const mIso = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
    if (mIso) {
      const [, y, m, d] = mIso;
      const yn = Number(y), mn = Number(m), dn = Number(d);
      if (yn >= 1900 && yn <= 2100 && mn >= 1 && mn <= 12 && dn >= 1 && dn <= 31) {
        return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
      }
    }

    // DD/MM/YYYY hoặc DD-MM-YYYY
    const mVn = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
    if (mVn) {
      const [, d, m, y] = mVn;
      const yn = Number(y), mn = Number(m), dn = Number(d);
      if (yn >= 1900 && yn <= 2100 && mn >= 1 && mn <= 12 && dn >= 1 && dn <= 31) {
        return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
      }
    }

    return null;
  }

  // Chuẩn hóa giới tính từ XML (M/F) hoặc tiếng Việt
  private normalizeGender(val: any): string | null {
    if (val === null || val === undefined) return null;
    const raw = String(val).trim();
    if (!raw) return null;
    const up = this.normalizeVietnamese(raw).toUpperCase();
    if (up === 'M' || up === 'NAM' || up === 'MALE' || up === '1') return 'Nam';
    if (up === 'F' || up === 'NU' || up === 'FEMALE' || up === '0' || up === '2') return 'Nữ';
    return raw;
  }

  // Đối soát giáo viên chặt chẽ: ưu tiên khớp tuyệt đối sau khi bỏ Thầy/Cô; chỉ khớp chứa chuỗi nếu duy nhất 1 GV
  private matchTeacherStrict(
    rawName: string,
    dbTeachers: any[],
  ): { status: 'MATCHED' | 'NOT_FOUND' | 'AMBIGUOUS'; teacher: any | null; candidates?: any[] } {
    if (!rawName || !rawName.trim()) {
      return { status: 'NOT_FOUND', teacher: null };
    }
    const cleanName = rawName.replace(/^(Thầy|Cô|thầy|cô|THẦY|CÔ|GV|Giáo viên)\s+/i, '').trim();
    const normName = this.normalizeVietnamese(cleanName);
    if (!normName) {
      return { status: 'NOT_FOUND', teacher: null };
    }

    // 1. Ưu tiên khớp tuyệt đối theo HoVaTen hoặc TenDangNhap
    const exactMatches = dbTeachers.filter((t) => {
      const tNorm = this.normalizeVietnamese(t.HoVaTen);
      const uNorm = this.normalizeVietnamese(t.TenDangNhap);
      return tNorm === normName || uNorm === normName;
    });
    if (exactMatches.length === 1) {
      return { status: 'MATCHED', teacher: exactMatches[0] };
    }
    if (exactMatches.length > 1) {
      return { status: 'AMBIGUOUS', teacher: null, candidates: exactMatches };
    }

    // 2. Chỉ khớp chứa chuỗi nếu độ dài >= 2 và kết quả là DUY NHẤT 1 giáo viên
    if (normName.length >= 2) {
      const partialMatches = dbTeachers.filter((t) => {
        const tNorm = this.normalizeVietnamese(t.HoVaTen);
        return tNorm.includes(normName) || normName.includes(tNorm);
      });
      if (partialMatches.length === 1) {
        return { status: 'MATCHED', teacher: partialMatches[0] };
      }
      if (partialMatches.length > 1) {
        return { status: 'AMBIGUOUS', teacher: null, candidates: partialMatches };
      }
    }

    return { status: 'NOT_FOUND', teacher: null };
  }

  // Xử lý chuyên sâu cho tệp Báo cáo 1 (Tự động tạo khóa học, gán bài giảng mẫu tương ứng, nạp đầy đủ trường hồ sơ học viên kèm ảnh & tự gán GV)
  private async processReport1Xml(dataNode: any, executorId: number) {
    const rawKhoaHoc = dataNode?.KHOA_HOC || {};
    let rawNguoiLxs = dataNode?.NGUOI_LXS?.NGUOI_LX || [];

    if (!Array.isArray(rawNguoiLxs)) {
      rawNguoiLxs = [rawNguoiLxs];
    }

    const khoaHocInfo = {
      MaKhoaHocCode: rawKhoaHoc.MA_KHOA_HOC || rawKhoaHoc.SO_DANG_KY_KHOA_HOC || `KH_${Date.now()}`,
      TenKhoaHoc: rawKhoaHoc.TEN_KHOA_HOC || 'Khóa đào tạo lái xe mới',
      HangGPLX: rawKhoaHoc.HANG_GPLX || rawKhoaHoc.MA_HANG_DAO_TAO || 'B2',
      NgayKhaiGiang: this.parseBirthDate(rawKhoaHoc.NGAY_KHAI_GIANG) || rawKhoaHoc.NGAY_KHAI_GIANG || null,
      NgayBeGiang: this.parseBirthDate(rawKhoaHoc.NGAY_BE_GIANG) || rawKhoaHoc.NGAY_BE_GIANG || null,
      SoHocSinh: rawKhoaHoc.SO_HOC_SINH ? Number(rawKhoaHoc.SO_HOC_SINH) : rawNguoiLxs.length,
    };

    // Lấy danh sách giáo viên đang hoạt động để tự động gán MaGiaoVien khi TEN_GIAO_VIEN khớp duy nhất 1 tài khoản
    const dbTeachers: any[] = await this.dataSource.query(
      `SELECT MaNguoiDung, HoVaTen, TenDangNhap
       FROM dbo.NguoiDung
       WHERE MaVaiTro = 'TEACHER' AND DaXoa = 0 AND TrangThai = 1`,
    );

    const teacherWarningMap = new Map<string, string>();

    // Tự động trích xuất đầy đủ trường hồ sơ & chuyển đổi ảnh chân dung học viên từ Báo cáo 1
    const hocVienList = await Promise.all(
      rawNguoiLxs.map(async (s: any, idx: number) => {
        const cccd = String(s.SO_CMT || s.SoCCCD || s.CCCD || `0000000000${idx + 1}`).trim();
        const hoTen = s.HO_VA_TEN || `${s.HO_TEN_DEM || ''} ${s.TEN || ''}`.trim() || 'Học viên';
        const phone = s.DIEN_THOAI || s.SoDienThoai || '';
        const email = s.Email || s.EMAIL || '';
        const ngaySinh = this.parseBirthDate(s.NGAY_SINH || s.NgaySinh);
        const diaChiThuongTru = String(s.NOI_TT || s.DIA_CHI_THUONG_TRU || s.DIA_CHI || '').trim() || null;
        const gioiTinh = this.normalizeGender(s.GIOI_TINH || s.GioiTinh);
        const maDangKy = String(s.MA_DANG_KY || s.MaDangKy || '').trim() || null;
        const soHoSo = String(s.HO_SO?.SO_HO_SO || s.SO_HO_SO || '').trim() || null;
        const gv = String(s.TEN_GIAO_VIEN || s.HO_SO?.TEN_GIAO_VIEN || '').trim();

        let maGiaoVien: number | null = null;
        if (gv) {
          const match = this.matchTeacherStrict(gv, dbTeachers);
          if (match.status === 'MATCHED' && match.teacher) {
            maGiaoVien = match.teacher.MaNguoiDung;
          } else if (match.status === 'AMBIGUOUS') {
            teacherWarningMap.set(
              gv,
              `Giáo viên "${gv}" bị trùng với nhiều tài khoản (${(match.candidates || []).map((c: any) => c.HoVaTen).join(', ')}), chưa tự động gán.`,
            );
          } else {
            teacherWarningMap.set(
              gv,
              `Chưa tìm thấy tài khoản giáo viên "${gv}" đang hoạt động trên hệ thống.`,
            );
          }
        }

        // Tự động lấy thẻ <ANH_CHAN_DUNG> từ <HO_SO> hoặc trực tiếp
        const photoBase64 = s.HO_SO?.ANH_CHAN_DUNG || s.ANH_CHAN_DUNG;
        const avatarUrl = await this.saveStudentPhoto(photoBase64, cccd);

        // Mật khẩu mặc định của từng học viên là chính số CCCD (yêu cầu đổi mật khẩu ở lần đăng nhập đầu)
        const studentPasswordHash = await bcrypt.hash(cccd, 10);

        return {
          HoVaTen: hoTen,
          SoCCCD: cccd,
          SoDienThoai: String(phone).trim(),
          Email: String(email).trim(),
          NgaySinh: ngaySinh,
          DiaChiThuongTru: diaChiThuongTru,
          GioiTinh: gioiTinh,
          MaDangKy: maDangKy,
          SoHoSo: soHoSo,
          TenDangNhap: cccd,
          MatKhauHash: studentPasswordHash,
          TenGiaoVien: gv,
          MaGiaoVien: maGiaoVien,
          AvatarUrl: avatarUrl,
        };
      }),
    );

    const result = await this.dataSource.query(
      `EXEC dbo.sp_TiepNhanBaoCao1XML 
        @DuLieuKhoaHocJSON = @0, 
        @DuLieuHocVienJSON = @1, 
        @NguoiThucHien = @2`,
      [JSON.stringify(khoaHocInfo), JSON.stringify(hocVienList), executorId],
    );

    // Đồng bộ đường dẫn AvatarUrl vào CSDL dbo.NguoiDung và dọn file ảnh cũ nếu thay thế
    for (const hv of hocVienList) {
      if (hv.AvatarUrl) {
        try {
          const prevRows = await this.dataSource.query(
            `SELECT TOP 1 AvatarUrl FROM dbo.NguoiDung WHERE (SoCCCD = @0 OR TenDangNhap = @0) AND DaXoa = 0`,
            [hv.SoCCCD],
          );
          const oldUrl = prevRows?.[0]?.AvatarUrl;
          await this.dataSource.query(
            `UPDATE dbo.NguoiDung 
             SET AvatarUrl = @0, NgayCapNhat = GETDATE() 
             WHERE (SoCCCD = @1 OR TenDangNhap = @1) AND DaXoa = 0`,
            [hv.AvatarUrl, hv.SoCCCD],
          );
          if (oldUrl && typeof oldUrl === 'string' && oldUrl.startsWith('/uploads/avatars/') && oldUrl !== hv.AvatarUrl) {
            const oldFile = path.join(process.cwd(), oldUrl);
            if (fs.existsSync(oldFile)) {
              try {
                fs.unlinkSync(oldFile);
              } catch {}
            }
          }
        } catch (dbErr: any) {
          this.logger.warn(`Lỗi cập nhật AvatarUrl cho học viên ${hv.SoCCCD}: ${dbErr?.message}`);
        }
      }
    }

    const summary = result?.[0] || {};
    const teacherWarnings = Array.from(teacherWarningMap.values());
    const soGanGV = Number(summary.SoLuongGanGiaoVienTuDong) || 0;

    return {
      tuDongHoa: true,
      thongBao:
        `Đã tự động tiếp nhận lớp "${summary.TenLopHoc}", gán Khung bài giảng mẫu "${summary.TenKhungBaiGiangMau}" (${summary.TongSoBaiGiangKhung} bài giảng), nạp đủ thông tin hồ sơ (Ngày sinh, Giới tính, Địa chỉ, Mã ĐK, Số hồ sơ, Ảnh chân dung) cho ${summary.SoLuongImportThanhCong} học viên` +
        (soGanGV > 0 ? ` và tự động gán giáo viên cho ${soGanGV} học viên.` : '.'),
      canhBaoGiaoVien: teacherWarnings,
      chiTietKhoaHoc: {
        maLopHoc: summary.MaLopHoc,
        maKhoaHocCode: summary.MaLopHocCode,
        tenKhoaHoc: summary.TenLopHoc,
        hangGPLX: summary.MaHangGPLX,
        ngayKhaiGiang: summary.NgayKhaiGiang,
        ngayBeGiang: summary.NgayBeGiang,
        trangThai: summary.TrangThai,
        khungBaiGiangMau: {
          maKhauMau: summary.MaKhoaHocMau,
          tenKhung: summary.TenKhungBaiGiangMau,
          tongSoChuong: summary.TongSoChuongKhung,
          tongSoBaiGiang: summary.TongSoBaiGiangKhung,
        },
        soHocVien: summary.SoLuongImportThanhCong,
        soLuongGanGiaoVienTuDong: soGanGV,
      },
    };
  }

  // Thực thi SP import dữ liệu thường vào một lớp đã chỉ định
  private async executeImport(
    classId: number,
    students: StudentRecordDto[],
    executorId: number,
  ) {
    const formattedData = await Promise.all(
      students.map(async (s) => {
        const soCCCD = s.SoCCCD ? String(s.SoCCCD).trim() : null;
        const tenDangNhap = s.TenDangNhap
          ? String(s.TenDangNhap).trim()
          : (soCCCD || `hv_${Date.now()}`);
        // Mật khẩu mặc định của học viên là chính số CCCD (fallback về tên đăng nhập nếu thiếu CCCD)
        const initialPassword = soCCCD || tenDangNhap;
        const studentPasswordHash = await bcrypt.hash(initialPassword, 10);

        return {
          HoVaTen: s.HoVaTen ? String(s.HoVaTen).trim() : 'Học viên',
          SoCCCD: soCCCD,
          SoDienThoai: s.SoDienThoai ? String(s.SoDienThoai).trim() : null,
          Email: s.Email ? String(s.Email).trim() : null,
          TenDangNhap: tenDangNhap,
          MatKhauHash: studentPasswordHash,
        };
      }),
    );

    const jsonString = JSON.stringify(formattedData);

    const result = await this.dataSource.query(
      `EXEC dbo.sp_NhapDuLieuHocVien 
        @DuLieuJSON = @0, 
        @MaLopHoc = @1, 
        @NguoiThucHien = @2`,
      [jsonString, classId, executorId],
    );

    return {
      maLopHoc: classId,
      tongSoHocVienXuLy: students.length,
      ketQua: result?.[0] || { ThongBao: 'Nhập dữ liệu thành công.' },
    };
  }

  // Parse tệp Excel
  private parseExcel(buffer: Buffer): StudentRecordDto[] {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    const rows: any[] = XLSX.utils.sheet_to_json(worksheet);

    return rows.map((r) => ({
      HoVaTen: r['Họ và tên'] || r['HoVaTen'] || r['Họ tên'] || r['FullName'] || '',
      SoCCCD: r['Số CCCD'] || r['SoCCCD'] || r['CCCD'] || r['CMND'] || '',
      SoDienThoai: r['Số điện thoại'] || r['SoDienThoai'] || r['Phone'] || '',
      Email: r['Email'] || '',
      TenDangNhap: r['Tên đăng nhập'] || r['TenDangNhap'] || r['Username'] || undefined,
    })).filter((s) => s.HoVaTen && s.SoCCCD);
  }

  // Parse tệp XML
  private parseXml(xmlContent: string): StudentRecordDto[] {
    const parser = new XMLParser({ ignoreAttributes: false, trimValues: true });
    const jsonObj = parser.parse(xmlContent);

    // Tìm node danh sách học viên trong XML
    let studentNodes: any[] = [];
    if (jsonObj?.BaoCao?.DanhSachHocVien?.HocVien) {
      studentNodes = jsonObj.BaoCao.DanhSachHocVien.HocVien;
    } else if (jsonObj?.DanhSachHocVien?.HocVien) {
      studentNodes = jsonObj.DanhSachHocVien.HocVien;
    } else if (jsonObj?.Root?.HocVien) {
      studentNodes = jsonObj.Root.HocVien;
    }

    if (!Array.isArray(studentNodes)) {
      studentNodes = [studentNodes];
    }

    return studentNodes.map((s) => ({
      HoVaTen: s.HoVaTen || s.HoTen || '',
      SoCCCD: s.SoCCCD || s.CCCD || '',
      SoDienThoai: s.SoDienThoai || s.DienThoai || '',
      Email: s.Email || '',
      TenDangNhap: s.TenDangNhap || undefined,
    })).filter((s) => s.HoVaTen && s.SoCCCD);
  }

  // --- TỰ ĐỘNG HÓA PHÂN CÔNG GIÁO VIÊN QUA EXCEL (PHAN_GIAO_VIEN.xlsx) ---

  // Chuẩn hóa chuỗi tiếng Việt phục vụ so khớp mềm
  private normalizeVietnamese(str: string): string {
    if (!str) return '';
    return str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'd')
      .trim()
      .replace(/\s+/g, ' ');
  }

  // Bóc tách toàn bộ các sheet hợp lệ từ file Excel phân công giáo viên (tương thích PHAN_GIAO_VIEN.xlsx và các biến thể)
  private parseTeacherAssignmentExcel(buffer: Buffer) {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheets: {
      name: string;
      rowCount: number;
      assignments: {
        sheet: string;
        rowNum: number;
        hoTenHocVien: string;
        ngaySinh: string | null;
        soCCCD: string;
        soDienThoai: string;
        tenGiaoVien: string;
      }[];
    }[] = [];

    for (const sheetName of workbook.SheetNames) {
      const worksheet = workbook.Sheets[sheetName];
      const rows: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

      let headerIdx = -1;
      let colMap = { gvCol: -1, hoCol: -1, tenCol: -1, hoTenCol: -1, cccdCol: -1, phoneCol: -1, dobCol: -1 };

      for (let r = 0; r < Math.min(rows.length, 20); r++) {
        const row = rows[r];
        if (!Array.isArray(row)) continue;

        const normRow = row.map((cell) => this.normalizeVietnamese(String(cell || '')));
        const gvCol = normRow.findIndex(
          (c) => c.includes('ten giao vien') || c.includes('giao vien') || c === 'gv',
        );
        const hoCol = normRow.findIndex((c) => c === 'ho' || c === 'ho dem' || c === 'ho ten dem');
        const tenCol = normRow.findIndex((c) => c === 'ten');
        const hoTenCol = normRow.findIndex(
          (c) => c.includes('ho va ten') || c.includes('ho ten') || c.includes('hoc vien'),
        );
        const cccdCol = normRow.findIndex(
          (c) => c.includes('cmnd') || c.includes('cccd') || c.includes('cmt'),
        );
        const phoneCol = normRow.findIndex(
          (c) => c.includes('dien thoai') || c.includes('phone') || c.includes('sdt'),
        );
        const dobCol = normRow.findIndex(
          (c) => c.includes('ngay sinh') || c.includes('nam sinh') || c === 'dob',
        );

        if (gvCol !== -1 && (hoTenCol !== -1 || (hoCol !== -1 && tenCol !== -1))) {
          headerIdx = r;
          colMap = { gvCol, hoCol, tenCol, hoTenCol, cccdCol, phoneCol, dobCol };
          break;
        }
      }

      if (headerIdx !== -1) {
        const sheetAssignments: {
          sheet: string;
          rowNum: number;
          hoTenHocVien: string;
          ngaySinh: string | null;
          soCCCD: string;
          soDienThoai: string;
          tenGiaoVien: string;
        }[] = [];

        for (let r = headerIdx + 1; r < rows.length; r++) {
          const row = rows[r];
          if (!Array.isArray(row) || row.length === 0) continue;

          const tenGiaoVien = String(row[colMap.gvCol] || '').trim();
          if (!tenGiaoVien) continue;

          let hoTenHocVien = '';
          if (colMap.hoTenCol !== -1 && row[colMap.hoTenCol]) {
            hoTenHocVien = String(row[colMap.hoTenCol]).trim();
          } else if (colMap.hoCol !== -1 && colMap.tenCol !== -1) {
            const ho = String(row[colMap.hoCol] || '').trim();
            const ten = String(row[colMap.tenCol] || '').trim();
            hoTenHocVien = `${ho} ${ten}`.trim();
          }

          const cccd = colMap.cccdCol !== -1 ? String(row[colMap.cccdCol] || '').trim() : '';
          const phone = colMap.phoneCol !== -1 ? String(row[colMap.phoneCol] || '').trim() : '';
          const ngaySinh = colMap.dobCol !== -1 ? this.parseBirthDate(row[colMap.dobCol]) : null;

          // Lọc bỏ hàng tiêu đề nhóm (vd "5 Học viên", hoặc trùng tên giáo viên)
          const normHv = this.normalizeVietnamese(hoTenHocVien);
          const normGv = this.normalizeVietnamese(tenGiaoVien);
          if (!hoTenHocVien || normHv.includes('hoc vien') || normHv === normGv) {
            continue;
          }

          sheetAssignments.push({
            sheet: sheetName,
            rowNum: r + 1,
            hoTenHocVien,
            ngaySinh,
            soCCCD: cccd,
            soDienThoai: phone,
            tenGiaoVien,
          });
        }

        if (sheetAssignments.length > 0) {
          sheets.push({
            name: sheetName,
            rowCount: sheetAssignments.length,
            assignments: sheetAssignments,
          });
        }
      }
    }

    return { sheets };
  }

  // 3. Xem trước và đối soát phân công giáo viên từ Excel (hỗ trợ chọn sheet, đối soát ưu tiên CCCD -> Tên+Ngày sinh -> SĐT -> Tên duy nhất, chống trùng tên AMBIGUOUS)
  async previewTeacherAssignment(file: Express.Multer.File, classId: number, sheetName?: string) {
    if (!file) {
      throw new BadRequestException('Vui lòng tải lên tệp Excel phân công (.xlsx, .xls).');
    }

    // 1. Kiểm tra lớp học
    const lopHoc = await this.dataSource.query(
      `SELECT MaLopHoc, MaLopHocCode, TenLopHoc FROM dbo.LopHoc WHERE MaLopHoc = @0 AND DaXoa = 0`,
      [classId],
    );
    if (!lopHoc || lopHoc.length === 0) {
      throw new BadRequestException(`Không tìm thấy lớp học với ID #${classId}.`);
    }

    // 2. Parse toàn bộ các sheet hợp lệ trong file Excel
    const { sheets } = this.parseTeacherAssignmentExcel(file.buffer);
    if (!sheets || sheets.length === 0) {
      throw new BadRequestException('Không tìm thấy danh sách phân công học viên - giáo viên hợp lệ trong tệp Excel.');
    }

    // 3. Lấy danh sách toàn bộ giáo viên hợp lệ trong hệ thống
    const dbTeachers: any[] = await this.dataSource.query(
      `SELECT MaNguoiDung, HoVaTen, TenDangNhap, SoCCCD, SoDienThoai 
       FROM dbo.NguoiDung 
       WHERE MaVaiTro = 'TEACHER' AND DaXoa = 0 AND TrangThai = 1`,
    );

    // 4. Lấy danh sách học viên hiện đang ghi danh trong lớp (kèm NgaySinh)
    const dbStudentsRaw: any[] = await this.dataSource.query(
      `SELECT hl.MaDangKy, hl.MaHocVien, u.HoVaTen, u.SoCCCD, u.SoDienThoai, u.NgaySinh, hl.MaGiaoVien, gv.HoVaTen AS TenGiaoVienHienTai
       FROM dbo.HocVienLopHoc hl
       INNER JOIN dbo.NguoiDung u ON hl.MaHocVien = u.MaNguoiDung
       LEFT JOIN dbo.NguoiDung gv ON hl.MaGiaoVien = gv.MaNguoiDung
       WHERE hl.MaLopHoc = @0 AND hl.DaXoa = 0 AND u.DaXoa = 0`,
      [classId],
    );

    const dbStudents = dbStudentsRaw.map((s) => ({
      ...s,
      normName: this.normalizeVietnamese(s.HoVaTen),
      cleanCccd: String(s.SoCCCD || '').replace(/\D/g, '').replace(/^0+/, ''),
      cleanPhone: String(s.SoDienThoai || '').replace(/\D/g, '').replace(/^0+/, ''),
      isoDob: this.parseBirthDate(s.NgaySinh),
    }));

    // 5. Chọn sheet theo yêu cầu (hoặc tự động chọn sheet khớp nhiều học viên nhất trong lớp)
    let selectedSheet = sheetName?.trim() || '';
    let parsedAssignments: typeof sheets[number]['assignments'] = [];

    if (selectedSheet === '__ALL__') {
      parsedAssignments = sheets.flatMap((sh) => sh.assignments);
    } else if (selectedSheet) {
      const target = sheets.find((sh) => sh.name === selectedSheet);
      if (!target) {
        throw new BadRequestException(`Không tìm thấy sheet hợp lệ tên "${selectedSheet}" trong tệp Excel.`);
      }
      parsedAssignments = target.assignments;
    } else if (sheets.length === 1) {
      selectedSheet = sheets[0].name;
      parsedAssignments = sheets[0].assignments;
    } else {
      // Nhiều sheet hợp lệ: tự chọn sheet có số học viên khớp với lớp cao nhất
      let bestSheet = sheets[0];
      let bestScore = -1;
      for (const sh of sheets) {
        let score = 0;
        for (const row of sh.assignments) {
          const cleanCccd = row.soCCCD.replace(/\D/g, '').replace(/^0+/, '');
          const normName = this.normalizeVietnamese(row.hoTenHocVien);
          const hit = dbStudents.some(
            (s) => (cleanCccd && cleanCccd === s.cleanCccd) || (normName && normName === s.normName),
          );
          if (hit) score++;
        }
        if (score > bestScore) {
          bestScore = score;
          bestSheet = sh;
        }
      }
      selectedSheet = bestSheet.name;
      parsedAssignments = bestSheet.assignments;
    }

    // 6. Kiểm tra đối soát tài khoản giáo viên (chặt chẽ: exact-first, chỉ partial khi duy nhất)
    const uniqueTeacherNames = Array.from(new Set(parsedAssignments.map((a) => a.tenGiaoVien)));
    const teacherResultMap: Record<string, { status: 'MATCHED' | 'NOT_FOUND' | 'AMBIGUOUS'; teacher: any | null; candidates?: any[] }> = {};
    const missingTeachers: string[] = [];
    const ambiguousTeachers: string[] = [];

    for (const rawName of uniqueTeacherNames) {
      const matchRes = this.matchTeacherStrict(rawName, dbTeachers);
      teacherResultMap[rawName] = matchRes;
      if (matchRes.status === 'NOT_FOUND') {
        missingTeachers.push(rawName);
      } else if (matchRes.status === 'AMBIGUOUS') {
        ambiguousTeachers.push(rawName);
      }
    }

    // Đếm tần suất tên học viên trong chính file Excel để phát hiện trùng tên trong file
    const excelNameCounts = new Map<string, number>();
    for (const item of parsedAssignments) {
      const k = this.normalizeVietnamese(item.hoTenHocVien);
      excelNameCounts.set(k, (excelNameCounts.get(k) || 0) + 1);
    }

    // 7. Đối soát từng học viên theo thứ tự ưu tiên: CCCD -> Tên + Ngày sinh -> SĐT -> Tên duy nhất
    const assignmentPreviewList = parsedAssignments.map((item) => {
      const normItemName = this.normalizeVietnamese(item.hoTenHocVien);
      const cleanItemCccd = item.soCCCD.replace(/\D/g, '').replace(/^0+/, '');
      const cleanItemPhone = item.soDienThoai.replace(/\D/g, '').replace(/^0+/, '');
      const itemDob = item.ngaySinh;

      let trangThaiDoiSoat: 'MATCHED' | 'AMBIGUOUS' | 'NOT_FOUND' = 'NOT_FOUND';
      let phuongThucKhop: 'CCCD' | 'NAME_DOB' | 'PHONE' | 'NAME' | null = null;
      let lyDoKhongKhop: string | null = null;
      let matchedDbStudent: any = null;

      // Bước 1: So khớp theo Số CCCD/CMND
      if (cleanItemCccd) {
        const byCccd = dbStudents.filter((s) => s.cleanCccd && s.cleanCccd === cleanItemCccd);
        if (byCccd.length === 1) {
          matchedDbStudent = byCccd[0];
          trangThaiDoiSoat = 'MATCHED';
          phuongThucKhop = 'CCCD';
        } else if (byCccd.length > 1) {
          trangThaiDoiSoat = 'AMBIGUOUS';
          lyDoKhongKhop = `Trùng số CCCD (${item.soCCCD}) ở ${byCccd.length} học viên trong lớp.`;
        }
      }

      // Bước 2: So khớp theo Họ và tên + Ngày sinh
      if (trangThaiDoiSoat === 'NOT_FOUND' && normItemName && itemDob) {
        const byNameDob = dbStudents.filter((s) => s.normName === normItemName && s.isoDob === itemDob);
        if (byNameDob.length === 1) {
          matchedDbStudent = byNameDob[0];
          trangThaiDoiSoat = 'MATCHED';
          phuongThucKhop = 'NAME_DOB';
        } else if (byNameDob.length > 1) {
          trangThaiDoiSoat = 'AMBIGUOUS';
          lyDoKhongKhop = `Có ${byNameDob.length} học viên trùng cả họ tên và ngày sinh (${itemDob}).`;
        }
      }

      // Bước 3: So khớp theo Số điện thoại
      if (trangThaiDoiSoat === 'NOT_FOUND' && cleanItemPhone) {
        const byPhone = dbStudents.filter((s) => s.cleanPhone && s.cleanPhone === cleanItemPhone);
        if (byPhone.length === 1) {
          matchedDbStudent = byPhone[0];
          trangThaiDoiSoat = 'MATCHED';
          phuongThucKhop = 'PHONE';
        } else if (byPhone.length > 1) {
          trangThaiDoiSoat = 'AMBIGUOUS';
          lyDoKhongKhop = `Trùng số điện thoại (${item.soDienThoai}) ở ${byPhone.length} học viên.`;
        }
      }

      // Bước 4: So khớp theo Họ và tên (chỉ chấp nhận nếu KHÔNG trùng tên trong lớp VÀ không trùng tên trong Excel)
      if (trangThaiDoiSoat === 'NOT_FOUND' && normItemName) {
        const byName = dbStudents.filter((s) => s.normName === normItemName);
        const dupInExcel = (excelNameCounts.get(normItemName) || 0) >= 2;

        if (byName.length >= 2) {
          trangThaiDoiSoat = 'AMBIGUOUS';
          lyDoKhongKhop = `Có ${byName.length} học viên trùng họ tên "${item.hoTenHocVien}" trong lớp. Cần CCCD hoặc Ngày sinh khớp để phân biệt.`;
        } else if (dupInExcel) {
          trangThaiDoiSoat = 'AMBIGUOUS';
          lyDoKhongKhop = `Họ tên "${item.hoTenHocVien}" xuất hiện ${excelNameCounts.get(normItemName)} lần trong file Excel nhưng không có CCCD/Ngày sinh đối khớp duy nhất.`;
        } else if (byName.length === 1) {
          const candidate = byName[0];
          if (itemDob && candidate.isoDob && itemDob !== candidate.isoDob) {
            trangThaiDoiSoat = 'NOT_FOUND';
            lyDoKhongKhop = `Khác ngày sinh (Excel: ${itemDob} ≠ Hệ thống: ${candidate.isoDob}).`;
          } else {
            matchedDbStudent = candidate;
            trangThaiDoiSoat = 'MATCHED';
            phuongThucKhop = 'NAME';
          }
        } else {
          lyDoKhongKhop = 'Học viên chưa có trong danh sách lớp này.';
        }
      }

      const teacherRes = teacherResultMap[item.tenGiaoVien];
      const matchedTeacher = teacherRes?.status === 'MATCHED' ? teacherRes.teacher : null;

      return {
        sheet: item.sheet,
        rowNum: item.rowNum,
        hoTenHocVienExcel: item.hoTenHocVien,
        ngaySinhExcel: item.ngaySinh,
        soCCCDExcel: item.soCCCD,
        soDienThoaiExcel: item.soDienThoai,
        tenGiaoVienExcel: item.tenGiaoVien,
        giaoVienHopLe: !!matchedTeacher,
        trangThaiGiaoVien: teacherRes?.status || 'NOT_FOUND',
        thongTinGiaoVien: matchedTeacher
          ? {
              maGiaoVien: matchedTeacher.MaNguoiDung,
              hoVaTen: matchedTeacher.HoVaTen,
              tenDangNhap: matchedTeacher.TenDangNhap,
            }
          : null,
        hocVienTrongLop: matchedDbStudent
          ? {
              maHocVien: matchedDbStudent.MaHocVien,
              maDangKy: matchedDbStudent.MaDangKy,
              hoVaTen: matchedDbStudent.HoVaTen,
              soCCCD: matchedDbStudent.SoCCCD,
              ngaySinh: matchedDbStudent.isoDob,
              tenGiaoVienHienTai: matchedDbStudent.TenGiaoVienHienTai || 'Chưa phân công',
            }
          : null,
        trangThaiKhopHocVien: trangThaiDoiSoat === 'MATCHED',
        trangThaiDoiSoat,
        phuongThucKhop,
        lyDoKhongKhop,
      };
    });

    const soHocVienKhop = assignmentPreviewList.filter((a) => a.trangThaiDoiSoat === 'MATCHED').length;
    const soHocVienTrungTen = assignmentPreviewList.filter((a) => a.trangThaiDoiSoat === 'AMBIGUOUS').length;
    const isAllTeachersValid = missingTeachers.length === 0 && ambiguousTeachers.length === 0;

    let thongBao = '';
    if (!isAllTeachersValid) {
      const parts: string[] = [];
      if (missingTeachers.length > 0) {
        parts.push(`Không tìm thấy tài khoản giáo viên: ${missingTeachers.map((t) => `"${t}"`).join(', ')}`);
      }
      if (ambiguousTeachers.length > 0) {
        parts.push(`Tên giáo viên bị trùng nhiều tài khoản: ${ambiguousTeachers.map((t) => `"${t}"`).join(', ')}`);
      }
      thongBao = `${parts.join('. ')}. Vui lòng kiểm tra tài khoản giáo viên trước khi phân công!`;
    } else if (soHocVienTrungTen > 0) {
      thongBao = `Tệp Excel hợp lệ về giáo viên (${uniqueTeacherNames.length} GV), khớp ${soHocVienKhop} học viên. Lưu ý: có ${soHocVienTrungTen} dòng bị trùng tên (AMBIGUOUS) sẽ được bỏ qua để tránh gán nhầm!`;
    } else {
      thongBao = `Tệp Excel hợp lệ (Sheet "${selectedSheet === '__ALL__' ? 'Tất cả' : selectedSheet}"). Toàn bộ ${uniqueTeacherNames.length} giáo viên tồn tại trên hệ thống, khớp ${soHocVienKhop}/${dbStudents.length} học viên. Sẵn sàng phân công!`;
    }

    return {
      lopHoc: lopHoc[0],
      sheetNames: sheets.map((sh) => ({ name: sh.name, rowCount: sh.rowCount })),
      selectedSheet,
      tongSoPhanCongExcel: parsedAssignments.length,
      tongSoHocVienTrongLop: dbStudents.length,
      soHocVienKhop,
      soHocVienTrungTen,
      danhSachGiaoVienTrongFile: uniqueTeacherNames.map((name) => ({
        tenExcel: name,
        tonTaiTrongHeThong: teacherResultMap[name]?.status === 'MATCHED',
        trangThai: teacherResultMap[name]?.status || 'NOT_FOUND',
        thongTinGV: teacherResultMap[name]?.teacher || null,
      })),
      giaoVienChuaCoTaiKhoan: missingTeachers,
      giaoVienTrungTen: ambiguousTeachers,
      hopLe: isAllTeachersValid,
      thongBao,
      chiTietPhanCong: assignmentPreviewList,
    };
  }

  // 4. Thực thi phân công giáo viên vào CSDL (bọc trong 1 SQL Transaction duy nhất, bỏ qua dòng AMBIGUOUS)
  async assignTeachersFromExcel(file: Express.Multer.File, classId: number, executorId: number, sheetName?: string) {
    const preview = await this.previewTeacherAssignment(file, classId, sheetName);

    if (!preview.hopLe || preview.giaoVienChuaCoTaiKhoan.length > 0 || preview.giaoVienTrungTen.length > 0) {
      throw new BadRequestException(preview.thongBao);
    }

    const matchedList = preview.chiTietPhanCong.filter(
      (item) =>
        item.trangThaiDoiSoat === 'MATCHED' &&
        item.giaoVienHopLe &&
        item.hocVienTrongLop &&
        item.thongTinGiaoVien,
    );

    if (matchedList.length === 0) {
      throw new BadRequestException('Không tìm thấy học viên nào khớp duy nhất trong lớp với tệp Excel để phân công.');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    let updateCount = 0;
    const assignedTeachers = new Set<string>();

    try {
      for (const item of matchedList) {
        const maDangKy = item.hocVienTrongLop?.maDangKy;
        const maGiaoVien = item.thongTinGiaoVien?.maGiaoVien;

        if (maDangKy && maGiaoVien) {
          await queryRunner.query(
            `UPDATE dbo.HocVienLopHoc 
             SET MaGiaoVien = @0 
             WHERE MaDangKy = @1 AND DaXoa = 0`,
            [maGiaoVien, maDangKy],
          );
          updateCount++;
          assignedTeachers.add(item.thongTinGiaoVien!.hoVaTen);
        }
      }

      // Cập nhật giáo viên phụ trách chính của lớp nếu lớp chưa có giáo viên phụ trách
      const firstTeacherId = matchedList[0]?.thongTinGiaoVien?.maGiaoVien;
      if (firstTeacherId) {
        await queryRunner.query(
          `UPDATE dbo.LopHoc 
           SET MaGiaoVienPhuTrach = ISNULL(MaGiaoVienPhuTrach, @0), 
               NgayCapNhat = GETDATE() 
           WHERE MaLopHoc = @1 AND DaXoa = 0`,
          [firstTeacherId, classId],
        );
      }

      // Ghi nhật ký hệ thống ngay trong cùng Transaction
      await queryRunner.query(
        `INSERT INTO dbo.NhatKyHeThong (MaNguoiDung, HanhDong, DoiTuong, ChiTiet, NgayTao)
         VALUES (@0, N'PHAN_CONG_GIAO_VIEN_EXCEL', N'HocVienLopHoc', @1, GETDATE())`,
        [
          executorId,
          `Phân công tự động ${updateCount} học viên (Sheet: ${preview.selectedSheet}) cho các giáo viên: ${Array.from(assignedTeachers).join(', ')} trong lớp #${classId}` +
            (preview.soHocVienTrungTen > 0 ? ` (bỏ qua ${preview.soHocVienTrungTen} dòng trùng tên AMBIGUOUS)` : ''),
        ],
      );

      await queryRunner.commitTransaction();
    } catch (error) {
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
      }
      throw error;
    } finally {
      await queryRunner.release();
    }

    return {
      success: true,
      thongBao:
        `Phân công giáo viên thành công! Đã gán ${updateCount} học viên cho các giáo viên phụ trách (${Array.from(assignedTeachers).join(', ')})` +
        (preview.soHocVienTrungTen > 0 ? `. Đã bỏ qua an toàn ${preview.soHocVienTrungTen} dòng trùng tên (AMBIGUOUS).` : '.'),
      soLuongHocVienPhanCong: updateCount,
      soLuongBoQuaTrungTen: preview.soHocVienTrungTen,
      selectedSheet: preview.selectedSheet,
      lopHoc: preview.lopHoc,
      danhSachGiaoVien: Array.from(assignedTeachers),
    };
  }
}
