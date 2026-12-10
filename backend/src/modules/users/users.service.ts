import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import * as path from 'path';
import * as fs from 'fs';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const sharp = require('sharp');
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUserDto } from './dto/query-user.dto';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(private readonly dataSource: DataSource) {}

  async getUsersPaged(query: QueryUserDto) {
    const {
      tuKhoa = null,
      maVaiTro = null,
      trangThai = null,
      trangHienTai = 1,
      soBanGhiMoiTrang = 10,
      sapXepTheo = 'NgayTao',
      huongSapXep = 'DESC',
    } = query;

    // TypeORM query mssql đa result set
    const result = await this.dataSource.query(
      `EXEC dbo.sp_LayDanhSachNguoiDungPhanTrang 
        @TuKhoa = @0, 
        @MaVaiTro = @1, 
        @TrangThai = @2, 
        @TrangHienTai = @3, 
        @SoBanGhiMoiTrang = @4, 
        @SapXepTheo = @5, 
        @HuongSapXep = @6`,
      [
        tuKhoa ? tuKhoa.trim() : null,
        maVaiTro || null,
        trangThai !== undefined && trangThai !== null ? (trangThai === 1 ? 1 : 0) : null,
        Number(trangHienTai),
        Number(soBanGhiMoiTrang),
        sapXepTheo,
        huongSapXep,
      ],
    );

    let danhSach = Array.isArray(result) ? (Array.isArray(result[0]) ? result[0] : result) : [];

    const tongSoBanGhi =
      danhSach.length > 0 && danhSach[0].TongSoBanGhi !== undefined
        ? Number(danhSach[0].TongSoBanGhi)
        : danhSach.length;

    const soBanGhi = Number(soBanGhiMoiTrang);
    const tongSoTrang = soBanGhi <= 0 ? 1 : Math.ceil(tongSoBanGhi / soBanGhi);

    const phanTrang = {
      tongSoBanGhi,
      trangHienTai: Number(trangHienTai),
      soBanGhiMoiTrang: soBanGhi,
      tongSoTrang,
    };

    // Loại bỏ trường TongSoBanGhi khỏi từng dòng trả về cho gọn gàng
    danhSach = danhSach.map(({ TongSoBanGhi, ...rest }) => rest);

    return {
      danhSach,
      phanTrang,
    };
  }

  async createUser(dto: CreateUserDto, executorId: number) {
    // Với học viên, nếu không nhập mật khẩu riêng thì mặc định lấy số CCCD (fallback về tên đăng nhập)
    const rawPassword =
      dto.matKhau && dto.matKhau.trim().length > 0
        ? dto.matKhau.trim()
        : dto.maVaiTro === 'STUDENT' && dto.soCCCD && dto.soCCCD.trim().length > 0
          ? dto.soCCCD.trim()
          : dto.tenDangNhap.trim();
    if (rawPassword.length < 6) {
      throw new BadRequestException('Mật khẩu khởi tạo phải từ 6 ký tự trở lên.');
    }
    const matKhauHash = bcrypt.hashSync(rawPassword, 10);

    const result = await this.dataSource.query(
      `EXEC dbo.sp_ThemNguoiDung 
        @TenDangNhap = @0, 
        @MatKhauHash = @1, 
        @HoVaTen = @2, 
        @SoCCCD = @3, 
        @SoDienThoai = @4, 
        @Email = @5, 
        @MaVaiTro = @6, 
        @NguoiThucHien = @7,
        @NgaySinh = @8,
        @DiaChiThuongTru = @9,
        @GioiTinh = @10`,
      [
        dto.tenDangNhap.trim(),
        matKhauHash,
        dto.hoVaTen.trim(),
        dto.soCCCD ? dto.soCCCD.trim() : null,
        dto.soDienThoai ? dto.soDienThoai.trim() : null,
        dto.email ? dto.email.trim() : null,
        dto.maVaiTro,
        executorId,
        dto.ngaySinh ? dto.ngaySinh.trim() : null,
        dto.diaChiThuongTru ? dto.diaChiThuongTru.trim() : null,
        dto.gioiTinh ? dto.gioiTinh.trim() : null,
      ],
    );

    const maNguoiDung = Array.isArray(result) && result[0] ? result[0].MaNguoiDung : null;

    return {
      maNguoiDung,
      tenDangNhap: dto.tenDangNhap,
      hoVaTen: dto.hoVaTen,
      maVaiTro: dto.maVaiTro,
    };
  }

  async updateUser(id: number, dto: UpdateUserDto, executorId: number) {
    // 1. Kiểm tra tồn tại
    const existing = await this.dataSource.query(
      `SELECT MaNguoiDung, TenDangNhap, HoVaTen, MaVaiTro FROM dbo.NguoiDung WHERE MaNguoiDung = @0 AND DaXoa = 0`,
      [id],
    );
    if (!existing || existing.length === 0) {
      throw new Error(`Người dùng ID #${id} không tồn tại hoặc đã bị xóa.`);
    }

    // 2. Kiểm tra trùng tên đăng nhập nếu có đổi
    const newUsername = dto.tenDangNhap ? dto.tenDangNhap.trim() : null;
    if (newUsername && newUsername.toLowerCase() !== existing[0].TenDangNhap.toLowerCase()) {
      const dup = await this.dataSource.query(
        `SELECT MaNguoiDung FROM dbo.NguoiDung WHERE TenDangNhap = @0 AND MaNguoiDung <> @1 AND DaXoa = 0`,
        [newUsername, id],
      );
      if (dup && dup.length > 0) {
        throw new Error(`Tên đăng nhập "${newUsername}" đã được sử dụng bởi người dùng khác.`);
      }
    }

    // 2b. Kiểm tra trùng CCCD nếu có truyền lên và khác rỗng
    const hasSoCCCD = dto.soCCCD !== undefined;
    const trimmedCCCD = hasSoCCCD && dto.soCCCD ? dto.soCCCD.trim() : '';
    if (hasSoCCCD && trimmedCCCD.length > 0) {
      const dupCccd = await this.dataSource.query(
        `SELECT MaNguoiDung FROM dbo.NguoiDung WHERE SoCCCD = @0 AND MaNguoiDung <> @1 AND DaXoa = 0`,
        [trimmedCCCD, id],
      );
      if (dupCccd && dupCccd.length > 0) {
        throw new Error(`Số CCCD "${trimmedCCCD}" đã được sử dụng bởi người dùng khác.`);
      }
    }

    // 3. Hash mật khẩu nếu có truyền vào
    let matKhauHash: string | null = null;
    if (dto.matKhau && dto.matKhau.trim().length > 0) {
      matKhauHash = await bcrypt.hash(dto.matKhau.trim(), 10);
    }

    // 4. Cập nhật từng phần (Partial Update): CHỈ ghi đè các trường thực sự được gửi lên; trường không gửi giữ nguyên giá trị cũ
    const trimmedHoVaTen = dto.hoVaTen && dto.hoVaTen.trim().length > 0 ? dto.hoVaTen.trim() : null;
    const hasSoDienThoai = dto.soDienThoai !== undefined;
    const hasEmail = dto.email !== undefined;
    const hasNgaySinh = dto.ngaySinh !== undefined;
    const hasDiaChi = dto.diaChiThuongTru !== undefined;
    const hasGioiTinh = dto.gioiTinh !== undefined;

    await this.dataSource.query(
      `UPDATE dbo.NguoiDung
       SET HoVaTen = ISNULL(@0, HoVaTen),
           TenDangNhap = CASE WHEN @1 IS NOT NULL THEN @1 ELSE TenDangNhap END,
           SoCCCD = CASE WHEN @2 = 1 THEN NULLIF(@3, N'') ELSE SoCCCD END,
           SoDienThoai = CASE WHEN @4 = 1 THEN NULLIF(@5, N'') ELSE SoDienThoai END,
           Email = CASE WHEN @6 = 1 THEN NULLIF(@7, N'') ELSE Email END,
           MaVaiTro = ISNULL(@8, MaVaiTro),
           MatKhauHash = CASE WHEN @9 IS NOT NULL THEN @9 ELSE MatKhauHash END,
           TrangThai = CASE WHEN @10 IS NOT NULL THEN @10 ELSE TrangThai END,
           NgaySinh = CASE WHEN @11 = 1 THEN TRY_CAST(@12 AS DATE) ELSE NgaySinh END,
           DiaChiThuongTru = CASE WHEN @13 = 1 THEN NULLIF(@14, N'') ELSE DiaChiThuongTru END,
           GioiTinh = CASE WHEN @15 = 1 THEN NULLIF(@16, N'') ELSE GioiTinh END,
           NgayCapNhat = GETDATE()
       WHERE MaNguoiDung = @17 AND DaXoa = 0`,
      [
        trimmedHoVaTen,
        newUsername,
        hasSoCCCD ? 1 : 0,
        hasSoCCCD ? trimmedCCCD : null,
        hasSoDienThoai ? 1 : 0,
        hasSoDienThoai && dto.soDienThoai ? dto.soDienThoai.trim() : '',
        hasEmail ? 1 : 0,
        hasEmail && dto.email ? dto.email.trim() : '',
        dto.maVaiTro || null,
        matKhauHash,
        dto.trangThai !== undefined ? (dto.trangThai ? 1 : 0) : null,
        hasNgaySinh ? 1 : 0,
        hasNgaySinh && dto.ngaySinh ? dto.ngaySinh.trim() : null,
        hasDiaChi ? 1 : 0,
        hasDiaChi && dto.diaChiThuongTru ? dto.diaChiThuongTru.trim() : null,
        hasGioiTinh ? 1 : 0,
        hasGioiTinh && dto.gioiTinh ? dto.gioiTinh.trim() : null,
        id,
      ],
    );

    return {
      maNguoiDung: id,
      hoVaTen: trimmedHoVaTen || existing[0].HoVaTen,
      tenDangNhap: newUsername || existing[0].TenDangNhap,
      maVaiTro: dto.maVaiTro || existing[0].MaVaiTro,
    };
  }

  async resetPassword(id: number, newPassword: string, executorId: number) {
    const trimmed = (newPassword || '').trim();
    if (trimmed.length < 6) {
      throw new BadRequestException('Mật khẩu mới phải từ 6 ký tự trở lên.');
    }

    const existing = await this.dataSource.query(
      `SELECT MaNguoiDung, TenDangNhap FROM dbo.NguoiDung WHERE MaNguoiDung = @0 AND DaXoa = 0`,
      [id],
    );
    if (!existing || existing.length === 0) {
      throw new BadRequestException(`Người dùng ID #${id} không tồn tại hoặc đã bị xóa.`);
    }

    const matKhauHash = await bcrypt.hash(trimmed, 10);

    // Chỉ cập nhật MatKhauHash (và yêu cầu đổi mật khẩu lần đầu nếu đặt lại mật khẩu cho Học viên)
    await this.dataSource.query(
      `UPDATE dbo.NguoiDung
       SET MatKhauHash = @0,
           BatBuocDoiMatKhau = CASE WHEN MaVaiTro = N'STUDENT' THEN 1 ELSE BatBuocDoiMatKhau END,
           NgayCapNhat = GETDATE()
       WHERE MaNguoiDung = @1 AND DaXoa = 0`,
      [matKhauHash, id],
    );

    try {
      await this.dataSource.query(
        `INSERT INTO dbo.NhatKyHeThong (MaNguoiDung, HanhDong, DoiTuong, ChiTiet, NgayTao)
         VALUES (@0, N'DOI_MAT_KHAU_ADMIN', N'NguoiDung', @1, GETDATE())`,
        [executorId, `Admin đặt lại mật khẩu cho tài khoản ID: ${id} (@${existing[0].TenDangNhap})`],
      );
    } catch {}

    return {
      maNguoiDung: id,
      tenDangNhap: existing[0].TenDangNhap,
    };
  }

  async changeStatus(id: number, status: boolean, executorId: number) {
    const result = await this.dataSource.query(
      `EXEC dbo.sp_ChuyenTrangThaiTaiKhoan 
        @MaNguoiDung = @0, 
        @TrangThaiMoi = @1, 
        @NguoiThucHien = @2`,
      [id, status ? 1 : 0, executorId],
    );

    return {
      maNguoiDung: id,
      trangThai: status,
    };
  }

  async deleteUser(id: number, executorId: number) {
    const existing = await this.dataSource.query(
      `SELECT MaNguoiDung, AvatarUrl FROM dbo.NguoiDung WHERE MaNguoiDung = @0`,
      [id],
    );

    await this.dataSource.query(
      `EXEC dbo.sp_XoaNguoiDung 
        @MaNguoiDung = @0, 
        @NguoiThucHien = @1`,
      [id, executorId],
    );

    // Xóa tệp ảnh đại diện vật lý trên ổ đĩa nếu có
    const avatarUrl = existing?.[0]?.AvatarUrl;
    if (avatarUrl && avatarUrl.startsWith('/uploads/avatars/')) {
      try {
        const filePath = path.join(process.cwd(), avatarUrl);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch {}
    }

    return {
      maNguoiDung: id,
      daXoa: true,
    };
  }

  // Cập nhật ảnh đại diện cá nhân theo quy trình lưu ảnh
  async updateAvatar(userId: number, file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn tệp hình ảnh để tải lên.');
    }

    // 1. Kiểm tra magic bytes / tính hợp lệ của ảnh bằng Sharp
    let metadata;
    try {
      metadata = await sharp(file.buffer).metadata();
    } catch {
      throw new BadRequestException('Tệp tải lên không phải là định dạng hình ảnh hợp lệ.');
    }

    const allowedFormats = ['jpeg', 'png', 'webp', 'jpg'];
    if (!metadata.format || !allowedFormats.includes(metadata.format.toLowerCase())) {
      throw new BadRequestException('Chỉ chấp nhận các định dạng ảnh: JPEG, PNG, WEBP.');
    }

    // 2. Thư mục đích
    const uploadDir = path.join(process.cwd(), 'uploads', 'avatars');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // 3. Tên file ngẫu nhiên an toàn (chuẩn hóa định dạng .jpg)
    const fileName = `avatar-${userId}-${Date.now()}-${Math.round(Math.random() * 1e6)}.jpg`;
    const targetPath = path.join(uploadDir, fileName);

    // 4. Lấy thông tin avatar cũ để dọn dẹp sau khi lưu thành công
    const user = await this.dataSource.query(
      `SELECT AvatarUrl FROM dbo.NguoiDung WHERE MaNguoiDung = @0 AND DaXoa = 0`,
      [userId],
    );
    const oldAvatarUrl = user?.[0]?.AvatarUrl;

    try {
      // 5. Tối ưu và lưu file vật lý bằng Sharp (chuẩn hóa 300x300, JPEG chất lượng cao tối ưu dung lượng)
      const outputBuffer = await sharp(file.buffer)
        .resize(300, 300, { fit: 'cover', withoutEnlargement: true })
        .jpeg({ quality: 85 })
        .toBuffer();

      await fs.promises.writeFile(targetPath, outputBuffer);

      // Chỉ lưu đường dẫn tương đối gọn nhẹ vào CSDL (không lưu Base64 phình bảng NguoiDung)
      const newAvatarUrl = `/uploads/avatars/${fileName}`;

      // 6. Cập nhật đường dẫn trong CSDL (cột NVARCHAR(500))
      await this.dataSource.query(
        `UPDATE dbo.NguoiDung 
         SET AvatarUrl = @0, NgayCapNhat = GETDATE() 
         WHERE MaNguoiDung = @1 AND DaXoa = 0`,
        [newAvatarUrl, userId],
      );

      // 7. Dọn dẹp avatar cũ nếu có trên đĩa
      if (oldAvatarUrl && typeof oldAvatarUrl === 'string' && oldAvatarUrl.startsWith('/uploads/avatars/') && oldAvatarUrl !== newAvatarUrl) {
        const oldFile = path.join(process.cwd(), oldAvatarUrl);
        if (fs.existsSync(oldFile)) {
          try {
            fs.unlinkSync(oldFile);
          } catch {
            // ignore
          }
        }
      }

      this.logger.log(`Tài khoản #${userId} đã cập nhật ảnh đại diện thành công -> ${newAvatarUrl}`);
      return {
        avatarUrl: newAvatarUrl,
      };
    } catch (error) {
      // Rollback: xóa file vừa lưu nếu cập nhật CSDL thất bại
      if (fs.existsSync(targetPath)) {
        try {
          fs.unlinkSync(targetPath);
        } catch {}
      }
      throw error;
    }
  }

  // Lấy chi tiết các lớp học và học viên do giáo viên phụ trách
  async getTeacherAssignments(teacherId: number) {
    const teacher = await this.dataSource.query(
      `SELECT MaNguoiDung, HoVaTen, TenDangNhap, SoCCCD, SoDienThoai, Email, AvatarUrl, TrangThai, NgayTao
       FROM dbo.NguoiDung 
       WHERE MaNguoiDung = @0 AND DaXoa = 0`,
      [teacherId],
    );
    if (!teacher || teacher.length === 0) {
      throw new Error(`Giáo viên ID #${teacherId} không tồn tại.`);
    }

    // 1. Danh sách lớp học / khóa học phụ trách
    const classes = await this.dataSource.query(
      `SELECT DISTINCT
          l.MaLopHoc,
          l.MaLopHocCode,
          l.TenLopHoc,
          k.TenKhoaHoc,
          k.MaHangGPLX,
          l.NgayKhaiGiang,
          l.NgayBeGiang,
          l.TrangThai,
          (SELECT COUNT(1) FROM dbo.HocVienLopHoc s WHERE s.MaLopHoc = l.MaLopHoc AND s.DaXoa = 0) AS SiSoHocVien,
          (SELECT COUNT(1) FROM dbo.HocVienLopHoc hl WHERE hl.MaLopHoc = l.MaLopHoc AND hl.MaGiaoVien = @0 AND hl.DaXoa = 0) AS SoHocVienPhuTrachTrongLop,
          CASE WHEN l.MaGiaoVienPhuTrach = @0 THEN 1 ELSE 0 END AS LaGiaoVienChuNhiem
       FROM dbo.LopHoc l
       INNER JOIN dbo.KhoaHoc k ON l.MaKhoaHoc = k.MaKhoaHoc
       LEFT JOIN dbo.HocVienLopHoc hl ON l.MaLopHoc = hl.MaLopHoc AND hl.DaXoa = 0
       WHERE (l.MaGiaoVienPhuTrach = @0 OR hl.MaGiaoVien = @0) AND l.DaXoa = 0
       ORDER BY l.NgayKhaiGiang DESC`,
      [teacherId],
    );

    // 2. Danh sách học viên trực tiếp phụ trách
    const students = await this.dataSource.query(
      `SELECT 
          u.MaNguoiDung AS MaHocVien,
          u.HoVaTen,
          u.TenDangNhap,
          u.SoCCCD,
          u.SoDienThoai,
          u.Email,
          u.AvatarUrl,
          l.MaLopHoc,
          l.TenLopHoc,
          k.TenKhoaHoc,
          k.MaHangGPLX,
          hl.NgayGhiDanh,
          hl.TrangThaiHocTap,
          COUNT(DISTINCT t.MaBaiGiang) AS SoBaiDaHoc,
          ROUND(CAST(ISNULL(SUM(t.ThoiGianHocGiay), 0) AS FLOAT) / 60, 1) AS TongThoiGianHocPhut
       FROM dbo.HocVienLopHoc hl
       INNER JOIN dbo.NguoiDung u ON hl.MaHocVien = u.MaNguoiDung AND u.DaXoa = 0
       INNER JOIN dbo.LopHoc l ON hl.MaLopHoc = l.MaLopHoc AND l.DaXoa = 0
       INNER JOIN dbo.KhoaHoc k ON l.MaKhoaHoc = k.MaKhoaHoc
       LEFT JOIN dbo.TienDoHocTap t ON u.MaNguoiDung = t.MaHocVien
       WHERE (hl.MaGiaoVien = @0 OR (hl.MaGiaoVien IS NULL AND l.MaGiaoVienPhuTrach = @0)) AND hl.DaXoa = 0
       GROUP BY 
          u.MaNguoiDung, u.HoVaTen, u.TenDangNhap, u.SoCCCD, u.SoDienThoai, u.Email, u.AvatarUrl,
          l.MaLopHoc, l.TenLopHoc, k.TenKhoaHoc, k.MaHangGPLX, hl.NgayGhiDanh, hl.TrangThaiHocTap
       ORDER BY l.TenLopHoc ASC, u.HoVaTen ASC`,
      [teacherId],
    );

    return {
      thongTinGiaoVien: teacher[0],
      danhSachLopPhuTrach: classes,
      danhSachHocVienPhuTrach: students,
      tongSoLop: classes.length,
      tongSoHocVien: students.length,
    };
  }
}
