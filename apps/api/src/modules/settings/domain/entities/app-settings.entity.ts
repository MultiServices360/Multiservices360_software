export interface AppSettingsProps {
  id: number;
  companyName: string | null;
  logoUrl: string | null;
  usdBolivianoRate: number;
  defaultKeyCostUsd: number;
  defaultSlotSalePriceBs: number;
  createdAt: Date;
  updatedAt: Date;
}

export class AppSettings {
  private constructor(private readonly props: AppSettingsProps) {}

  static reconstitute(props: AppSettingsProps): AppSettings {
    return new AppSettings(props);
  }

  get id(): number {
    return this.props.id;
  }

  get companyName(): string | null {
    return this.props.companyName;
  }

  get logoUrl(): string | null {
    return this.props.logoUrl;
  }

  get usdBolivianoRate(): number {
    return this.props.usdBolivianoRate;
  }

  get defaultKeyCostUsd(): number {
    return this.props.defaultKeyCostUsd;
  }

  get defaultSlotSalePriceBs(): number {
    return this.props.defaultSlotSalePriceBs;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  toPlainObject(): AppSettingsProps {
    return { ...this.props };
  }
}
