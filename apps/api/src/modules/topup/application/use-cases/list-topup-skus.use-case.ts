import { Injectable } from '@nestjs/common';

import { TopUpSku } from '../../domain/entities/topup-sku.entity';
import { TopUpRepository } from '../../domain/repositories/topup.repository';

@Injectable()
export class ListTopUpSkusUseCase {
  constructor(private readonly topUpRepository: TopUpRepository) {}

  execute(): Promise<TopUpSku[]> {
    return this.topUpRepository.listSkus();
  }
}
