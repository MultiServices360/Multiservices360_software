import { Injectable } from '@nestjs/common';
import type { PriceCorrectionStatus } from '@ms360/shared';

import type { PriceCorrectionRequest } from '../../domain/entities/price-correction.entity';
import { GamingAccountRepository } from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class ListPriceCorrectionsUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
  ) {}

  async execute(
    status: PriceCorrectionStatus,
  ): Promise<PriceCorrectionRequest[]> {
    return this.gamingAccountRepository.listPriceCorrections(status);
  }
}
