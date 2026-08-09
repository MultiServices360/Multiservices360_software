import { Injectable } from '@nestjs/common';
import {
  addCalendarMonths,
  PGSHARP_RENEW_MONTHS,
  type RenewGamingKeyDto,
} from '@ms360/shared';

import {
  GamingAccountNotFoundError,
  InvalidRenewEndDateError,
  ProductNotFoundError,
} from '../../domain/errors/pgsharp.errors';
import {
  assertAllOccupiedDevicesRenew,
  assertRedeliverProductProvided,
} from '../../domain/policies/renew-gaming-key.policy';
import {
  GamingAccountRepository,
  type RenewKeyResult,
} from '../../domain/repositories/gaming-account.repository';
import { GamingProductRepository } from '../../domain/repositories/gaming-product.repository';

@Injectable()
export class RenewGamingKeyUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
    private readonly gamingProductRepository: GamingProductRepository,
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

    assertAllOccupiedDevicesRenew(account, dto.renewingDeviceIds);
    assertRedeliverProductProvided(dto.redeliver, dto.productId);

    if (dto.redeliver && dto.productId) {
      const product = await this.gamingProductRepository.findActiveById(
        dto.productId,
      );
      if (!product) {
        throw new ProductNotFoundError(dto.productId);
      }
    }

    return this.gamingAccountRepository.renewKey(accountId, dto, newEnd);
  }
}
