import { Injectable } from '@nestjs/common';
import { EXPIRING_SOON_DAYS, type RenewalsBoardQueryDto } from '@ms360/shared';

import { GamingAccount } from '../../domain/entities/gaming-account.entity';
import { GamingAccountRepository } from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class ListRenewalsBoardUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
  ) {}

  async execute(query: RenewalsBoardQueryDto): Promise<GamingAccount[]> {
    return this.gamingAccountRepository.listRenewalsBoard(
      query.status,
      EXPIRING_SOON_DAYS,
      query.billingCycle,
    );
  }
}
