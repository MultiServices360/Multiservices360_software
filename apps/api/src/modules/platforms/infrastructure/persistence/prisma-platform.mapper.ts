import type { Prisma } from '@ms360/database';

import { PlatformOffer } from '../../domain/entities/platform-offer.entity';
import { PlatformOrder } from '../../domain/entities/platform-order.entity';
import { PlatformSku } from '../../domain/entities/platform-sku.entity';
import { PlatformSupplier } from '../../domain/entities/platform-supplier.entity';

type SupplierRow = Prisma.PlatformSupplierGetPayload<object>;
type SkuRow = Prisma.PlatformSkuGetPayload<object>;
type OfferRow = Prisma.PlatformOfferGetPayload<{
  include: { supplier: true; sku: true };
}>;
type OrderRow = Prisma.PlatformOrderGetPayload<{
  include: {
    sku: true;
    supplier: true;
    sale: true;
    customer: true;
  };
}>;

function money(value: Prisma.Decimal | number): number {
  return Number(value);
}

export function toSupplierDomain(row: SupplierRow): PlatformSupplier {
  return PlatformSupplier.reconstitute({
    id: row.id,
    name: row.name,
    kind: row.kind,
    notes: row.notes,
    isActive: row.isActive,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}

export function toSkuDomain(row: SkuRow): PlatformSku {
  return PlatformSku.reconstitute({
    id: row.id,
    productId: row.productId,
    family: row.family,
    name: row.name,
    screenCount: row.screenCount,
    defaultDurationDays: row.defaultDurationDays,
    isActive: row.isActive,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}

export function toOfferDomain(row: OfferRow): PlatformOffer {
  return PlatformOffer.reconstitute({
    id: row.id,
    supplierId: row.supplierId,
    skuId: row.skuId,
    supplierName: row.supplier.name,
    skuName: row.sku.name,
    referenceCostBs: money(row.referenceCostBs),
    isActive: row.isActive,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}

export function toOrderDomain(row: OrderRow): PlatformOrder {
  return PlatformOrder.reconstitute({
    id: row.id,
    skuId: row.skuId,
    supplierId: row.supplierId,
    saleId: row.saleId,
    claimId: row.sale.claimId,
    customerId: row.customerId,
    customerName: row.customer?.name ?? null,
    whatsapp: row.whatsapp,
    supplierTransactionRef: row.supplierTransactionRef,
    transactionSource: row.transactionSource,
    startsAt: row.startsAt,
    durationDays: row.durationDays,
    costBs: money(row.costBs),
    salePriceBs: money(row.salePriceBs),
    status: row.status,
    refundExpenseId: row.refundExpenseId,
    refundAsOf: row.refundAsOf,
    notes: row.notes,
    skuName: row.sku.name,
    family: row.sku.family,
    screenCount: row.sku.screenCount,
    supplierName: row.supplier.name,
    supplierKind: row.supplier.kind,
    createdAt: row.createdAt,
  });
}
