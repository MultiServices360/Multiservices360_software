import {
  Inject,
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import type { Prisma } from '@ms360/database';
import { DatabaseFactory, PrismaClient } from '@ms360/database';

import { ConfigService } from '../config/config.service';

@Injectable()
export class PostgresqlService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(
    @Inject(ConfigService) readonly configService: ConfigService,
  ) {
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

  async runInTransaction<T>(
    fn: (tx: Prisma.TransactionClient) => Promise<T>,
    options?: {
      isolationLevel?: Prisma.TransactionIsolationLevel;
    },
  ): Promise<T> {
    return this.$transaction(fn, options);
  }
}
