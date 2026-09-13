import { Global, Module } from '@nestjs/common';
import { PostgresqlService } from './postgresql.service';
import { PrismaTransactionManager } from './prisma-transaction-manager';
import { TransactionManager } from './transaction-manager';

@Global()
@Module({
  imports: [],
  providers: [
    PostgresqlService,
    PrismaTransactionManager,
    {
      provide: TransactionManager,
      useExisting: PrismaTransactionManager,
    },
  ],
  exports: [PostgresqlService, TransactionManager, PrismaTransactionManager],
})
export class DatabaseModule {}
