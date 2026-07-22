import { Injectable } from '@nestjs/common';
import { ConfigService } from '../config/index.js';
import { DatabaseFactory, PrismaClient } from '@ms360/database';

@Injectable()
export class PostgresqlService extends PrismaClient {
  constructor(readonly configService: ConfigService) {
    super(
      DatabaseFactory.getConfig({
        connectionString: configService.databaseUrl,
        isProduction: configService.isProduction,
        providers: configService.databaseProvider,
        ssl: configService.databaseSsl,
      }),
    );
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
