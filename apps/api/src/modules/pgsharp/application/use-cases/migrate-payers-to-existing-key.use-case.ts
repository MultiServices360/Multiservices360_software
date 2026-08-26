import { Injectable } from '@nestjs/common';
import type { MigratePayersToExistingKeyDto } from '@ms360/shared';

import {
  GamingAccountRepository,
  type MigrateExistingKeyResult,
} from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class MigratePayersToExistingKeyUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
  ) {}

  async execute(
    sourceAccountId: string,
    dto: MigratePayersToExistingKeyDto,
  ): Promise<MigrateExistingKeyResult> {
    return this.gamingAccountRepository.migratePayersToExistingKey(
      sourceAccountId,
      dto.targetAccountId,
      dto.payerDeviceIds,
      dto.productId,
    );
  }
}
