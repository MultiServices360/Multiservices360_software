import type { Prisma } from '@ms360/database';
import { CashPeriod } from '../../domain/entities/cash-period.entity';
import { Expense } from '../../domain/entities/expense.entity';

type PrismaCashPeriod = Prisma.CashPeriodGetPayload<object>;
type PrismaExpense = Prisma.ExpenseGetPayload<object>;

export function toCashPeriodDomain(row: PrismaCashPeriod): CashPeriod {
  return CashPeriod.reconstitute({
    id: row.id,
    year: row.year,
    month: row.month,
    startingBalance: Number(row.startingBalance),
    notes: row.notes,
    isClosed: row.isClosed,
    closedAt: row.closedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}

export function toExpenseDomain(row: PrismaExpense): Expense {
  return Expense.reconstitute({
    id: row.id,
    cashPeriodId: row.cashPeriodId,
    description: row.description,
    category: row.category,
    amount: Number(row.amount),
    platform: row.platform,
    expenseDate: row.expenseDate,
    createdAt: row.createdAt,
  });
}
