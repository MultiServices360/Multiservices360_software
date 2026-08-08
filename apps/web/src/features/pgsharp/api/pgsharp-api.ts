import {
  assignGamingSlotSchema,
  createGamingAccountSchema,
  createGamingProductSchema,
  gamingLookupQuerySchema,
  migratePayersToNewKeySchema,
  renewalsBoardQuerySchema,
  renewGamingKeySchema,
  type AssignGamingSlotDto,
  type CreateGamingAccountDto,
  type CreateGamingProductDto,
  type MigratePayersToNewKeyDto,
  type RenewGamingKeyDto,
} from '@ms360/shared';

import { apiFetch } from '../../../shared/api/client';
import { parseClient } from '../../../shared/lib/zod-client';

export type GamingDevice = {
  id: string;
  deviceLabel: string;
  status: 'AVAILABLE' | 'OCCUPIED';
  customerId: string | null;
  customerWhatsapp: string | null;
  clientStartDate: string | null;
  pricePaid: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type GamingMargin = {
  costPrice: number;
  revenue: number;
  profit: number;
  underfunded: boolean;
};

export type GamingAccount = {
  id: string;
  accountId: string;
  pgsharpKey: string;
  platform: string;
  groupLabel: string | null;
  email: string;
  maxDevices: number;
  billingCycle: 'MONTHLY' | 'QUARTERLY';
  accountStartDate: string;
  accountEndDate: string;
  costPrice: number;
  costUsd: number | null;
  exchangeRateBs: number | null;
  notes: string | null;
  isActive: boolean;
  availableSlots: number;
  hasEmptySlots?: boolean;
  margin?: GamingMargin;
  createdAt: string;
  updatedAt: string;
  devices: GamingDevice[];
};

export type GamingMetrics = {
  availableSlots: number;
  occupiedSlots: number;
  activeAccounts: number;
  accountsExpiringSoon: number;
};

export type GamingProduct = {
  id: string;
  name: string;
  category: string;
  platform: string;
  costPrice: number;
  salePrice: number;
  isActive: boolean;
};

export type RenewalsStatus = 'expiring' | 'expired' | 'active';

export async function fetchGamingMetrics(): Promise<GamingMetrics> {
  return apiFetch<GamingMetrics>('/gaming/metrics');
}

export async function listGamingAccounts(
  billingCycle?: 'MONTHLY' | 'QUARTERLY',
): Promise<GamingAccount[]> {
  const qs = billingCycle ? `?billingCycle=${billingCycle}` : '';
  return apiFetch<GamingAccount[]>(`/gaming/accounts${qs}`);
}

export async function listRenewalsBoard(
  status: RenewalsStatus,
  billingCycle?: 'MONTHLY' | 'QUARTERLY',
): Promise<GamingAccount[]> {
  const query = parseClient(renewalsBoardQuerySchema, { status, billingCycle });
  const params = new URLSearchParams({ status: query.status });
  if (query.billingCycle) params.set('billingCycle', query.billingCycle);
  return apiFetch<GamingAccount[]>(`/gaming/renewals?${params.toString()}`);
}

export async function lookupGaming(q: string) {
  const query = parseClient(gamingLookupQuerySchema, { q });
  return apiFetch<{
    matchedBy: 'key' | 'claimId';
    claimId: string | null;
    deviceId: string | null;
    account: GamingAccount;
  }>(`/gaming/lookup?q=${encodeURIComponent(query.q)}`);
}

export async function getGamingAccount(id: string): Promise<GamingAccount> {
  return apiFetch<GamingAccount>(`/gaming/accounts/${id}`);
}

export async function createGamingAccount(
  dto: CreateGamingAccountDto,
): Promise<GamingAccount> {
  const parsed = parseClient(createGamingAccountSchema, dto);
  return apiFetch<GamingAccount>('/gaming/accounts', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
}

export async function renewGamingKey(id: string, dto: RenewGamingKeyDto) {
  const parsed = parseClient(renewGamingKeySchema, dto);
  return apiFetch<{ account: GamingAccount; claimIds: string[] }>(
    `/gaming/accounts/${id}/renew`,
    { method: 'POST', body: JSON.stringify(parsed) },
  );
}

export async function migratePayersToNewKey(
  id: string,
  dto: MigratePayersToNewKeyDto,
) {
  const parsed = parseClient(migratePayersToNewKeySchema, dto);
  return apiFetch<{
    oldAccount: GamingAccount;
    newAccount: GamingAccount;
    claimIds: string[];
  }>(`/gaming/accounts/${id}/migrate`, {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
}

export async function assignGamingSlot(
  deviceId: string,
  dto: AssignGamingSlotDto,
) {
  const parsed = parseClient(assignGamingSlotSchema, dto);
  return apiFetch<{
    saleId: string;
    claimId: string;
    customerId: string;
    deviceId: string;
    account: GamingAccount;
  }>(`/gaming/devices/${deviceId}/assign`, {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
}

export async function listGamingProducts(): Promise<GamingProduct[]> {
  return apiFetch<GamingProduct[]>('/gaming/products');
}

export async function createGamingProduct(
  dto: CreateGamingProductDto,
): Promise<GamingProduct> {
  const parsed = parseClient(createGamingProductSchema, dto);
  return apiFetch<GamingProduct>('/gaming/products', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
}
