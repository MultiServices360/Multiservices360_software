import type { TopUpSkuKind, TopUpSupplierKind } from '@ms360/shared';

export interface TopUpOfferProps {
  id: string;
  supplierId: string;
  skuId: string;
  costUsd: number;
  isActive: boolean;
  supplierName: string;
  supplierKind: TopUpSupplierKind;
  skuName: string;
  skuKind: TopUpSkuKind;
  baseUnits: number;
  bonusUnits: number;
  createdAt: Date;
  updatedAt: Date;
}

export class TopUpOffer {
  constructor(private readonly props: TopUpOfferProps) {}

  get id(): string {
    return this.props.id;
  }

  get supplierId(): string {
    return this.props.supplierId;
  }

  get skuId(): string {
    return this.props.skuId;
  }

  get costUsd(): number {
    return this.props.costUsd;
  }

  get isActive(): boolean {
    return this.props.isActive;
  }

  get supplierName(): string {
    return this.props.supplierName;
  }

  get supplierKind(): TopUpSupplierKind {
    return this.props.supplierKind;
  }

  get skuName(): string {
    return this.props.skuName;
  }

  get skuKind(): TopUpSkuKind {
    return this.props.skuKind;
  }

  get baseUnits(): number {
    return this.props.baseUnits;
  }

  get bonusUnits(): number {
    return this.props.bonusUnits;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  static reconstitute(props: TopUpOfferProps): TopUpOffer {
    return new TopUpOffer(props);
  }
}
