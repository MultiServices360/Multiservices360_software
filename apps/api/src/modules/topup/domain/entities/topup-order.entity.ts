import type {
  TopUpOrderStatus,
  TopUpSkuKind,
  TopUpSupplierKind,
} from '@ms360/shared';

export interface TopUpOrderProps {
  id: string;
  skuId: string;
  supplierId: string;
  saleId: string | null;
  soldByUserId: string;
  customerWhatsapp: string;
  trainerNickname: string | null;
  ptcUsername: string | null;
  costUsd: number;
  fxRateBs: number;
  costBs: number;
  salePriceBs: number;
  status: TopUpOrderStatus;
  paymentLabel: string | null;
  notes: string | null;
  skuName: string;
  skuKind: TopUpSkuKind;
  baseUnits: number;
  bonusUnits: number;
  supplierName: string;
  supplierKind: TopUpSupplierKind;
  claimId: string | null;
  createdAt: Date;
}

export class TopUpOrder {
  constructor(private readonly props: TopUpOrderProps) {}

  get id(): string {
    return this.props.id;
  }

  get skuId(): string {
    return this.props.skuId;
  }

  get supplierId(): string {
    return this.props.supplierId;
  }

  get saleId(): string | null {
    return this.props.saleId;
  }

  get soldByUserId(): string {
    return this.props.soldByUserId;
  }

  get customerWhatsapp(): string {
    return this.props.customerWhatsapp;
  }

  get trainerNickname(): string | null {
    return this.props.trainerNickname;
  }

  get ptcUsername(): string | null {
    return this.props.ptcUsername;
  }

  get costUsd(): number {
    return this.props.costUsd;
  }

  get fxRateBs(): number {
    return this.props.fxRateBs;
  }

  get costBs(): number {
    return this.props.costBs;
  }

  get salePriceBs(): number {
    return this.props.salePriceBs;
  }

  get profitBs(): number {
    return this.props.salePriceBs - this.props.costBs;
  }

  get status(): TopUpOrderStatus {
    return this.props.status;
  }

  get paymentLabel(): string | null {
    return this.props.paymentLabel;
  }

  get notes(): string | null {
    return this.props.notes;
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

  get supplierName(): string {
    return this.props.supplierName;
  }

  get supplierKind(): TopUpSupplierKind {
    return this.props.supplierKind;
  }

  get claimId(): string | null {
    return this.props.claimId;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  static reconstitute(props: TopUpOrderProps): TopUpOrder {
    return new TopUpOrder(props);
  }
}
