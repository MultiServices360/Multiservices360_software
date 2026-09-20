import { Injectable } from '@nestjs/common';
import type { ReviewPriceCorrectionDto } from '@ms360/shared';

import type { PriceCorrectionRequest } from '../../domain/entities/price-correction.entity';
import { GamingAccountRepository } from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class ReviewPriceCorrectionUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
  ) {}

  async execute(
    requestId: string,
    dto: ReviewPriceCorrectionDto,
    reviewedByUserId: string,
  ): Promise<PriceCorrectionRequest> {
    const input: {
      requestId: string;
      action: 'apply' | 'reject';
      reviewedByUserId: string;
      note?: string;
    } = {
      requestId,
      action: dto.action,
      reviewedByUserId,
    };
    if (dto.note !== undefined) {
      input.note = dto.note;
    }
    return this.gamingAccountRepository.reviewPriceCorrection(input);
  }
}
