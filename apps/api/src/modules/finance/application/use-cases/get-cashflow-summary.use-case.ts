import { Injectable } from '@nestjs/common';
import { CashflowSummary } from '../../domain/entities/cashflow-summary.vo';
import { FinanceRepository } from '../../domain/repositories/finance.repository';

@Injectable()
export class GetCashflowSummaryUseCase {
  constructor(private readonly financeRepository: FinanceRepository) {}

  async execute(year: number, month: number): Promise<CashflowSummary> {
    return this.financeRepository.getCashflowSummary(year, month);
  }
}
