import { Injectable } from '@nestjs/common';

import { TopUpRepository } from '../../domain/repositories/topup.repository';

@Injectable()
export class SeedTopUpCatalogUseCase {
  constructor(private readonly topUpRepository: TopUpRepository) {}

  execute(): Promise<{ suppliersCreated: number; skusCreated: number }> {
    return this.topUpRepository.seedSuggestedCatalog();
  }
}
