export interface GamingDeviceProps {
  id: string;
  gamingAccountId: string;
  customerId: string | null;
  customerWhatsapp: string | null;
  customerName: string | null;
  customerUsername: string | null;
  /** Profile adelanto (Bs) for chip UI — not slot prepaid. */
  customerAdvanceBalance: number;
  deviceLabel: string;
  status: 'AVAILABLE' | 'OCCUPIED';
  clientStartDate: Date | null;
  pricePaid: number | null;
  prepaidRenewalAmount: number | null;
  prepaidRenewalAt: Date | null;
  notes: string | null;
  /** claimId of the device's latest sale — used to regenerate the delivery message. */
  claimId: string | null;
  pendingPriceCorrection: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface GamingAccountProps {
  id: string;
  accountId: string;
  pgsharpKey: string;
  platform: string;
  groupLabel: string | null;
  email: string;
  /** Encrypted at rest — never expose in HTTP responses. */
  password: string;
  maxDevices: number;
  billingCycle: 'MONTHLY' | 'QUARTERLY';
  accountStartDate: Date;
  accountEndDate: Date;
  costPrice: number;
  costUsd: number | null;
  exchangeRateBs: number | null;
  notes: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  devices: GamingDeviceProps[];
}

export class GamingAccount {
  private constructor(private readonly props: GamingAccountProps) {}

  static reconstitute(props: GamingAccountProps): GamingAccount {
    return new GamingAccount(props);
  }

  get id(): string {
    return this.props.id;
  }

  get accountId(): string {
    return this.props.accountId;
  }

  get pgsharpKey(): string {
    return this.props.pgsharpKey;
  }

  get platform(): string {
    return this.props.platform;
  }

  get groupLabel(): string | null {
    return this.props.groupLabel;
  }

  get email(): string {
    return this.props.email;
  }

  get password(): string {
    return this.props.password;
  }

  get maxDevices(): number {
    return this.props.maxDevices;
  }

  get billingCycle(): 'MONTHLY' | 'QUARTERLY' {
    return this.props.billingCycle;
  }

  get accountStartDate(): Date {
    return this.props.accountStartDate;
  }

  get accountEndDate(): Date {
    return this.props.accountEndDate;
  }

  get costPrice(): number {
    return this.props.costPrice;
  }

  get costUsd(): number | null {
    return this.props.costUsd;
  }

  get exchangeRateBs(): number | null {
    return this.props.exchangeRateBs;
  }

  get notes(): string | null {
    return this.props.notes;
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

  get devices(): GamingDeviceProps[] {
    return this.props.devices;
  }

  availableSlots(): number {
    return this.props.devices.filter((d) => d.status === 'AVAILABLE').length;
  }

  toPlainObject(): GamingAccountProps {
    return {
      ...this.props,
      devices: this.props.devices.map((d) => ({ ...d })),
    };
  }
}
