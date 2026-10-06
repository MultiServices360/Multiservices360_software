import { Injectable } from '@nestjs/common';
import {
  computeTopUpCostBs,
  TOPUP_ORDER_STATUSES,
  type CreateTopUpOrderDto,
} from '@ms360/shared';

import { TopUpOrder } from '../../domain/entities/topup-order.entity';
import {
  TopUpRepository,
  type CreateTopUpOrderInput,
} from '../../domain/repositories/topup.repository';

@Injectable()
export class CreateTopUpOrderUseCase {
  constructor(private readonly topUpRepository: TopUpRepository) {}

  execute(
    dto: CreateTopUpOrderDto,
    soldByUserId: string,
  ): Promise<TopUpOrder> {
    const costBs = computeTopUpCostBs(dto.costUsd, dto.fxRateBs);
    const input: CreateTopUpOrderInput = {
      skuId: dto.skuId,
      supplierId: dto.supplierId,
      customerWhatsapp: dto.customerWhatsapp,
      costUsd: dto.costUsd,
      fxRateBs: dto.fxRateBs,
      salePriceBs: dto.salePriceBs,
      status: dto.status ?? TOPUP_ORDER_STATUSES.DELIVERED,
      soldByUserId,
      costBs,
    };
    if (dto.trainerNickname !== undefined) {
      input.trainerNickname = dto.trainerNickname;
    }
    if (dto.ptcUsername !== undefined) {
      input.ptcUsername = dto.ptcUsername;
    }
    if (dto.paymentLabel !== undefined) {
      input.paymentLabel = dto.paymentLabel;
    }
    if (dto.notes !== undefined) {
      input.notes = dto.notes;
    }
    if (dto.customerId !== undefined) {
      input.customerId = dto.customerId;
    }
    return this.topUpRepository.createOrder(input);
  }
}
