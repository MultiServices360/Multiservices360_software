export interface ExpenseCategorySummary {
  category: string;
  total: number;
  count: number;
}

export interface CashflowSummaryProps {
  period: {
    year: number;
    month: number;
    startingBalance: number;
    isClosed: boolean;
    notes: string | null;
  };
  revenue: number;
  cogs: number;
  ordersCost?: number;
  grossProfit: number;
  expenses: number;
  netProfit: number;
  projectedBankBalance: number;
  salesCount: number;
  keysPurchasedCount: number;
  expensesByCategory: ExpenseCategorySummary[];
}

export class CashflowSummary {
  constructor(readonly props: CashflowSummaryProps) {}

  get period() {
    return this.props.period;
  }

  get revenue(): number {
    return this.props.revenue;
  }

  get cogs(): number {
    return this.props.cogs;
  }

  get ordersCost(): number {
    return this.props.ordersCost ?? 0;
  }

  get grossProfit(): number {
    return this.props.grossProfit;
  }

  get expenses(): number {
    return this.props.expenses;
  }

  get netProfit(): number {
    return this.props.netProfit;
  }

  get projectedBankBalance(): number {
    return this.props.projectedBankBalance;
  }

  get salesCount(): number {
    return this.props.salesCount;
  }

  get keysPurchasedCount(): number {
    return this.props.keysPurchasedCount;
  }

  get expensesByCategory(): ExpenseCategorySummary[] {
    return this.props.expensesByCategory;
  }
}
