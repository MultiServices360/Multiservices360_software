import { Injectable } from '@nestjs/common';
import type { Prisma } from '@ms360/database';
import type {
  CreateExpenseDto,
  ListExpensesQueryDto,
  SetStartingBalanceDto,
  UpdateExpenseDto,
} from '@ms360/shared';

import { PostgresqlService } from '../../../../core/database';
import { CashPeriod } from '../../domain/entities/cash-period.entity';
import { CashflowSummary } from '../../domain/entities/cashflow-summary.vo';
import { Expense } from '../../domain/entities/expense.entity';
import {
  FinanceRepository,
  type PaginatedExpenses,
} from '../../domain/repositories/finance.repository';
import { toCashPeriodDomain, toExpenseDomain } from './prisma-finance.mapper';

@Injectable()
export class PrismaFinanceRepository extends FinanceRepository {
  constructor(private readonly db: PostgresqlService) {
    super();
  }

  async getOrCreateCashPeriod(
    year: number,
    month: number,
  ): Promise<CashPeriod> {
    const row = await this.db.cashPeriod.upsert({
      where: {
        year_month: {
          year,
          month,
        },
      },
      create: {
        year,
        month,
        startingBalance: 0,
      },
      update: {},
    });

    return toCashPeriodDomain(row);
  }

  async setStartingBalance(dto: SetStartingBalanceDto): Promise<CashPeriod> {
    const updateData: Prisma.CashPeriodUpdateInput = {
      startingBalance: dto.startingBalance,
    };
    if (dto.notes !== undefined) {
      updateData.notes = dto.notes;
    }

    const row = await this.db.cashPeriod.upsert({
      where: {
        year_month: {
          year: dto.year,
          month: dto.month,
        },
      },
      create: {
        year: dto.year,
        month: dto.month,
        startingBalance: dto.startingBalance,
        notes: dto.notes ?? null,
      },
      update: updateData,
    });

    return toCashPeriodDomain(row);
  }

  async createExpense(dto: CreateExpenseDto): Promise<Expense> {
    const row = await this.db.expense.create({
      data: {
        description: dto.description,
        category: dto.category,
        amount: dto.amount,
        platform: dto.platform ?? 'general',
        expenseDate: dto.expenseDate ? new Date(dto.expenseDate) : new Date(),
        cashPeriodId: dto.cashPeriodId ?? null,
      },
    });

    return toExpenseDomain(row);
  }

  async updateExpense(id: string, dto: UpdateExpenseDto): Promise<Expense> {
    const data: Prisma.ExpenseUpdateInput = {};

    if (dto.description !== undefined) data.description = dto.description;
    if (dto.category !== undefined) data.category = dto.category;
    if (dto.amount !== undefined) data.amount = dto.amount;
    if (dto.platform !== undefined) data.platform = dto.platform;
    if (dto.expenseDate !== undefined) {
      data.expenseDate = new Date(dto.expenseDate);
    }
    if (dto.cashPeriodId !== undefined) {
      data.cashPeriod = dto.cashPeriodId
        ? { connect: { id: dto.cashPeriodId } }
        : { disconnect: true };
    }

    const row = await this.db.expense.update({
      where: { id },
      data,
    });

    return toExpenseDomain(row);
  }

  async deleteExpense(id: string): Promise<boolean> {
    await this.db.expense.delete({
      where: { id },
    });
    return true;
  }

  async findExpenseById(id: string): Promise<Expense | null> {
    const row = await this.db.expense.findUnique({
      where: { id },
    });

    return row ? toExpenseDomain(row) : null;
  }

  async listExpenses(query: ListExpensesQueryDto): Promise<PaginatedExpenses> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;
    const skip = (page - 1) * pageSize;

    const where: Prisma.ExpenseWhereInput = {};

    if (query.year && query.month) {
      const start = new Date(
        Date.UTC(query.year, query.month - 1, 1, 0, 0, 0, 0),
      );
      const end = new Date(
        Date.UTC(query.year, query.month, 0, 23, 59, 59, 999),
      );
      where.expenseDate = { gte: start, lte: end };
    } else if (query.year) {
      const start = new Date(Date.UTC(query.year, 0, 1, 0, 0, 0, 0));
      const end = new Date(Date.UTC(query.year, 11, 31, 23, 59, 59, 999));
      where.expenseDate = { gte: start, lte: end };
    }

    if (query.category) {
      where.category = query.category;
    }

    if (query.search) {
      where.description = {
        contains: query.search,
        mode: 'insensitive',
      };
    }

    const [total, rows] = await Promise.all([
      this.db.expense.count({ where }),
      this.db.expense.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { expenseDate: 'desc' },
      }),
    ]);

    return {
      items: rows.map(toExpenseDomain),
      total,
      page,
      pageSize,
    };
  }

  async getCashflowSummary(
    year: number,
    month: number,
  ): Promise<CashflowSummary> {
    const startOfMonth = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
    const endOfMonth = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));

    const [
      period,
      salesAgg,
      keysAgg,
      topUpAgg,
      platformAgg,
      expensesAgg,
      categoryGroups,
    ] = await Promise.all([
      this.getOrCreateCashPeriod(year, month),
      this.db.sale.aggregate({
        _sum: { totalRevenue: true },
        _count: { id: true },
        where: {
          soldAt: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
        },
      }),
      this.db.gamingAccount.aggregate({
        _sum: { costPrice: true },
        _count: { id: true },
        where: {
          accountStartDate: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
        },
      }),
      this.db.topUpOrder.aggregate({
        _sum: { costBs: true },
        where: {
          createdAt: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
          status: { not: 'FAILED' },
        },
      }),
      this.db.platformOrder.aggregate({
        _sum: { costBs: true },
        where: {
          createdAt: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
          status: { not: 'REFUNDED' },
        },
      }),
      this.db.expense.aggregate({
        _sum: { amount: true },
        where: {
          expenseDate: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
        },
      }),
      this.db.expense.groupBy({
        by: ['category'],
        _sum: { amount: true },
        _count: { id: true },
        where: {
          expenseDate: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
        },
      }),
    ]);

    const revenue = Number(salesAgg._sum.totalRevenue ?? 0);
    const keysCogs = Number(keysAgg._sum.costPrice ?? 0);
    const topUpCost = Number(topUpAgg._sum.costBs ?? 0);
    const platformCost = Number(platformAgg._sum.costBs ?? 0);
    const ordersCost = topUpCost + platformCost;
    const cogs = keysCogs;
    const grossProfit = revenue - keysCogs - ordersCost;
    const expenses = Number(expensesAgg._sum.amount ?? 0);
    const netProfit = grossProfit - expenses;
    const startingBalance = period.startingBalance;
    const projectedBankBalance =
      startingBalance + revenue - keysCogs - ordersCost - expenses;

    return new CashflowSummary({
      period: {
        year: period.year,
        month: period.month,
        startingBalance: period.startingBalance,
        isClosed: period.isClosed,
        notes: period.notes,
      },
      revenue,
      cogs,
      ordersCost,
      grossProfit,
      expenses,
      netProfit,
      projectedBankBalance,
      salesCount: salesAgg._count.id,
      keysPurchasedCount: keysAgg._count.id,
      expensesByCategory: categoryGroups.map((g) => ({
        category: g.category,
        total: Number(g._sum.amount ?? 0),
        count: g._count.id,
      })),
    });
  }
}
