export interface PlatformOfferProps {
  id: string;
  supplierId: string;
  skuId: string;
  supplierName: string;
  skuName: string;
  referenceCostBs: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class PlatformOffer {
  private constructor(private readonly props: PlatformOfferProps) {}

  static reconstitute(props: PlatformOfferProps): PlatformOffer {
    return new PlatformOffer(props);
  }

  get id(): string {
    return this.props.id;
  }

  get supplierId(): string {
    return this.props.supplierId;
  }

  get skuId(): string {
    return this.props.skuId;
  }

  get supplierName(): string {
    return this.props.supplierName;
  }

  get skuName(): string {
    return this.props.skuName;
  }

  get referenceCostBs(): number {
    return this.props.referenceCostBs;
  }

  get isActive(): boolean {
    return this.props.isActive;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }
}
