export interface CashPeriodProps {
  id: string;
  year: number;
  month: number;
  startingBalance: number;
  notes: string | null;
  isClosed: boolean;
  closedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class CashPeriod {
  constructor(private readonly props: CashPeriodProps) {}

  get id(): string {
    return this.props.id;
  }

  get year(): number {
    return this.props.year;
  }

  get month(): number {
    return this.props.month;
  }

  get startingBalance(): number {
    return this.props.startingBalance;
  }

  get notes(): string | null {
    return this.props.notes;
  }

  get isClosed(): boolean {
    return this.props.isClosed;
  }

  get closedAt(): Date | null {
    return this.props.closedAt;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  static reconstitute(props: CashPeriodProps): CashPeriod {
    return new CashPeriod(props);
  }
}
