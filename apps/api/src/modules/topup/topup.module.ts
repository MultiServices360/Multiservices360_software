import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import { CollectTopUpOrderUseCase } from './application/use-cases/collect-topup-order.use-case';
import { CreateTopUpOfferUseCase } from './application/use-cases/create-topup-offer.use-case';
import { CreateTopUpOrderUseCase } from './application/use-cases/create-topup-order.use-case';
import { CreateTopUpSkuUseCase } from './application/use-cases/create-topup-sku.use-case';
import { CreateTopUpSupplierUseCase } from './application/use-cases/create-topup-supplier.use-case';
import { DeleteTopUpOrderUseCase } from './application/use-cases/delete-topup-order.use-case';
import { DeliverTopUpOrderUseCase } from './application/use-cases/deliver-topup-order.use-case';
import { FailTopUpOrderUseCase } from './application/use-cases/fail-topup-order.use-case';
import { GetTopUpComparisonUseCase } from './application/use-cases/get-topup-comparison.use-case';
import { GetTopUpOrderUseCase } from './application/use-cases/get-topup-order.use-case';
import { ListTopUpOffersUseCase } from './application/use-cases/list-topup-offers.use-case';
import { ListTopUpOrdersUseCase } from './application/use-cases/list-topup-orders.use-case';
import { ListTopUpSkusUseCase } from './application/use-cases/list-topup-skus.use-case';
import { ListTopUpSuppliersUseCase } from './application/use-cases/list-topup-suppliers.use-case';
import { SeedTopUpCatalogUseCase } from './application/use-cases/seed-topup-catalog.use-case';
import { UpdateTopUpOfferUseCase } from './application/use-cases/update-topup-offer.use-case';
import { UpdateTopUpOrderUseCase } from './application/use-cases/update-topup-order.use-case';
import { UpdateTopUpSkuUseCase } from './application/use-cases/update-topup-sku.use-case';
import { UpdateTopUpSupplierUseCase } from './application/use-cases/update-topup-supplier.use-case';
import { TopUpRepository } from './domain/repositories/topup.repository';
import { PrismaTopUpRepository } from './infrastructure/persistence/prisma-topup.repository';
import { TopUpController } from './interface/controllers/topup.controller';

@Module({
  imports: [AuthModule],
  controllers: [TopUpController],
  providers: [
    ListTopUpSuppliersUseCase,
    CreateTopUpSupplierUseCase,
    UpdateTopUpSupplierUseCase,
    ListTopUpSkusUseCase,
    CreateTopUpSkuUseCase,
    UpdateTopUpSkuUseCase,
    ListTopUpOffersUseCase,
    CreateTopUpOfferUseCase,
    UpdateTopUpOfferUseCase,
    ListTopUpOrdersUseCase,
    GetTopUpOrderUseCase,
    CreateTopUpOrderUseCase,
    UpdateTopUpOrderUseCase,
    DeleteTopUpOrderUseCase,
    CollectTopUpOrderUseCase,
    DeliverTopUpOrderUseCase,
    FailTopUpOrderUseCase,
    GetTopUpComparisonUseCase,
    SeedTopUpCatalogUseCase,
    {
      provide: TopUpRepository,
      useClass: PrismaTopUpRepository,
    },
  ],
})
export class TopUpModule {}
