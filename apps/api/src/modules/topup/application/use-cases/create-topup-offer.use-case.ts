import { Injectable } from '@nestjs/common';
import type { CreateTopUpOfferDto } from '@ms360/shared';

import { TopUpOffer } from '../../domain/entities/topup-offer.entity';
import { TopUpRepository } from '../../domain/repositories/topup.repository';

@Injectable()
export class CreateTopUpOfferUseCase {
  constructor(private readonly topUpRepository: TopUpRepository) {}

  execute(dto: CreateTopUpOfferDto): Promise<TopUpOffer> {
    return this.topUpRepository.createOffer(dto);
  }
}
