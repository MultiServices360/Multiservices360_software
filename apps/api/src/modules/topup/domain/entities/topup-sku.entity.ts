import type { TopUpSkuKind } from '@ms360/shared';

export interface TopUpSkuProps {
  id: string;
  productId: string;
  kind: TopUpSkuKind;
  name: string;
  baseUnits: number;
  bonusUnits: number;
  officialUsdHint: number | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class TopUpSku {
  constructor(private readonly props: TopUpSkuProps) {}

  get id(): string {
    return this.props.id;
  }

  get productId(): string {
    return this.props.productId;
  }

  get kind(): TopUpSkuKind {
    return this.props.kind;
  }

  get name(): string {
    return this.props.name;
  }

  get baseUnits(): number {
    return this.props.baseUnits;
  }

  get bonusUnits(): number {
    return this.props.bonusUnits;
  }

  get officialUsdHint(): number | null {
    return this.props.officialUsdHint;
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

  static reconstitute(props: TopUpSkuProps): TopUpSku {
    return new TopUpSku(props);
  }
}
