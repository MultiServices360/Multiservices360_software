import { Injectable } from '@nestjs/common';
import { addCalendarMonth, type RenewGamingKeyDto } from '@ms360/shared';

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

    const suggested = addCalendarMonth(account.accountEndDate);
    const newEnd = dto.accountEndDate ?? suggested;
    if (newEnd <= account.accountStartDate) {
      throw new InvalidRenewEndDateError();
    }

    return this.gamingAccountRepository.renewKey(accountId, dto, newEnd);
  }
}
