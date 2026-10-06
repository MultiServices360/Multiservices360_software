import { Injectable } from '@nestjs/common';
import {
  CUSTOMER_PROFILE_PAGE_SIZE,
  type CustomerProfileQueryDto,
} from '@ms360/shared';

import type {
  CustomerActiveSlot,
  CustomerProfile,
  CustomerPurchaseRecord,
} from '../../domain/entities/customer-profile';
import { CustomerNotFoundError } from '../../domain/errors/customer.errors';
import { CustomerRepository } from '../../domain/repositories/customer.repository';

const DEFAULT_QUERY: CustomerProfileQueryDto = {
  slotsPage: 1,
  purchasesPage: 1,
};

@Injectable()
export class GetCustomerProfileUseCase {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(
    id: string,
    query: CustomerProfileQueryDto = DEFAULT_QUERY,
  ): Promise<CustomerProfile> {
    const customer = await this.customerRepository.findById(id);
    if (!customer) {
      throw new CustomerNotFoundError(id);
    }

    const [aggregate, purchases, slots] = await Promise.all([
      this.customerRepository.getPurchaseAggregate(id),
      this.customerRepository.listRecentPurchases(id),
      this.customerRepository.listActiveSlots(id),
    ]);

    const slotsQ = normalizeQuery(query.slotsQ);
    const purchasesQ = normalizeQuery(query.purchasesQ);
    const slotMatches = slotsQ
      ? slots.filter((slot) => slotMatchesQuery(slot, slotsQ))
      : slots;
    const purchaseMatches = purchasesQ
      ? purchases.filter((purchase) =>
          purchaseMatchesQuery(purchase, purchasesQ),
        )
      : purchases;
    const slotPage = paginate(
      slotMatches,
      query.slotsPage,
      CUSTOMER_PROFILE_PAGE_SIZE,
    );
    const purchasePage = paginate(
      purchaseMatches,
      query.purchasesPage,
      CUSTOMER_PROFILE_PAGE_SIZE,
    );

    return {
      customer,
      stats: {
        purchasesCount: aggregate.count,
        totalSpentBs: Math.round(aggregate.totalRevenue * 100) / 100,
        lastPurchaseAt: aggregate.lastSoldAt,
        activeSlots: slots.length,
      },
      recentPurchases: purchasePage.items,
      activeSlotList: slotPage.items,
      soonestSlot: soonestSlot(slots),
      slotsPage: {
        total: slotPage.total,
        page: slotPage.page,
        pageSize: slotPage.pageSize,
      },
      purchasesPage: {
        total: purchasePage.total,
        page: purchasePage.page,
        pageSize: purchasePage.pageSize,
      },
    };
  }
}

function normalizeQuery(value: string | undefined): string {
  return value?.trim().toLowerCase() ?? '';
}

function slotMatchesQuery(slot: CustomerActiveSlot, query: string): boolean {
  return `${slot.pgsharpKey} ${slot.deviceLabel}`.toLowerCase().includes(query);
}

function purchaseMatchesQuery(
  purchase: CustomerPurchaseRecord,
  query: string,
): boolean {
  const haystack = [
    purchase.productName,
    purchase.pgsharpKey ?? '',
    purchase.deviceLabel ?? '',
    ...purchaseDateLabels(purchase.soldAt),
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(query);
}

const MONTHS_ES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
] as const;

function purchaseDateLabels(soldAt: Date): string[] {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/La_Paz',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(soldAt);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';
  const day = read('day');
  const month = read('month');
  const year = read('year');
  const monthIndex = Number(month) - 1;
  const monthName = MONTHS_ES[monthIndex] ?? '';
  return [
    `${day}/${month}/${year}`,
    `${year}-${month}-${day}`,
    `${day} ${monthName} ${year}`,
  ];
}

function soonestSlot(slots: CustomerActiveSlot[]): CustomerActiveSlot | null {
  if (slots.length === 0) return null;
  return slots.reduce((soonest, slot) =>
    slot.accountEndDate.getTime() < soonest.accountEndDate.getTime()
      ? slot
      : soonest,
  );
}

function paginate<T>(items: T[], page: number, pageSize: number) {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = total === 0 ? 1 : Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    total,
    page: safePage,
    pageSize,
  };
}
