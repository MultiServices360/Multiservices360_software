import { Injectable } from '@nestjs/common';
import type { ListGamingAccountsQueryDto } from '@ms360/shared';

import {
  GamingAccountRepository,
  type GamingAccountsPage,
  type ListGamingAccountsFilter,
} from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class ListGamingAccountsUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
  ) {}

  async execute(
    query: Partial<ListGamingAccountsQueryDto> = {},
  ): Promise<GamingAccountsPage> {
    const filter: ListGamingAccountsFilter = {};
    if (query.billingCycle) {
      filter.billingCycle = query.billingCycle;
    }
    if (query.q) {
      filter.q = query.q;
    }
    if (query.status && !query.q?.trim()) {
      filter.status = query.status;
    }
    if (query.sortBy) {
      filter.sortBy = query.sortBy;
    }
    if (query.page) {
      filter.page = query.page;
    }
    if (query.pageSize) {
      filter.pageSize = query.pageSize;
    }
    return this.gamingAccountRepository.findAll(filter);
  }
}
