import { Injectable } from '@nestjs/common';

import type { CustomerProfile } from '../../domain/entities/customer-profile';
import { CustomerNotFoundError } from '../../domain/errors/customer.errors';
import { CustomerRepository } from '../../domain/repositories/customer.repository';

const RECENT_PURCHASES_LIMIT = 10;

@Injectable()
export class GetCustomerProfileUseCase {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(id: string): Promise<CustomerProfile> {
    const customer = await this.customerRepository.findById(id);
    if (!customer) {
      throw new CustomerNotFoundError(id);
    }

    const [aggregate, recentPurchases, activeSlotList] = await Promise.all([
      this.customerRepository.getPurchaseAggregate(id),
      this.customerRepository.listRecentPurchases(id, RECENT_PURCHASES_LIMIT),
      this.customerRepository.listActiveSlots(id),
    ]);

    return {
      customer,
      stats: {
        purchasesCount: aggregate.count,
        totalSpentBs: Math.round(aggregate.totalRevenue * 100) / 100,
        lastPurchaseAt: aggregate.lastSoldAt,
        activeSlots: activeSlotList.length,
      },
      recentPurchases,
      activeSlotList,
    };
  }
}
