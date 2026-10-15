import { Injectable } from '@nestjs/common';

import { TopUpOrder } from '../../domain/entities/topup-order.entity';
import { TopUpRepository } from '../../domain/repositories/topup.repository';

@Injectable()
export class DeliverTopUpOrderUseCase {
  constructor(private readonly topUpRepository: TopUpRepository) {}

  execute(id: string): Promise<TopUpOrder> {
    return this.topUpRepository.deliverOrder(id);
  }
}
