import { Injectable } from '@nestjs/common';

import type { TopUpComparison } from '../../domain/entities/topup-comparison';
import { TopUpRepository } from '../../domain/repositories/topup.repository';

@Injectable()
export class GetTopUpComparisonUseCase {
  constructor(private readonly topUpRepository: TopUpRepository) {}

  execute(skuId?: string): Promise<TopUpComparison> {
    if (skuId) {
      return this.topUpRepository.getComparison(skuId);
    }
    return this.topUpRepository.getComparison();
  }
}
