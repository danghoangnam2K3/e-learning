import { Module, Logger } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

const dbLogger = new Logger('DatabaseModule');

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const portStr = configService.get<string>('DB_PORT');
        const port = portStr ? parseInt(portStr, 10) : undefined;
        // Nếu đã chỉ định port thì kết nối thẳng theo TCP port, tránh phụ thuộc SQL Browser UDP 1434
        const instanceName = port ? undefined : configService.get<string>('DB_INSTANCE');

        // Tự động mở rộng Connection Pool cho cổng TCP chuẩn (1433);
        // chỉ giữ max: 1 nếu đang kết nối tạm qua cổng DAC 58222 mà chưa cấu hình DB_POOL_MAX
        const isDacPort = port === 58222;
        const poolMaxStr = configService.get<string>('DB_POOL_MAX');
        const poolMinStr = configService.get<string>('DB_POOL_MIN');
        const poolMax = poolMaxStr ? parseInt(poolMaxStr, 10) : isDacPort ? 1 : 15;
        const poolMin = poolMinStr ? parseInt(poolMinStr, 10) : isDacPort ? 1 : 2;

        if (isDacPort) {
          dbLogger.warn(
            'Đang kết nối SQL Server qua cổng DAC 58222 (giới hạn 1 kết nối). Hãy bật TCP/IP cổng 1433 cho SQL2019 và đặt DB_PORT=1433 trong .env để kích hoạt Connection Pool (max=15).',
          );
        }

        return {
          type: 'mssql',
          host: configService.get<string>('DB_HOST', '127.0.0.1'),
          port: port,
          username: configService.get<string>('DB_USERNAME', 'sa'),
          password: configService.get<string>('DB_PASSWORD'),
          database: configService.get<string>('DB_NAME', 'QL_DaoTaoLaiXe'),
          options: {
            encrypt: configService.get<string>('DB_ENCRYPT') === 'true',
            trustServerCertificate: configService.get<string>('DB_TRUST_SERVER_CERTIFICATE', 'true') === 'true',
            instanceName: instanceName,
            connectTimeout: parseInt(configService.get<string>('DB_CONNECTION_TIMEOUT', '30000'), 10),
            requestTimeout: parseInt(configService.get<string>('DB_REQUEST_TIMEOUT', '30000'), 10),
          },
          extra: {
            pool: {
              max: poolMax,
              min: poolMin,
              idleTimeoutMillis: 300000,
            },
          },
          pool: {
            max: poolMax,
            min: poolMin,
            idleTimeoutMillis: 300000,
          },
          synchronize: false, // Quản lý schema bằng các file SQL migration / schema chuẩn
          autoLoadEntities: false,
          logging: configService.get<string>('NODE_ENV') === 'development' ? ['error', 'warn'] : false,
        };
      },
    }),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
