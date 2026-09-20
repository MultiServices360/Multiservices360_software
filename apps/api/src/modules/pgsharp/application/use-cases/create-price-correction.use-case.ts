import { Injectable } from '@nestjs/common';
import type { CreatePriceCorrectionDto } from '@ms360/shared';

import type { PriceCorrectionRequest } from '../../domain/entities/price-correction.entity';
import { GamingAccountRepository } from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class CreatePriceCorrectionUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
  ) {}

  async execute(
    deviceId: string,
    dto: CreatePriceCorrectionDto,
    requestedByUserId: string,
  ): Promise<PriceCorrectionRequest> {
    return this.gamingAccountRepository.createPriceCorrection({
      deviceId,
      proposedPrice: dto.proposedPrice,
      reason: dto.reason,
      requestedByUserId,
    });
  }
}
