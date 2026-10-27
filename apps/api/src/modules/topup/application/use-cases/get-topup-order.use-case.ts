import { Injectable } from '@nestjs/common';

import { TopUpOrder } from '../../domain/entities/topup-order.entity';
import { TopUpOrderNotFoundError } from '../../domain/errors/topup.errors';
import { TopUpRepository } from '../../domain/repositories/topup.repository';

@Injectable()
export class GetTopUpOrderUseCase {
  constructor(private readonly repository: TopUpRepository) {}

  async execute(id: string): Promise<TopUpOrder> {
    const order = await this.repository.findOrderById(id);
    if (!order) {
      throw new TopUpOrderNotFoundError();
    }
    return order;
  }
}
