import { Injectable } from '@nestjs/common';

import {
  GamingAccountRepository,
  type SlotActionResult,
} from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class ReleaseGamingSlotUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
  ) {}

  async execute(deviceId: string): Promise<SlotActionResult> {
    return this.gamingAccountRepository.releaseSlot(deviceId);
  }
}
