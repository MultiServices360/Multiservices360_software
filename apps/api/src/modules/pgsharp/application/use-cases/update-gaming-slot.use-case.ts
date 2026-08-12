import { Injectable } from '@nestjs/common';
import type { UpdateGamingSlotDto } from '@ms360/shared';

import {
  GamingAccountRepository,
  type SlotActionResult,
  type UpdateSlotInput,
} from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class UpdateGamingSlotUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
  ) {}

  async execute(
    deviceId: string,
    dto: UpdateGamingSlotDto,
  ): Promise<SlotActionResult> {
    const input: UpdateSlotInput = { deviceId };

    if (dto.customerWhatsapp !== undefined) {
      input.customerWhatsapp = dto.customerWhatsapp;
    }
    if (dto.customerName !== undefined) {
      input.customerName = dto.customerName;
    }
    if (dto.notes !== undefined) {
      input.notes = dto.notes;
    }

    return this.gamingAccountRepository.updateSlot(input);
  }
}
