import {
  addCustomerAdvanceSchema,
  createCustomerSchema,
  customerListItemSchema,
  customerProfileResponseSchema,
  listCustomersResponseSchema,
  updateCustomerSchema,
  type AddCustomerAdvanceDto,
  type CreateCustomerDto,
  type CustomerAdvanceFilter,
  type CustomerListItemDto,
  type CustomerProfileResponseDto,
  type CustomerUsernameFilter,
  type UpdateCustomerDto,
} from '@ms360/shared';

import { apiFetch } from '../../../shared/api/client';
import { parseClient } from '../../../shared/lib/zod-client';

function toIso(value: string | Date): string {
  return typeof value === 'string' ? value : value.toISOString();
}

export type CustomerListItem = Omit<CustomerListItemDto, 'createdAt'> & {
  createdAt: string;
};

export type CustomersPage = {
  items: CustomerListItem[];
  total: number;
  page: number;
  pageSize: number;
};

export type CustomerPurchase = Omit<
  CustomerProfileResponseDto['recentPurchases'][number],
  'soldAt'
> & { soldAt: string };

export type CustomerActiveSlot = Omit<
  CustomerProfileResponseDto['activeSlotList'][number],
  'accountEndDate'
> & { accountEndDate: string };

export type CustomerProfile = Omit<
  CustomerProfileResponseDto,
  | 'createdAt'
  | 'updatedAt'
  | 'advanceUpdatedAt'
  | 'stats'
  | 'recentPurchases'
  | 'activeSlotList'
  | 'soonestSlot'
> & {
  createdAt: string;
  updatedAt: string;
  advanceUpdatedAt: string | null;
  stats: Omit<CustomerProfileResponseDto['stats'], 'lastPurchaseAt'> & {
    lastPurchaseAt: string | null;
  };
  recentPurchases: CustomerPurchase[];
  activeSlotList: CustomerActiveSlot[];
  soonestSlot: CustomerActiveSlot | null;
};

export type CustomerProfileListParams = {
  slotsPage?: number;
  slotsQ?: string;
  purchasesPage?: number;
  purchasesQ?: string;
};

export type ListCustomersParams = {
  page?: number;
  pageSize?: number;
  q?: string;
  usernameFilter?: CustomerUsernameFilter;
  advanceFilter?: CustomerAdvanceFilter;
};

function normalizeListItem(raw: unknown): CustomerListItem {
  const parsed = parseClient(customerListItemSchema, raw);
  return { ...parsed, createdAt: toIso(parsed.createdAt) };
}

function normalizeProfile(raw: unknown): CustomerProfile {
  const parsed = parseClient(customerProfileResponseSchema, raw);
  return {
    ...parsed,
    createdAt: toIso(parsed.createdAt),
    updatedAt: toIso(parsed.updatedAt),
    advanceUpdatedAt: parsed.advanceUpdatedAt
      ? toIso(parsed.advanceUpdatedAt)
      : null,
    stats: {
      ...parsed.stats,
      lastPurchaseAt: parsed.stats.lastPurchaseAt
        ? toIso(parsed.stats.lastPurchaseAt)
        : null,
    },
    recentPurchases: parsed.recentPurchases.map((purchase) => ({
      ...purchase,
      soldAt: toIso(purchase.soldAt),
    })),
    activeSlotList: parsed.activeSlotList.map((slot) => ({
      ...slot,
      accountEndDate: toIso(slot.accountEndDate),
    })),
    soonestSlot: parsed.soonestSlot
      ? {
          ...parsed.soonestSlot,
          accountEndDate: toIso(parsed.soonestSlot.accountEndDate),
        }
      : null,
  };
}

export async function listCustomers(
  params: ListCustomersParams = {},
): Promise<CustomersPage> {
  const search = new URLSearchParams();
  if (params.page) search.set('page', String(params.page));
  if (params.pageSize) search.set('pageSize', String(params.pageSize));
  if (params.q && params.q.trim().length > 0) search.set('q', params.q.trim());
  if (params.usernameFilter && params.usernameFilter !== 'all') {
    search.set('usernameFilter', params.usernameFilter);
  }
  if (params.advanceFilter && params.advanceFilter !== 'all') {
    search.set('advanceFilter', params.advanceFilter);
  }
  const qs = search.toString() ? `?${search.toString()}` : '';
  const raw = await apiFetch<unknown>(`/customers${qs}`);
  const parsed = parseClient(listCustomersResponseSchema, raw);
  return {
    items: parsed.items.map((item) => normalizeListItem(item)),
    total: parsed.total,
    page: parsed.page,
    pageSize: parsed.pageSize,
  };
}

export async function fetchCustomerProfile(
  id: string,
  params: CustomerProfileListParams = {},
): Promise<CustomerProfile> {
  const search = new URLSearchParams();
  if (params.slotsPage) search.set('slotsPage', String(params.slotsPage));
  if (params.purchasesPage) {
    search.set('purchasesPage', String(params.purchasesPage));
  }
  if (params.slotsQ && params.slotsQ.trim().length > 0) {
    search.set('slotsQ', params.slotsQ.trim());
  }
  if (params.purchasesQ && params.purchasesQ.trim().length > 0) {
    search.set('purchasesQ', params.purchasesQ.trim());
  }
  const qs = search.toString() ? `?${search.toString()}` : '';
  const raw = await apiFetch<unknown>(
    `/customers/${encodeURIComponent(id)}${qs}`,
  );
  return normalizeProfile(raw);
}

export async function createCustomer(
  dto: CreateCustomerDto,
): Promise<CustomerListItem> {
  const parsed = parseClient(createCustomerSchema, dto);
  const raw = await apiFetch<unknown>('/customers', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
  return normalizeListItem(raw);
}

export async function updateCustomer(
  id: string,
  dto: UpdateCustomerDto,
): Promise<CustomerProfile> {
  const parsed = parseClient(updateCustomerSchema, dto);
  const raw = await apiFetch<unknown>(`/customers/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(parsed),
  });
  return normalizeProfile(raw);
}

export async function addCustomerAdvance(
  id: string,
  dto: AddCustomerAdvanceDto,
): Promise<CustomerProfile> {
  const parsed = parseClient(addCustomerAdvanceSchema, dto);
  const raw = await apiFetch<unknown>(
    `/customers/${encodeURIComponent(id)}/advance`,
    {
      method: 'POST',
      body: JSON.stringify(parsed),
    },
  );
  return normalizeProfile(raw);
}

export async function clearCustomerAdvance(
  id: string,
): Promise<CustomerProfile> {
  const raw = await apiFetch<unknown>(
    `/customers/${encodeURIComponent(id)}/advance/clear`,
    { method: 'POST' },
  );
  return normalizeProfile(raw);
}
