import { Injectable } from '@nestjs/common';
import type { UpdateTopUpOrderDto } from '@ms360/shared';

import { TopUpOrder } from '../../domain/entities/topup-order.entity';
import { TopUpRepository } from '../../domain/repositories/topup.repository';

@Injectable()
export class UpdateTopUpOrderUseCase {
  constructor(private readonly repository: TopUpRepository) {}

  execute(id: string, dto: UpdateTopUpOrderDto): Promise<TopUpOrder> {
    return this.repository.updateOrder(id, dto);
  }
}
