import { Injectable } from '@nestjs/common';
import type { AssignGamingSlotDto } from '@ms360/shared';

import {
  GamingAccountRepository,
  type AssignSlotResult,
} from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class AssignGamingSlotUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
  ) {}

  async execute(
    deviceId: string,
    dto: AssignGamingSlotDto,
  ): Promise<AssignSlotResult> {
    const input: {
      deviceId: string;
      customerWhatsapp: string;
      customerName: string;
      pricePaid: number;
      productId: string;
      notes?: string;
      clientStartDate?: Date;
    } = {
      deviceId,
      customerWhatsapp: dto.customerWhatsapp,
      customerName: dto.customerName,
      pricePaid: dto.pricePaid,
      productId: dto.productId,
    };

    if (dto.notes !== undefined) input.notes = dto.notes;
    if (dto.clientStartDate !== undefined) {
      input.clientStartDate = dto.clientStartDate;
    }

    return this.gamingAccountRepository.assignSlot(input);
  }
}
