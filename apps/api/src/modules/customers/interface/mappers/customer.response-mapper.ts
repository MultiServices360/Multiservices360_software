import type {
  CustomerListItemDto,
  CustomerProfileResponseDto,
  ListCustomersResponseDto,
} from '@ms360/shared';

import type {
  CustomerProfile,
  CustomerSummary,
} from '../../domain/entities/customer-profile';
import type { Customer } from '../../domain/entities/customer.entity';
import type { CustomersPage } from '../../domain/repositories/customer.repository';

export class CustomerResponseMapper {
  static toListItem(
    customer: Customer,
    purchasesCount: number,
  ): CustomerListItemDto {
    return {
      id: customer.id,
      username: customer.username,
      name: customer.name,
      whatsapp: customer.whatsapp,
      notes: customer.notes,
      advanceBalance: customer.advanceBalance,
      purchasesCount,
      createdAt: customer.createdAt.toISOString(),
    };
  }

  static toSummary(summary: CustomerSummary): CustomerListItemDto {
    return CustomerResponseMapper.toListItem(
      summary.customer,
      summary.purchasesCount,
    );
  }

  static toPage(page: CustomersPage): ListCustomersResponseDto {
    return {
      items: page.items.map((item) => CustomerResponseMapper.toSummary(item)),
      total: page.total,
      page: page.page,
      pageSize: page.pageSize,
    };
  }

  static toProfile(profile: CustomerProfile): CustomerProfileResponseDto {
    const { customer, stats } = profile;
    return {
      id: customer.id,
      username: customer.username,
      name: customer.name,
      whatsapp: customer.whatsapp,
      notes: customer.notes,
      advanceBalance: customer.advanceBalance,
      advanceUpdatedAt: customer.advanceUpdatedAt?.toISOString() ?? null,
      createdAt: customer.createdAt.toISOString(),
      updatedAt: customer.updatedAt.toISOString(),
      stats: {
        purchasesCount: stats.purchasesCount,
        totalSpentBs: stats.totalSpentBs,
        lastPurchaseAt: stats.lastPurchaseAt?.toISOString() ?? null,
        activeSlots: stats.activeSlots,
      },
      recentPurchases: profile.recentPurchases.map((purchase) => ({
        saleId: purchase.saleId,
        claimId: purchase.claimId,
        soldAt: purchase.soldAt.toISOString(),
        totalRevenue: purchase.totalRevenue,
        productName: purchase.productName,
        gamingAccountId: purchase.gamingAccountId,
        pgsharpKey: purchase.pgsharpKey,
        deviceLabel: purchase.deviceLabel,
      })),
      activeSlotList: profile.activeSlotList.map((slot) => ({
        deviceId: slot.deviceId,
        deviceLabel: slot.deviceLabel,
        gamingAccountId: slot.gamingAccountId,
        pgsharpKey: slot.pgsharpKey,
        accountEndDate: slot.accountEndDate.toISOString(),
      })),
      soonestSlot: profile.soonestSlot
        ? {
            deviceId: profile.soonestSlot.deviceId,
            deviceLabel: profile.soonestSlot.deviceLabel,
            gamingAccountId: profile.soonestSlot.gamingAccountId,
            pgsharpKey: profile.soonestSlot.pgsharpKey,
            accountEndDate: profile.soonestSlot.accountEndDate.toISOString(),
          }
        : null,
      slotsPage: profile.slotsPage,
      purchasesPage: profile.purchasesPage,
    };
  }
}
