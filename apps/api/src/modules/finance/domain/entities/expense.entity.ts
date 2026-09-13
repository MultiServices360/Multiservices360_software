export interface ExpenseProps {
  id: string;
  cashPeriodId: string | null;
  description: string;
  category: string;
  amount: number;
  platform: string | null;
  expenseDate: Date;
  createdAt: Date;
}

export class Expense {
  constructor(private readonly props: ExpenseProps) {}

  get id(): string {
    return this.props.id;
  }

  get cashPeriodId(): string | null {
    return this.props.cashPeriodId;
  }

  get description(): string {
    return this.props.description;
  }

  get category(): string {
    return this.props.category;
  }

  get amount(): number {
    return this.props.amount;
  }

  get platform(): string | null {
    return this.props.platform;
  }

  get expenseDate(): Date {
    return this.props.expenseDate;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  static reconstitute(props: ExpenseProps): Expense {
    return new Expense(props);
  }
}
