import { Module } from '@nestjs/common';

import { FieldEncryptionService } from '../../core/crypto';
import { AuthModule } from '../auth/auth.module';

import { AssignGamingSlotUseCase } from './application/use-cases/assign-gaming-slot.use-case';
import { CreateGamingAccountUseCase } from './application/use-cases/create-gaming-account.use-case';
import { CreateGamingProductUseCase } from './application/use-cases/create-gaming-product.use-case';
import { GetGamingAccountUseCase } from './application/use-cases/get-gaming-account.use-case';
import { GetGamingMetricsUseCase } from './application/use-cases/get-gaming-metrics.use-case';
import { ListGamingAccountsUseCase } from './application/use-cases/list-gaming-accounts.use-case';
import { ListGamingProductsUseCase } from './application/use-cases/list-gaming-products.use-case';
import { ListRenewalsBoardUseCase } from './application/use-cases/list-renewals-board.use-case';
import { LookupGamingUseCase } from './application/use-cases/lookup-gaming.use-case';
import { MigratePayersToNewKeyUseCase } from './application/use-cases/migrate-payers-to-new-key.use-case';
import { RenewGamingKeyUseCase } from './application/use-cases/renew-gaming-key.use-case';
import { GamingAccountRepository } from './domain/repositories/gaming-account.repository';
import { GamingProductRepository } from './domain/repositories/gaming-product.repository';
import { GamingReadRepository } from './domain/repositories/gaming-read.repository';
import { PrismaGamingAccountRepository } from './infrastructure/persistence/prisma-gaming-account.repository';
import { PrismaGamingProductRepository } from './infrastructure/persistence/prisma-gaming-product.repository';
import { PrismaGamingReadRepository } from './infrastructure/persistence/prisma-gaming-read.repository';
import { PgsharpController } from './interface/controllers/pgsharp.controller';

@Module({
  imports: [AuthModule],
  controllers: [PgsharpController],
  providers: [
    FieldEncryptionService,
    CreateGamingAccountUseCase,
    ListGamingAccountsUseCase,
    GetGamingAccountUseCase,
    AssignGamingSlotUseCase,
    GetGamingMetricsUseCase,
    ListGamingProductsUseCase,
    CreateGamingProductUseCase,
    ListRenewalsBoardUseCase,
    LookupGamingUseCase,
    RenewGamingKeyUseCase,
    MigratePayersToNewKeyUseCase,
    {
      provide: GamingAccountRepository,
      useClass: PrismaGamingAccountRepository,
    },
    {
      provide: GamingProductRepository,
      useClass: PrismaGamingProductRepository,
    },
    {
      provide: GamingReadRepository,
      useClass: PrismaGamingReadRepository,
    },
  ],
})
export class PgsharpModule {}
