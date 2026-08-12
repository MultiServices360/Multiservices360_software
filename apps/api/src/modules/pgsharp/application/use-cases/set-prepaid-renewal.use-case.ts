import { Injectable } from '@nestjs/common';
import type { PrepaidGamingRenewalDto } from '@ms360/shared';

import {
  GamingAccountRepository,
  type SlotActionResult,
} from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class SetPrepaidRenewalUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
  ) {}

  async execute(
    deviceId: string,
    dto: PrepaidGamingRenewalDto,
  ): Promise<SlotActionResult> {
    return this.gamingAccountRepository.setPrepaidRenewal(
      deviceId,
      dto.amount,
    );
  }
}
