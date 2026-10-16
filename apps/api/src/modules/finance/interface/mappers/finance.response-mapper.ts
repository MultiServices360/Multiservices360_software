import type {
  CashPeriodResponseDto,
  CashflowSummaryResponseDto,
  ExpenseResponseDto,
  ListExpensesResponseDto,
} from '../dto';
import { CashPeriod } from '../../domain/entities/cash-period.entity';
import { CashflowSummary } from '../../domain/entities/cashflow-summary.vo';
import { Expense } from '../../domain/entities/expense.entity';
import type { PaginatedExpenses } from '../../domain/repositories/finance.repository';

export class FinanceResponseMapper {
  static toExpenseResponse(expense: Expense): ExpenseResponseDto {
    return {
      id: expense.id,
      description: expense.description,
      category: expense.category,
      amount: expense.amount,
      platform: expense.platform,
      expenseDate: expense.expenseDate.toISOString(),
      cashPeriodId: expense.cashPeriodId,
      createdAt: expense.createdAt.toISOString(),
    };
  }

  static toListExpensesResponse(
    data: PaginatedExpenses,
  ): ListExpensesResponseDto {
    return {
      items: data.items.map((e) => FinanceResponseMapper.toExpenseResponse(e)),
      total: data.total,
      page: data.page,
      pageSize: data.pageSize,
    };
  }

  static toCashPeriodResponse(period: CashPeriod): CashPeriodResponseDto {
    return {
      id: period.id,
      year: period.year,
      month: period.month,
      startingBalance: period.startingBalance,
      notes: period.notes,
      isClosed: period.isClosed,
      closedAt: period.closedAt ? period.closedAt.toISOString() : null,
      createdAt: period.createdAt.toISOString(),
      updatedAt: period.updatedAt.toISOString(),
    };
  }

  static toCashflowSummaryResponse(
    summary: CashflowSummary,
  ): CashflowSummaryResponseDto {
    return {
      period: {
        year: summary.period.year,
        month: summary.period.month,
        startingBalance: summary.period.startingBalance,
        isClosed: summary.period.isClosed,
        notes: summary.period.notes,
      },
      revenue: summary.revenue,
      cogs: summary.cogs,
      ordersCost: summary.ordersCost,
      grossProfit: summary.grossProfit,
      expenses: summary.expenses,
      netProfit: summary.netProfit,
      projectedBankBalance: summary.projectedBankBalance,
      salesCount: summary.salesCount,
      keysPurchasedCount: summary.keysPurchasedCount,
      expensesByCategory: summary.expensesByCategory,
    };
  }
}
