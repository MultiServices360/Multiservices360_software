import type {
  PlatformFamily,
  PlatformOrderStatus,
  PlatformSupplierKind,
  PlatformTransactionSource,
} from '@ms360/shared';

export interface PlatformOrderProps {
  id: string;
  skuId: string;
  supplierId: string;
  saleId: string;
  claimId: string;
  customerId: string | null;
  customerName: string | null;
  whatsapp: string | null;
  supplierTransactionRef: string;
  transactionSource: PlatformTransactionSource;
  startsAt: Date;
  durationDays: number;
  costBs: number;
  salePriceBs: number;
  status: PlatformOrderStatus;
  refundExpenseId: string | null;
  refundAsOf: Date | null;
  notes: string | null;
  skuName: string;
  family: PlatformFamily;
  screenCount: number | null;
  supplierName: string;
  supplierKind: PlatformSupplierKind;
  createdAt: Date;
}

export class PlatformOrder {
  private constructor(private readonly props: PlatformOrderProps) {}

  static reconstitute(props: PlatformOrderProps): PlatformOrder {
    return new PlatformOrder(props);
  }

  get id(): string {
    return this.props.id;
  }

  get skuId(): string {
    return this.props.skuId;
  }

  get supplierId(): string {
    return this.props.supplierId;
  }

  get saleId(): string {
    return this.props.saleId;
  }

  get claimId(): string {
    return this.props.claimId;
  }

  get customerId(): string | null {
    return this.props.customerId;
  }

  get customerName(): string | null {
    return this.props.customerName;
  }

  get whatsapp(): string | null {
    return this.props.whatsapp;
  }

  get supplierTransactionRef(): string {
    return this.props.supplierTransactionRef;
  }

  get transactionSource(): PlatformTransactionSource {
    return this.props.transactionSource;
  }

  get startsAt(): Date {
    return this.props.startsAt;
  }

  get durationDays(): number {
    return this.props.durationDays;
  }

  get costBs(): number {
    return this.props.costBs;
  }

  get salePriceBs(): number {
    return this.props.salePriceBs;
  }

  get status(): PlatformOrderStatus {
    return this.props.status;
  }

  get refundExpenseId(): string | null {
    return this.props.refundExpenseId;
  }

  get refundAsOf(): Date | null {
    return this.props.refundAsOf;
  }

  get notes(): string | null {
    return this.props.notes;
  }

  get skuName(): string {
    return this.props.skuName;
  }

  get family(): PlatformFamily {
    return this.props.family;
  }

  get screenCount(): number | null {
    return this.props.screenCount;
  }

  get supplierName(): string {
    return this.props.supplierName;
  }

  get supplierKind(): PlatformSupplierKind {
    return this.props.supplierKind;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }
}
