import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import {
  CreatePlatformOfferUseCase,
  ListPlatformOffersUseCase,
  UpdatePlatformOfferUseCase,
} from './application/use-cases/platform-offer.use-cases';
import {
  CreatePlatformOrderUseCase,
  DeletePlatformOrderUseCase,
  FailPlatformOrderUseCase,
  GetPlatformOrderUseCase,
  ListPlatformOrdersUseCase,
  RefundPlatformOrderUseCase,
  UpdatePlatformOrderUseCase,
} from './application/use-cases/platform-order.use-cases';
import {
  CreatePlatformSkuUseCase,
  ListPlatformSkusUseCase,
  UpdatePlatformSkuUseCase,
} from './application/use-cases/platform-sku.use-cases';
import {
  CreatePlatformSupplierUseCase,
  ListPlatformSuppliersUseCase,
  UpdatePlatformSupplierUseCase,
} from './application/use-cases/platform-supplier.use-cases';
import { PlatformRepository } from './domain/repositories/platform.repository';
import { PrismaPlatformRepository } from './infrastructure/persistence/prisma-platform.repository';
import { PlatformController } from './interface/controllers/platform.controller';

@Module({
  imports: [AuthModule],
  controllers: [PlatformController],
  providers: [
    ListPlatformSuppliersUseCase,
    CreatePlatformSupplierUseCase,
    UpdatePlatformSupplierUseCase,
    ListPlatformSkusUseCase,
    CreatePlatformSkuUseCase,
    UpdatePlatformSkuUseCase,
    ListPlatformOffersUseCase,
    CreatePlatformOfferUseCase,
    UpdatePlatformOfferUseCase,
    ListPlatformOrdersUseCase,
    GetPlatformOrderUseCase,
    CreatePlatformOrderUseCase,
    UpdatePlatformOrderUseCase,
    DeletePlatformOrderUseCase,
    FailPlatformOrderUseCase,
    RefundPlatformOrderUseCase,
    {
      provide: PlatformRepository,
      useClass: PrismaPlatformRepository,
    },
  ],
})
export class PlatformModule {}
