import { Injectable } from '@nestjs/common';
import {
  CashPeriodClosedError,
  ExpenseNotFoundError,
} from '../../domain/errors/finance.errors';
import { FinanceRepository } from '../../domain/repositories/finance.repository';

@Injectable()
export class DeleteExpenseUseCase {
  constructor(private readonly financeRepository: FinanceRepository) {}

  async execute(id: string): Promise<void> {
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

    await this.financeRepository.deleteExpense(id);
  }
}
