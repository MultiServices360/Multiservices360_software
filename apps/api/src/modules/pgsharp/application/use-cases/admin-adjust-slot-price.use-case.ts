import { Injectable } from '@nestjs/common';
import type { AdminAdjustSlotPriceDto } from '@ms360/shared';

import type { PriceCorrectionRequest } from '../../domain/entities/price-correction.entity';
import { GamingAccountRepository } from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class AdminAdjustSlotPriceUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
  ) {}

  async execute(
    deviceId: string,
    dto: AdminAdjustSlotPriceDto,
    reviewedByUserId: string,
  ): Promise<PriceCorrectionRequest> {
    return this.gamingAccountRepository.adminAdjustSlotPrice({
      deviceId,
      pricePaid: dto.pricePaid,
      reason: dto.reason,
      reviewedByUserId,
    });
  }
}
