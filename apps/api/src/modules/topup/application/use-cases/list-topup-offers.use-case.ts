import { Injectable } from '@nestjs/common';

import { TopUpOffer } from '../../domain/entities/topup-offer.entity';
import { TopUpRepository } from '../../domain/repositories/topup.repository';

@Injectable()
export class ListTopUpOffersUseCase {
  constructor(private readonly topUpRepository: TopUpRepository) {}

  execute(): Promise<TopUpOffer[]> {
    return this.topUpRepository.listOffers();
  }
}
