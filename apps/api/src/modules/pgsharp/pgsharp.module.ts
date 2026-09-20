import { Module } from '@nestjs/common';

import { FieldEncryptionService } from '../../core/crypto';
import { AuthModule } from '../auth/auth.module';

import { AssignGamingSlotUseCase } from './application/use-cases/assign-gaming-slot.use-case';
import { CreateGamingAccountUseCase } from './application/use-cases/create-gaming-account.use-case';
import { CreateGamingMailboxUseCase } from './application/use-cases/create-gaming-mailbox.use-case';
import { CreateGamingProductUseCase } from './application/use-cases/create-gaming-product.use-case';
import { DeleteGamingAccountUseCase } from './application/use-cases/delete-gaming-account.use-case';
import { DeleteGamingDeviceUseCase } from './application/use-cases/delete-gaming-device.use-case';
import { DeleteGamingMailboxUseCase } from './application/use-cases/delete-gaming-mailbox.use-case';
import { GetGamingAccountUseCase } from './application/use-cases/get-gaming-account.use-case';
import { GetGamingMetricsUseCase } from './application/use-cases/get-gaming-metrics.use-case';
import { ListGamingAccountsUseCase } from './application/use-cases/list-gaming-accounts.use-case';
import { ListGamingMailboxesUseCase } from './application/use-cases/list-gaming-mailboxes.use-case';
import { ListGamingProductsUseCase } from './application/use-cases/list-gaming-products.use-case';
import { ListRenewalsBoardUseCase } from './application/use-cases/list-renewals-board.use-case';
import { LookupGamingUseCase } from './application/use-cases/lookup-gaming.use-case';
import { MigratePayersToExistingKeyUseCase } from './application/use-cases/migrate-payers-to-existing-key.use-case';
import { MigratePayersToNewKeyUseCase } from './application/use-cases/migrate-payers-to-new-key.use-case';
import { ReleaseGamingSlotUseCase } from './application/use-cases/release-gaming-slot.use-case';
import { RenewGamingKeyUseCase } from './application/use-cases/renew-gaming-key.use-case';
import { SetPrepaidRenewalUseCase } from './application/use-cases/set-prepaid-renewal.use-case';
import { UnsetPrepaidRenewalUseCase } from './application/use-cases/unset-prepaid-renewal.use-case';
import { UpdateGamingAccountUseCase } from './application/use-cases/update-gaming-account.use-case';
import { UpdateGamingMailboxUseCase } from './application/use-cases/update-gaming-mailbox.use-case';
import { UpdateGamingSlotUseCase } from './application/use-cases/update-gaming-slot.use-case';
import { CreatePriceCorrectionUseCase } from './application/use-cases/create-price-correction.use-case';
import { ListPriceCorrectionsUseCase } from './application/use-cases/list-price-corrections.use-case';
import { ReviewPriceCorrectionUseCase } from './application/use-cases/review-price-correction.use-case';
import { AdminAdjustSlotPriceUseCase } from './application/use-cases/admin-adjust-slot-price.use-case';
import { GamingAccountRepository } from './domain/repositories/gaming-account.repository';
import { GamingMailboxRepository } from './domain/repositories/gaming-mailbox.repository';
import { GamingProductRepository } from './domain/repositories/gaming-product.repository';
import { GamingReadRepository } from './domain/repositories/gaming-read.repository';
import { PrismaGamingAccountRepository } from './infrastructure/persistence/prisma-gaming-account.repository';
import { PrismaGamingMailboxRepository } from './infrastructure/persistence/prisma-gaming-mailbox.repository';
import { PrismaGamingProductRepository } from './infrastructure/persistence/prisma-gaming-product.repository';
import { PrismaGamingReadRepository } from './infrastructure/persistence/prisma-gaming-read.repository';
import { PgsharpController } from './interface/controllers/pgsharp.controller';

@Module({
  imports: [AuthModule],
  controllers: [PgsharpController],
  providers: [
    FieldEncryptionService,
    CreateGamingAccountUseCase,
    UpdateGamingAccountUseCase,
    DeleteGamingAccountUseCase,
    CreateGamingMailboxUseCase,
    UpdateGamingMailboxUseCase,
    DeleteGamingMailboxUseCase,
    ListGamingMailboxesUseCase,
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
    MigratePayersToExistingKeyUseCase,
    UpdateGamingSlotUseCase,
    SetPrepaidRenewalUseCase,
    UnsetPrepaidRenewalUseCase,
    ReleaseGamingSlotUseCase,
    DeleteGamingDeviceUseCase,
    CreatePriceCorrectionUseCase,
    ListPriceCorrectionsUseCase,
    ReviewPriceCorrectionUseCase,
    AdminAdjustSlotPriceUseCase,
    {
      provide: GamingAccountRepository,
      useClass: PrismaGamingAccountRepository,
    },
    {
      provide: GamingMailboxRepository,
      useClass: PrismaGamingMailboxRepository,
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
