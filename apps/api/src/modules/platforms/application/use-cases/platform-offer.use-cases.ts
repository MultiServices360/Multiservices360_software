import { Injectable } from '@nestjs/common';
import type {
  CreatePlatformOfferDto,
  UpdatePlatformOfferDto,
} from '@ms360/shared';

import { PlatformOffer } from '../../domain/entities/platform-offer.entity';
import { PlatformRepository } from '../../domain/repositories/platform.repository';

@Injectable()
export class ListPlatformOffersUseCase {
  constructor(private readonly repository: PlatformRepository) {}

  execute(): Promise<PlatformOffer[]> {
    return this.repository.listOffers();
  }
}

@Injectable()
export class CreatePlatformOfferUseCase {
  constructor(private readonly repository: PlatformRepository) {}

  execute(dto: CreatePlatformOfferDto): Promise<PlatformOffer> {
    return this.repository.createOffer(dto);
  }
}

@Injectable()
export class UpdatePlatformOfferUseCase {
  constructor(private readonly repository: PlatformRepository) {}

  execute(id: string, dto: UpdatePlatformOfferDto): Promise<PlatformOffer> {
    return this.repository.updateOffer(id, dto);
  }
}
