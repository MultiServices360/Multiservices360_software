import { Injectable } from '@nestjs/common';
import type { CreateExpenseDto } from '@ms360/shared';
import { Expense } from '../../domain/entities/expense.entity';
import { CashPeriodClosedError } from '../../domain/errors/finance.errors';
import { FinanceRepository } from '../../domain/repositories/finance.repository';

@Injectable()
export class CreateExpenseUseCase {
  constructor(private readonly financeRepository: FinanceRepository) {}

  async execute(dto: CreateExpenseDto): Promise<Expense> {
    const expenseDate = dto.expenseDate
      ? new Date(dto.expenseDate)
      : new Date();
    const year = expenseDate.getFullYear();
    const month = expenseDate.getMonth() + 1;

    const period = await this.financeRepository.getOrCreateCashPeriod(
      year,
      month,
    );
    if (period.isClosed) {
      throw new CashPeriodClosedError(year, month);
    }

    return this.financeRepository.createExpense({
      ...dto,
      cashPeriodId: dto.cashPeriodId ?? period.id,
    });
  }
}
