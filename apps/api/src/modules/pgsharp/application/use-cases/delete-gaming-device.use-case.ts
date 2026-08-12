import { Injectable } from '@nestjs/common';

import {
  GamingAccountRepository,
  type SlotActionResult,
} from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class DeleteGamingDeviceUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
  ) {}

  async execute(deviceId: string): Promise<SlotActionResult> {
    return this.gamingAccountRepository.deleteEmptyDevice(deviceId);
  }
}
