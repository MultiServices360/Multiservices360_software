import type { Prisma } from '@ms360/database';
import type { TopUpSkuKind, TopUpSupplierKind } from '@ms360/shared';

import { TopUpOffer } from '../../domain/entities/topup-offer.entity';
import { TopUpOrder } from '../../domain/entities/topup-order.entity';
import { TopUpSku } from '../../domain/entities/topup-sku.entity';
import { TopUpSupplier } from '../../domain/entities/topup-supplier.entity';

type SupplierRow = Prisma.TopUpSupplierGetPayload<object>;
type SkuRow = Prisma.TopUpSkuGetPayload<object>;
type OfferRow = Prisma.TopUpOfferGetPayload<{
  include: { supplier: true; sku: true };
}>;
type OrderRow = Prisma.TopUpOrderGetPayload<{
  include: { sku: true; supplier: true; sale: true };
}>;

export function toSupplierDomain(row: SupplierRow): TopUpSupplier {
  return TopUpSupplier.reconstitute({
    id: row.id,
    name: row.name,
    kind: row.kind as TopUpSupplierKind,
    regionCode: row.regionCode,
    notes: row.notes,
    isActive: row.isActive,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}

export function toSkuDomain(row: SkuRow): TopUpSku {
  return TopUpSku.reconstitute({
    id: row.id,
    productId: row.productId,
    kind: row.kind as TopUpSkuKind,
    name: row.name,
    baseUnits: row.baseUnits,
    bonusUnits: row.bonusUnits,
    officialUsdHint:
      row.officialUsdHint == null ? null : Number(row.officialUsdHint),
    isActive: row.isActive,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}

export function toOfferDomain(row: OfferRow): TopUpOffer {
  return TopUpOffer.reconstitute({
    id: row.id,
    supplierId: row.supplierId,
    skuId: row.skuId,
    costUsd: Number(row.costUsd),
    isActive: row.isActive,
    supplierName: row.supplier.name,
    supplierKind: row.supplier.kind as TopUpSupplierKind,
    skuName: row.sku.name,
    skuKind: row.sku.kind as TopUpSkuKind,
    baseUnits: row.sku.baseUnits,
    bonusUnits: row.sku.bonusUnits,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}

export function toOrderDomain(row: OrderRow): TopUpOrder {
  return TopUpOrder.reconstitute({
    id: row.id,
    skuId: row.skuId,
    supplierId: row.supplierId,
    saleId: row.saleId,
    soldByUserId: row.soldByUserId,
    customerWhatsapp: row.customerWhatsapp,
    trainerNickname: row.trainerNickname,
    ptcUsername: row.ptcUsername,
    costUsd: Number(row.costUsd),
    fxRateBs: Number(row.fxRateBs),
    costBs: Number(row.costBs),
    salePriceBs: Number(row.salePriceBs),
    status: row.status,
    paymentLabel: row.paymentLabel,
    notes: row.notes,
    skuName: row.sku.name,
    skuKind: row.sku.kind as TopUpSkuKind,
    baseUnits: row.sku.baseUnits,
    bonusUnits: row.sku.bonusUnits,
    supplierName: row.supplier.name,
    supplierKind: row.supplier.kind as TopUpSupplierKind,
    claimId: row.sale?.claimId ?? null,
    createdAt: row.createdAt,
  });
}
