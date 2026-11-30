/**
 * Script chuẩn hóa lưu trữ Avatar (Giai đoạn 4.1):
 * 1. Đọc cấu hình kết nối SQL Server từ backend/.env
 * 2. Chuyển toàn bộ AvatarUrl dạng Base64 trong dbo.NguoiDung sang file .jpg chuẩn (300x300) trong backend/uploads/avatars/
 * 3. Cập nhật NguoiDung.AvatarUrl thành đường dẫn tương đối (/uploads/avatars/<filename>)
 * 4. Thu nhỏ cột dbo.NguoiDung.AvatarUrl về NVARCHAR(500) NULL
 * 5. Xóa toàn bộ file ảnh mồ côi trong backend/uploads/avatars/ không còn được bất kỳ user nào tham chiếu
 */
const fs = require('fs');
const path = require('path');

const backendDir = path.resolve(__dirname, '..');
const envPath = path.join(backendDir, '.env');
const uploadsDir = path.join(backendDir, 'uploads', 'avatars');

const env = {};
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .forEach((line) => {
      const m = line.match(/^\s*([^#=]+?)\s*=\s*(.*)\s*$/);
      if (m) env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    });
}

const { DataSource } = require(path.join(backendDir, 'node_modules', 'typeorm'));
const sharp = require(path.join(backendDir, 'node_modules', 'sharp'));

const port = env.DB_PORT ? parseInt(env.DB_PORT, 10) : undefined;
const dataSource = new DataSource({
  type: 'mssql',
  host: env.DB_HOST || '127.0.0.1',
  port,
  username: env.DB_USERNAME || 'sa',
  password: env.DB_PASSWORD,
  database: env.DB_NAME || 'QL_DaoTaoLaiXe',
  options: {
    encrypt: env.DB_ENCRYPT === 'true',
    trustServerCertificate: true,
    instanceName: port ? undefined : env.DB_INSTANCE,
  },
  pool: { max: 2, min: 1 },
});

async function main() {
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  await dataSource.initialize();
  console.log(`✓ Kết nối SQL Server (${env.DB_HOST}:${port || env.DB_INSTANCE}/${env.DB_NAME})`);

  const users = await dataSource.query(
    `SELECT MaNguoiDung, TenDangNhap, AvatarUrl FROM dbo.NguoiDung ORDER BY MaNguoiDung ASC`,
  );

  let convertedBase64 = 0;
  let clearedBroken = 0;
  const referencedFiles = new Set();

  for (const u of users) {
    const raw = u.AvatarUrl;
    if (!raw || typeof raw !== 'string' || !raw.trim()) continue;

    const trimmed = raw.trim();
    if (trimmed.startsWith('data:image/')) {
      const base64Part = trimmed.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
      const buf = Buffer.from(base64Part, 'base64');
      const fileName = `avatar-user-${u.MaNguoiDung}-${Date.now()}.jpg`;
      const targetPath = path.join(uploadsDir, fileName);

      await sharp(buf)
        .resize(300, 300, { fit: 'cover', withoutEnlargement: true })
        .jpeg({ quality: 85 })
        .toFile(targetPath);

      const relUrl = `/uploads/avatars/${fileName}`;
      await dataSource.query(
        `UPDATE dbo.NguoiDung SET AvatarUrl = @0, NgayCapNhat = GETDATE() WHERE MaNguoiDung = @1`,
        [relUrl, u.MaNguoiDung],
      );
      referencedFiles.add(fileName);
      convertedBase64++;
    } else if (trimmed.startsWith('/uploads/avatars/')) {
      const fileName = path.basename(trimmed);
      const diskPath = path.join(uploadsDir, fileName);
      if (fs.existsSync(diskPath)) {
        referencedFiles.add(fileName);
      } else {
        await dataSource.query(
          `UPDATE dbo.NguoiDung SET AvatarUrl = NULL, NgayCapNhat = GETDATE() WHERE MaNguoiDung = @0`,
          [u.MaNguoiDung],
        );
        clearedBroken++;
      }
    }
  }

  // Kiểm tra chắc chắn không còn chuỗi > 500 ký tự trước khi ALTER COLUMN
  const longRows = await dataSource.query(
    `SELECT COUNT(1) AS cnt FROM dbo.NguoiDung WHERE LEN(AvatarUrl) > 500`,
  );
  if (Number(longRows?.[0]?.cnt || 0) === 0) {
    await dataSource.query(`ALTER TABLE dbo.NguoiDung ALTER COLUMN AvatarUrl NVARCHAR(500) NULL`);
    console.log('✓ Đã thu nhỏ cột dbo.NguoiDung.AvatarUrl về NVARCHAR(500) NULL');
  } else {
    console.warn(`! Vẫn còn ${longRows[0].cnt} bản ghi AvatarUrl > 500 ký tự, chưa ALTER COLUMN.`);
  }

  // Dọn toàn bộ file ảnh mồ côi không được user nào tham chiếu
  const allDiskFiles = fs.readdirSync(uploadsDir).filter((f) => {
    const fp = path.join(uploadsDir, f);
    return fs.statSync(fp).isFile();
  });

  let deletedOrphans = 0;
  let freedBytes = 0;
  for (const file of allDiskFiles) {
    if (!referencedFiles.has(file)) {
      const fp = path.join(uploadsDir, file);
      const stat = fs.statSync(fp);
      fs.unlinkSync(fp);
      deletedOrphans++;
      freedBytes += stat.size;
    }
  }

  const remainingFiles = fs.readdirSync(uploadsDir).filter((f) => fs.statSync(path.join(uploadsDir, f)).isFile());
  console.log('=== KẾT QUẢ DỌN DẸP AVATAR ===');
  console.log({
    tongUser: users.length,
    convertedBase64,
    clearedBroken,
    activeAvatarPathsInDb: referencedFiles.size,
    diskFilesBefore: allDiskFiles.length,
    deletedOrphans,
    freedKB: Math.round((freedBytes / 1024) * 10) / 10,
    diskFilesAfter: remainingFiles.length,
  });

  await dataSource.destroy();
}

main().catch((err) => {
  console.error('LỖI CLEANUP AVATARS:', err.message || err);
  process.exit(1);
});
