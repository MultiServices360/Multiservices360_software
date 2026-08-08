import { Injectable } from '@nestjs/common';
import {
  addCalendarMonths,
  PGSHARP_RENEW_MONTHS,
  type RenewGamingKeyDto,
} from '@ms360/shared';

import {
  GamingAccountNotFoundError,
  InvalidRenewEndDateError,
} from '../../domain/errors/pgsharp.errors';
import {
  GamingAccountRepository,
  type RenewKeyResult,
} from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class RenewGamingKeyUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
  ) {}

  async execute(
    accountId: string,
    dto: RenewGamingKeyDto,
  ): Promise<RenewKeyResult> {
    const account = await this.gamingAccountRepository.findById(accountId);
    if (!account) {
      throw new GamingAccountNotFoundError(accountId);
    }

    const months = PGSHARP_RENEW_MONTHS[account.billingCycle] ?? 1;
    const suggested = addCalendarMonths(account.accountEndDate, months);
    const newEnd = dto.accountEndDate ?? suggested;
    if (newEnd <= account.accountStartDate) {
      throw new InvalidRenewEndDateError();
    }

    return this.gamingAccountRepository.renewKey(accountId, dto, newEnd);
  }
}
