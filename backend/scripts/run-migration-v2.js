const fs = require('fs');
const path = require('path');

const backendDir = path.resolve(__dirname, '..');
const projectRoot = path.resolve(backendDir, '..');
const envPath = path.join(backendDir, '.env');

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
    connectTimeout: 30000,
    requestTimeout: 60000,
  },
  pool: { max: 1, min: 1 },
});

async function runSqlFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  // Tách theo dòng GO độc lập (SQL Server batch separator)
  const batches = raw
    .split(/^\s*GO\s*$/im)
    .map((b) => b.trim())
    .filter((b) => b.length > 0);

  console.log(`Đang thực thi ${path.basename(filePath)} (${batches.length} batches)...`);
  // Bật ANSI_NULLS & QUOTED_IDENTIFIER ở cấp session để tương thích Filtered Unique Indexes
  await dataSource.query(`SET ANSI_NULLS ON; SET QUOTED_IDENTIFIER ON;`);
  for (let i = 0; i < batches.length; i++) {
    const rawBatch = batches[i];
    // SQL Server yêu cầu CREATE/ALTER PROCEDURE là câu lệnh đầu tiên trong batch
    const isRoutineBatch = /(?:^|\n)\s*(?:CREATE|ALTER)\s+(?:OR\s+ALTER\s+)?(?:PROCEDURE|PROC|VIEW|FUNCTION|TRIGGER)\b/i.test(rawBatch);
    const batch = isRoutineBatch
      ? rawBatch
      : `SET ANSI_NULLS ON;\nSET QUOTED_IDENTIFIER ON;\n${rawBatch}`;
    await dataSource.query(batch);
    console.log(`  ✓ Batch ${i + 1}/${batches.length} thành công.`);
  }
}

async function main() {
  const targetFile = process.argv[2]
    ? path.resolve(process.argv[2])
    : path.join(projectRoot, 'sql', '04_migration_v2_data_integrity.sql');

  if (!fs.existsSync(targetFile)) {
    throw new Error(`Không tìm thấy file SQL: ${targetFile}`);
  }

  await dataSource.initialize();
  console.log(`✓ Kết nối thành công SQL Server (${env.DB_HOST}:${port || env.DB_INSTANCE}/${env.DB_NAME}).`);
  await runSqlFile(targetFile);
  await dataSource.destroy();
  console.log('>>> MIGRATION HOÀN TẤT THÀNH CÔNG! <<<');
}

main().catch((err) => {
  console.error('LỖI MIGRATION:', err.message);
  process.exit(1);
});
