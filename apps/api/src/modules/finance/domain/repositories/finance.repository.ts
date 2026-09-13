import type {
  CreateExpenseDto,
  ListExpensesQueryDto,
  SetStartingBalanceDto,
  UpdateExpenseDto,
} from '@ms360/shared';
import type { CashPeriod } from '../entities/cash-period.entity';
import type { CashflowSummary } from '../entities/cashflow-summary.vo';
import type { Expense } from '../entities/expense.entity';

export interface PaginatedExpenses {
  items: Expense[];
  total: number;
  page: number;
  pageSize: number;
}

export abstract class FinanceRepository {
  abstract getOrCreateCashPeriod(
    year: number,
    month: number,
  ): Promise<CashPeriod>;
  abstract setStartingBalance(dto: SetStartingBalanceDto): Promise<CashPeriod>;
  abstract createExpense(dto: CreateExpenseDto): Promise<Expense>;
  abstract updateExpense(id: string, dto: UpdateExpenseDto): Promise<Expense>;
  abstract deleteExpense(id: string): Promise<boolean>;
  abstract findExpenseById(id: string): Promise<Expense | null>;
  abstract listExpenses(
    query: ListExpensesQueryDto,
  ): Promise<PaginatedExpenses>;
  abstract getCashflowSummary(
    year: number,
    month: number,
  ): Promise<CashflowSummary>;
}
