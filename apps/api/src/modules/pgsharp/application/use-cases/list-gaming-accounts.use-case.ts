import { Injectable } from '@nestjs/common';
import type { ListGamingAccountsQueryDto } from '@ms360/shared';

import { GamingAccount } from '../../domain/entities/gaming-account.entity';
import { GamingAccountRepository } from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class ListGamingAccountsUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
  ) {}

  async execute(query: ListGamingAccountsQueryDto = {}): Promise<GamingAccount[]> {
    const filter: { billingCycle?: 'MONTHLY' | 'QUARTERLY'; q?: string } = {};
    if (query.billingCycle) {
      filter.billingCycle = query.billingCycle;
    }
    if (query.q) {
      filter.q = query.q;
    }
    return this.gamingAccountRepository.findAll(filter);
  }
}
