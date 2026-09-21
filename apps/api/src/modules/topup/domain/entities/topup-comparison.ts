import type { TopUpSkuKind, TopUpSupplierKind } from '@ms360/shared';

export type TopUpComparisonOffer = {
  offerId: string;
  supplierId: string;
  supplierName: string;
  supplierKind: TopUpSupplierKind;
  regionCode: string | null;
  costUsd: number;
  costBs: number;
  costPerUnitUsd: number | null;
  isCheapest: boolean;
};

export type TopUpComparisonRow = {
  skuId: string;
  skuName: string;
  skuKind: TopUpSkuKind;
  baseUnits: number;
  bonusUnits: number;
  officialUsdHint: number | null;
  fxRateBs: number;
  offers: TopUpComparisonOffer[];
};

export type TopUpComparison = {
  fxRateBs: number;
  rows: TopUpComparisonRow[];
};
