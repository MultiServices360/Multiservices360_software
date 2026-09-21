import { computeTopUpCostPerUnit } from '@ms360/shared';
import type {
  ListTopUpOrdersResponseDto,
  TopUpComparisonResponseDto,
  TopUpOfferResponseDto,
  TopUpOrderResponseDto,
  TopUpSkuResponseDto,
  TopUpSupplierResponseDto,
} from '@ms360/shared';

import type { TopUpComparison } from '../../domain/entities/topup-comparison';
import { TopUpOffer } from '../../domain/entities/topup-offer.entity';
import { TopUpOrder } from '../../domain/entities/topup-order.entity';
import { TopUpSku } from '../../domain/entities/topup-sku.entity';
import { TopUpSupplier } from '../../domain/entities/topup-supplier.entity';
import type { PaginatedTopUpOrders } from '../../domain/repositories/topup.repository';

export class TopUpResponseMapper {
  static toSupplier(supplier: TopUpSupplier): TopUpSupplierResponseDto {
    return {
      id: supplier.id,
      name: supplier.name,
      kind: supplier.kind,
      regionCode: supplier.regionCode,
      notes: supplier.notes,
      isActive: supplier.isActive,
      createdAt: supplier.createdAt.toISOString(),
      updatedAt: supplier.updatedAt.toISOString(),
    };
  }

  static toSku(sku: TopUpSku): TopUpSkuResponseDto {
    return {
      id: sku.id,
      productId: sku.productId,
      kind: sku.kind,
      name: sku.name,
      baseUnits: sku.baseUnits,
      bonusUnits: sku.bonusUnits,
      officialUsdHint: sku.officialUsdHint,
      isActive: sku.isActive,
      createdAt: sku.createdAt.toISOString(),
      updatedAt: sku.updatedAt.toISOString(),
    };
  }

  static toOffer(offer: TopUpOffer): TopUpOfferResponseDto {
    return {
      id: offer.id,
      supplierId: offer.supplierId,
      skuId: offer.skuId,
      costUsd: offer.costUsd,
      isActive: offer.isActive,
      supplierName: offer.supplierName,
      supplierKind: offer.supplierKind,
      skuName: offer.skuName,
      skuKind: offer.skuKind,
      baseUnits: offer.baseUnits,
      bonusUnits: offer.bonusUnits,
      costPerUnitUsd: computeTopUpCostPerUnit(
        offer.costUsd,
        offer.baseUnits,
        offer.bonusUnits,
      ),
      createdAt: offer.createdAt.toISOString(),
      updatedAt: offer.updatedAt.toISOString(),
    };
  }

  static toOrder(order: TopUpOrder): TopUpOrderResponseDto {
    return {
      id: order.id,
      skuId: order.skuId,
      supplierId: order.supplierId,
      saleId: order.saleId,
      soldByUserId: order.soldByUserId,
      customerWhatsapp: order.customerWhatsapp,
      trainerNickname: order.trainerNickname,
      ptcUsername: order.ptcUsername,
      costUsd: order.costUsd,
      fxRateBs: order.fxRateBs,
      costBs: order.costBs,
      salePriceBs: order.salePriceBs,
      profitBs: order.profitBs,
      status: order.status,
      paymentLabel: order.paymentLabel,
      notes: order.notes,
      skuName: order.skuName,
      skuKind: order.skuKind,
      baseUnits: order.baseUnits,
      bonusUnits: order.bonusUnits,
      supplierName: order.supplierName,
      supplierKind: order.supplierKind,
      claimId: order.claimId,
      createdAt: order.createdAt.toISOString(),
    };
  }

  static toOrderPage(data: PaginatedTopUpOrders): ListTopUpOrdersResponseDto {
    return {
      items: data.items.map((item) => TopUpResponseMapper.toOrder(item)),
      total: data.total,
      page: data.page,
      pageSize: data.pageSize,
    };
  }

  static toComparison(
    comparison: TopUpComparison,
  ): TopUpComparisonResponseDto {
    return comparison;
  }
}
