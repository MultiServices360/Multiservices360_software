import { Injectable } from '@nestjs/common';
import type { UpdateTopUpOfferDto } from '@ms360/shared';

import { TopUpOffer } from '../../domain/entities/topup-offer.entity';
import { TopUpRepository } from '../../domain/repositories/topup.repository';

@Injectable()
export class UpdateTopUpOfferUseCase {
  constructor(private readonly topUpRepository: TopUpRepository) {}

  execute(id: string, dto: UpdateTopUpOfferDto): Promise<TopUpOffer> {
    const payload: UpdateTopUpOfferDto = {};
    if (dto.costUsd !== undefined) payload.costUsd = dto.costUsd;
    if (dto.isActive !== undefined) payload.isActive = dto.isActive;
    return this.topUpRepository.updateOffer(id, payload);
  }
}
