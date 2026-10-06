import type { PlatformFamily } from '@ms360/shared';

export interface PlatformSkuProps {
  id: string;
  productId: string;
  family: PlatformFamily;
  name: string;
  screenCount: number | null;
  defaultDurationDays: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class PlatformSku {
  private constructor(private readonly props: PlatformSkuProps) {}

  static reconstitute(props: PlatformSkuProps): PlatformSku {
    return new PlatformSku(props);
  }

  get id(): string {
    return this.props.id;
  }

  get productId(): string {
    return this.props.productId;
  }

  get family(): PlatformFamily {
    return this.props.family;
  }

  get name(): string {
    return this.props.name;
  }

  get screenCount(): number | null {
    return this.props.screenCount;
  }

  get defaultDurationDays(): number {
    return this.props.defaultDurationDays;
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
