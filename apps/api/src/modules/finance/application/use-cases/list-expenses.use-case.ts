import { Injectable } from '@nestjs/common';
import type { ListExpensesQueryDto } from '@ms360/shared';
import {
  FinanceRepository,
  type PaginatedExpenses,
} from '../../domain/repositories/finance.repository';

@Injectable()
export class ListExpensesUseCase {
  constructor(private readonly financeRepository: FinanceRepository) {}

  async execute(query: ListExpensesQueryDto): Promise<PaginatedExpenses> {
    return this.financeRepository.listExpenses(query);
  }
}
