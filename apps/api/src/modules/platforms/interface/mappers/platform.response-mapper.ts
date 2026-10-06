import {
  dateOnlyKey,
  endDateFromDuration,
  proratePlatformPlan,
  todayDateOnlyInLaPaz,
  type PlatformOfferResponseDto,
  type PlatformOrderResponseDto,
  type PlatformSkuResponseDto,
  type PlatformSupplierResponseDto,
} from '@ms360/shared';

import type { PlatformOffer } from '../../domain/entities/platform-offer.entity';
import type { PlatformOrder } from '../../domain/entities/platform-order.entity';
import type { PlatformSku } from '../../domain/entities/platform-sku.entity';
import type { PlatformSupplier } from '../../domain/entities/platform-supplier.entity';

export class PlatformResponseMapper {
  static toSupplier(supplier: PlatformSupplier): PlatformSupplierResponseDto {
    return {
      id: supplier.id,
      name: supplier.name,
      kind: supplier.kind,
      notes: supplier.notes,
      isActive: supplier.isActive,
      createdAt: supplier.createdAt,
      updatedAt: supplier.updatedAt,
    };
  }

  static toSku(sku: PlatformSku): PlatformSkuResponseDto {
    return {
      id: sku.id,
      productId: sku.productId,
      family: sku.family,
      name: sku.name,
      screenCount: sku.screenCount,
      defaultDurationDays: sku.defaultDurationDays,
      isActive: sku.isActive,
      createdAt: sku.createdAt,
      updatedAt: sku.updatedAt,
    };
  }

  static toOffer(offer: PlatformOffer): PlatformOfferResponseDto {
    return {
      id: offer.id,
      supplierId: offer.supplierId,
      skuId: offer.skuId,
      supplierName: offer.supplierName,
      skuName: offer.skuName,
      referenceCostBs: offer.referenceCostBs,
      isActive: offer.isActive,
      createdAt: offer.createdAt,
      updatedAt: offer.updatedAt,
    };
  }

  static toOrder(order: PlatformOrder): PlatformOrderResponseDto {
    const asOf = order.refundAsOf ?? todayDateOnlyInLaPaz();
    const progress = proratePlatformPlan({
      salePriceBs: order.salePriceBs,
      durationDays: order.durationDays,
      startsAt: order.startsAt,
      asOf,
    });
    return {
      id: order.id,
      skuId: order.skuId,
      supplierId: order.supplierId,
      saleId: order.saleId,
      claimId: order.claimId,
      customerId: order.customerId,
      customerName: order.customerName,
      whatsapp: order.whatsapp,
      supplierTransactionRef: order.supplierTransactionRef,
      transactionSource: order.transactionSource,
      startsAt: dateOnlyKey(order.startsAt),
      endsAt: endDateFromDuration(
        dateOnlyKey(order.startsAt),
        order.durationDays,
      ),
      durationDays: order.durationDays,
      costBs: order.costBs,
      salePriceBs: order.salePriceBs,
      profitBs: order.salePriceBs - order.costBs,
      status: order.status,
      refundExpenseId: order.refundExpenseId,
      refundAsOf: order.refundAsOf ? dateOnlyKey(order.refundAsOf) : null,
      notes: order.notes,
      skuName: order.skuName,
      family: order.family,
      screenCount: order.screenCount,
      supplierName: order.supplierName,
      supplierKind: order.supplierKind,
      progress,
      createdAt: order.createdAt,
    };
  }
}
