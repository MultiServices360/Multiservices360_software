import { Injectable } from '@nestjs/common';
import {
  financePlatformForFamily,
  parseDateOnly,
  proratePlatformPlan,
  todayDateOnlyInLaPaz,
  type CreatePlatformOrderDto,
  type ListPlatformOrdersQueryDto,
  type PlatformRefundDto,
  type UpdatePlatformOrderDto,
} from '@ms360/shared';

import { PlatformOrder } from '../../domain/entities/platform-order.entity';
import {
  PlatformRepository,
  type PaginatedPlatformOrders,
} from '../../domain/repositories/platform.repository';

@Injectable()
export class ListPlatformOrdersUseCase {
  constructor(private readonly repository: PlatformRepository) {}

  execute(query: ListPlatformOrdersQueryDto): Promise<PaginatedPlatformOrders> {
    return this.repository.listOrders(query);
  }
}

@Injectable()
export class GetPlatformOrderUseCase {
  constructor(private readonly repository: PlatformRepository) {}

  execute(id: string): Promise<PlatformOrder> {
    return this.repository.findOrder(id);
  }
}

@Injectable()
export class CreatePlatformOrderUseCase {
  constructor(private readonly repository: PlatformRepository) {}

  execute(
    dto: CreatePlatformOrderDto,
    soldByUserId: string,
  ): Promise<PlatformOrder> {
    return this.repository.createOrder({ ...dto, soldByUserId });
  }
}

@Injectable()
export class FailPlatformOrderUseCase {
  constructor(private readonly repository: PlatformRepository) {}

  execute(id: string): Promise<PlatformOrder> {
    return this.repository.failOrder(id);
  }
}

@Injectable()
export class RefundPlatformOrderUseCase {
  constructor(private readonly repository: PlatformRepository) {}

  async execute(id: string, dto: PlatformRefundDto): Promise<PlatformOrder> {
    const order = await this.repository.findOrder(id);
    const asOf = dto.asOf ? parseDateOnly(dto.asOf) : todayDateOnlyInLaPaz();
    const plan = proratePlatformPlan({
      salePriceBs: order.salePriceBs,
      durationDays: order.durationDays,
      startsAt: order.startsAt,
      asOf,
    });
    return this.repository.refundOrder({
      id,
      asOf,
      refundBs: plan.refundBs,
      platform: financePlatformForFamily(order.family),
      description: `Reembolso ${order.skuName} · ${order.supplierTransactionRef}`,
    });
  }
}

@Injectable()
export class UpdatePlatformOrderUseCase {
  constructor(private readonly repository: PlatformRepository) {}

  execute(id: string, dto: UpdatePlatformOrderDto): Promise<PlatformOrder> {
    return this.repository.updateOrder(id, dto);
  }
}

@Injectable()
export class DeletePlatformOrderUseCase {
  constructor(private readonly repository: PlatformRepository) {}

  execute(id: string): Promise<void> {
    return this.repository.deleteOrder(id);
  }
}
