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
    if (query.billingCycle) {
      return this.gamingAccountRepository.findAll({
        billingCycle: query.billingCycle,
      });
    }
    return this.gamingAccountRepository.findAll();
  }
}
