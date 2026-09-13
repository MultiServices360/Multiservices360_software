import { Injectable } from '@nestjs/common';
import type { UpdateExpenseDto } from '@ms360/shared';
import { Expense } from '../../domain/entities/expense.entity';
import {
  CashPeriodClosedError,
  ExpenseNotFoundError,
} from '../../domain/errors/finance.errors';
import { FinanceRepository } from '../../domain/repositories/finance.repository';

@Injectable()
export class UpdateExpenseUseCase {
  constructor(private readonly financeRepository: FinanceRepository) {}

  async execute(id: string, dto: UpdateExpenseDto): Promise<Expense> {
    const existing = await this.financeRepository.findExpenseById(id);
    if (!existing) {
      throw new ExpenseNotFoundError(id);
    }

    if (existing.cashPeriodId) {
      const year = existing.expenseDate.getFullYear();
      const month = existing.expenseDate.getMonth() + 1;
      const period = await this.financeRepository.getOrCreateCashPeriod(
        year,
        month,
      );
      if (period.isClosed) {
        throw new CashPeriodClosedError(year, month);
      }
    }

    return this.financeRepository.updateExpense(id, dto);
  }
}
