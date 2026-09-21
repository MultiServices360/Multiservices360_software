import { Injectable } from '@nestjs/common';
import type { ListTopUpOrdersQueryDto } from '@ms360/shared';

import {
  TopUpRepository,
  type PaginatedTopUpOrders,
} from '../../domain/repositories/topup.repository';

@Injectable()
export class ListTopUpOrdersUseCase {
  constructor(private readonly topUpRepository: TopUpRepository) {}

  execute(query: ListTopUpOrdersQueryDto): Promise<PaginatedTopUpOrders> {
    return this.topUpRepository.listOrders(query);
  }
}
