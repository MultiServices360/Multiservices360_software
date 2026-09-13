import { Injectable } from '@nestjs/common';
import type { SetStartingBalanceDto } from '@ms360/shared';
import { CashPeriod } from '../../domain/entities/cash-period.entity';
import { CashPeriodClosedError } from '../../domain/errors/finance.errors';
import { FinanceRepository } from '../../domain/repositories/finance.repository';

@Injectable()
export class SetStartingBalanceUseCase {
  constructor(private readonly financeRepository: FinanceRepository) {}

  async execute(dto: SetStartingBalanceDto): Promise<CashPeriod> {
    const existing = await this.financeRepository.getOrCreateCashPeriod(
      dto.year,
      dto.month,
    );

    if (existing.isClosed) {
      throw new CashPeriodClosedError(dto.year, dto.month);
    }

    return this.financeRepository.setStartingBalance(dto);
  }
}
