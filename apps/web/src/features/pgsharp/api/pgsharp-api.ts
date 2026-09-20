import {
  adminAdjustSlotPriceSchema,
  assignGamingSlotSchema,
  createPriceCorrectionSchema,
  createGamingAccountSchema,
  createGamingMailboxSchema,
  createGamingProductSchema,
  gamingAccountResponseSchema,
  gamingAccountsPageResponseSchema,
  gamingLookupQuerySchema,
  gamingLookupResponseSchema,
  gamingMetricsResponseSchema,
  gamingMailboxResponseSchema,
  gamingProductResponseSchema,
  listGamingAccountsQuerySchema,
  listGamingMailboxesResponseSchema,
  listPriceCorrectionsQuerySchema,
  listPriceCorrectionsResponseSchema,
  migratePayersToExistingKeySchema,
  migratePayersToNewKeySchema,
  prepaidGamingRenewalSchema,
  reviewPriceCorrectionSchema,
  priceCorrectionResponseSchema,
  renewalsBoardQuerySchema,
  renewGamingKeySchema,
  updateGamingAccountSchema,
  updateGamingMailboxSchema,
  updateGamingSlotSchema,
  type AdminAdjustSlotPriceDto,
  type AssignGamingSlotDto,
  type CreatePriceCorrectionDto,
  type CreateGamingAccountDto,
  type CreateGamingMailboxDto,
  type CreateGamingProductDto,
  type GamingDeviceResponseDto,
  type GamingMailboxResponseDto,
  type ListGamingAccountsQueryDto,
  type MigratePayersToExistingKeyDto,
  type MigratePayersToNewKeyDto,
  type PrepaidGamingRenewalDto,
  type ListPriceCorrectionsQueryDto,
  type PriceCorrectionResponseDto,
  type ReviewPriceCorrectionDto,
  type RenewGamingKeyDto,
  type UpdateGamingAccountDto,
  type UpdateGamingMailboxDto,
  type UpdateGamingSlotDto,
} from '@ms360/shared';

import { apiFetch } from '../../../shared/api/client';
import { parseClient } from '../../../shared/lib/zod-client';

export type GamingDevice = {
  id: string;
  deviceLabel: string;
  status: 'AVAILABLE' | 'OCCUPIED';
  customerId: string | null;
  customerWhatsapp: string | null;
  customerName: string | null;
  clientStartDate: string | null;
  pricePaid: number | null;
  prepaidRenewalAmount: number | null;
  prepaidRenewalAt: string | null;
  notes: string | null;
  claimId: string | null;
  pendingPriceCorrection: boolean;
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

export type GamingMailbox = {
  id: string;
  email: string;
  label: string | null;
  isActive: boolean;
  accountsCount?: number;
  createdAt: string;
  updatedAt: string;
};

export type RenewalsStatus = 'expiring' | 'expired' | 'active';

function toIso(value: string | Date | null | undefined): string | null {
  if (value == null) return null;
  if (typeof value === 'string') return value;
  return value.toISOString();
}

function normalizeDevice(device: GamingDeviceResponseDto): GamingDevice {
  return {
    id: device.id,
    deviceLabel: device.deviceLabel,
    status: device.status,
    customerId: device.customerId,
    customerWhatsapp: device.customerWhatsapp,
    customerName: device.customerName,
    clientStartDate: toIso(device.clientStartDate),
    pricePaid: device.pricePaid,
    prepaidRenewalAmount: device.prepaidRenewalAmount,
    prepaidRenewalAt: toIso(device.prepaidRenewalAt),
    notes: device.notes,
    claimId: device.claimId,
    pendingPriceCorrection: device.pendingPriceCorrection === true,
    createdAt: toIso(device.createdAt) ?? '',
    updatedAt: toIso(device.updatedAt) ?? '',
  };
}

function normalizeAccount(raw: unknown): GamingAccount {
  const account = parseClient(gamingAccountResponseSchema, raw);
  return {
    id: account.id,
    accountId: account.accountId,
    pgsharpKey: account.pgsharpKey,
    platform: account.platform,
    groupLabel: account.groupLabel,
    email: account.email,
    maxDevices: account.maxDevices,
    billingCycle: account.billingCycle,
    accountStartDate: toIso(account.accountStartDate) ?? '',
    accountEndDate: toIso(account.accountEndDate) ?? '',
    costPrice: account.costPrice,
    costUsd: account.costUsd,
    exchangeRateBs: account.exchangeRateBs,
    notes: account.notes,
    isActive: account.isActive,
    availableSlots: account.availableSlots,
    hasEmptySlots: account.hasEmptySlots,
    margin: account.margin,
    createdAt: toIso(account.createdAt) ?? '',
    updatedAt: toIso(account.updatedAt) ?? '',
    devices: account.devices.map(normalizeDevice),
  };
}

function normalizeProduct(raw: unknown): GamingProduct {
  const product = parseClient(gamingProductResponseSchema, raw);
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    platform: product.platform,
    costPrice: product.costPrice,
    salePrice: product.salePrice,
    isActive: product.isActive,
  };
}

export async function fetchGamingMetrics(): Promise<GamingMetrics> {
  const raw = await apiFetch<unknown>('/gaming/metrics');
  return parseClient(gamingMetricsResponseSchema, raw);
}

export type GamingAccountsPage = {
  items: GamingAccount[];
  total: number;
  page: number;
  pageSize: number;
};

export async function listGamingAccounts(
  query: Partial<ListGamingAccountsQueryDto> = {},
): Promise<GamingAccountsPage> {
  const params = new URLSearchParams();
  if (query.billingCycle) params.set('billingCycle', query.billingCycle);
  if (query.q && query.q.trim().length > 0) params.set('q', query.q.trim());
  if (query.status) params.set('status', query.status);
  if (query.page) params.set('page', String(query.page));
  if (query.pageSize) params.set('pageSize', String(query.pageSize));
  const qs = params.toString() ? `?${params.toString()}` : '';
  const raw = await apiFetch<unknown>(`/gaming/accounts${qs}`);
  const parsed = parseClient(gamingAccountsPageResponseSchema, raw);
  return {
    items: parsed.items.map((item) => normalizeAccount(item)),
    total: parsed.total,
    page: parsed.page,
    pageSize: parsed.pageSize,
  };
}

export async function listRenewalsBoard(
  status: RenewalsStatus,
  billingCycle?: 'MONTHLY' | 'QUARTERLY',
): Promise<GamingAccount[]> {
  const query = parseClient(renewalsBoardQuerySchema, { status, billingCycle });
  const params = new URLSearchParams({ status: query.status });
  if (query.billingCycle) params.set('billingCycle', query.billingCycle);
  const raw = await apiFetch<unknown[]>(`/gaming/renewals?${params.toString()}`);
  return raw.map((item) => normalizeAccount(item));
}

export async function lookupGaming(q: string) {
  const query = parseClient(gamingLookupQuerySchema, { q });
  const raw = await apiFetch<unknown>(
    `/gaming/lookup?q=${encodeURIComponent(query.q)}`,
  );
  const parsed = parseClient(gamingLookupResponseSchema, raw);
  return {
    matchedBy: parsed.matchedBy,
    claimId: parsed.claimId,
    deviceId: parsed.deviceId,
    account: normalizeAccount(parsed.account),
  };
}

export async function getGamingAccount(id: string): Promise<GamingAccount> {
  const raw = await apiFetch<unknown>(`/gaming/accounts/${id}`);
  return normalizeAccount(raw);
}

export async function createGamingAccount(
  dto: CreateGamingAccountDto,
): Promise<GamingAccount> {
  const parsed = parseClient(createGamingAccountSchema, dto);
  const raw = await apiFetch<unknown>('/gaming/accounts', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
  return normalizeAccount(raw);
}

export async function updateGamingAccount(
  id: string,
  dto: UpdateGamingAccountDto,
): Promise<GamingAccount> {
  const parsed = parseClient(updateGamingAccountSchema, dto);
  const raw = await apiFetch<unknown>(`/gaming/accounts/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(parsed),
  });
  return normalizeAccount(raw);
}

export async function deleteGamingAccount(id: string): Promise<void> {
  await apiFetch<void>(`/gaming/accounts/${id}`, {
    method: 'DELETE',
  });
}

export async function renewGamingKey(id: string, dto: RenewGamingKeyDto) {
  const parsed = parseClient(renewGamingKeySchema, dto);
  const raw = await apiFetch<{ account: unknown; claimIds: string[] }>(
    `/gaming/accounts/${id}/renew`,
    { method: 'POST', body: JSON.stringify(parsed) },
  );
  return {
    account: normalizeAccount(raw.account),
    claimIds: raw.claimIds,
  };
}

export async function migratePayersToNewKey(
  id: string,
  dto: MigratePayersToNewKeyDto,
) {
  const parsed = parseClient(migratePayersToNewKeySchema, dto);
  const raw = await apiFetch<{
    oldAccount: unknown;
    newAccount: unknown;
    claimIds: string[];
  }>(`/gaming/accounts/${id}/migrate`, {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
  return {
    oldAccount: normalizeAccount(raw.oldAccount),
    newAccount: normalizeAccount(raw.newAccount),
    claimIds: raw.claimIds,
  };
}

export async function migratePayersToExistingKey(
  id: string,
  dto: MigratePayersToExistingKeyDto,
) {
  const parsed = parseClient(migratePayersToExistingKeySchema, dto);
  const raw = await apiFetch<{
    oldAccount: unknown;
    newAccount: unknown;
    claimIds: string[];
  }>(`/gaming/accounts/${id}/migrate-existing`, {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
  return {
    oldAccount: normalizeAccount(raw.oldAccount),
    newAccount: normalizeAccount(raw.newAccount),
    claimIds: raw.claimIds,
  };
}

export async function assignGamingSlot(
  deviceId: string,
  dto: AssignGamingSlotDto,
) {
  const parsed = parseClient(assignGamingSlotSchema, dto);
  const raw = await apiFetch<{
    saleId: string;
    claimId: string;
    customerId: string;
    deviceId: string;
    account: unknown;
  }>(`/gaming/devices/${deviceId}/assign`, {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
  return {
    saleId: raw.saleId,
    claimId: raw.claimId,
    customerId: raw.customerId,
    deviceId: raw.deviceId,
    account: normalizeAccount(raw.account),
  };
}

export type SlotActionResult = {
  deviceId: string;
  account: GamingAccount;
};

export async function updateGamingSlot(
  deviceId: string,
  dto: UpdateGamingSlotDto,
): Promise<SlotActionResult> {
  const parsed = parseClient(updateGamingSlotSchema, dto);
  const raw = await apiFetch<{ deviceId: string; account: unknown }>(
    `/gaming/devices/${deviceId}`,
    { method: 'PATCH', body: JSON.stringify(parsed) },
  );
  return { deviceId: raw.deviceId, account: normalizeAccount(raw.account) };
}

export async function setPrepaidRenewal(
  deviceId: string,
  dto: PrepaidGamingRenewalDto,
): Promise<SlotActionResult> {
  const parsed = parseClient(prepaidGamingRenewalSchema, dto);
  const raw = await apiFetch<{ deviceId: string; account: unknown }>(
    `/gaming/devices/${deviceId}/prepaid-renewal`,
    { method: 'POST', body: JSON.stringify(parsed) },
  );
  return { deviceId: raw.deviceId, account: normalizeAccount(raw.account) };
}

export async function unsetPrepaidRenewal(
  deviceId: string,
): Promise<SlotActionResult> {
  const raw = await apiFetch<{ deviceId: string; account: unknown }>(
    `/gaming/devices/${deviceId}/prepaid-renewal`,
    { method: 'DELETE' },
  );
  return { deviceId: raw.deviceId, account: normalizeAccount(raw.account) };
}

export async function releaseGamingSlot(
  deviceId: string,
): Promise<SlotActionResult> {
  const raw = await apiFetch<{ deviceId: string; account: unknown }>(
    `/gaming/devices/${deviceId}/release`,
    { method: 'POST' },
  );
  return { deviceId: raw.deviceId, account: normalizeAccount(raw.account) };
}

export async function deleteGamingDevice(
  deviceId: string,
): Promise<SlotActionResult> {
  const raw = await apiFetch<{ deviceId: string; account: unknown }>(
    `/gaming/devices/${deviceId}`,
    { method: 'DELETE' },
  );
  return { deviceId: raw.deviceId, account: normalizeAccount(raw.account) };
}

export async function listGamingProducts(): Promise<GamingProduct[]> {
  const raw = await apiFetch<unknown[]>('/gaming/products');
  return raw.map((item) => normalizeProduct(item));
}

export async function listGamingMailboxes(): Promise<GamingMailbox[]> {
  const raw = await apiFetch<unknown>('/gaming/mailboxes');
  const parsed = parseClient(listGamingMailboxesResponseSchema, raw);
  return parsed.items.map((item: GamingMailboxResponseDto) => ({
    id: item.id,
    email: item.email,
    label: item.label,
    isActive: item.isActive,
    accountsCount: item.accountsCount,
    createdAt: toIso(item.createdAt) ?? '',
    updatedAt: toIso(item.updatedAt) ?? '',
  }));
}

export async function createGamingMailbox(
  dto: CreateGamingMailboxDto,
): Promise<GamingMailbox> {
  const parsed = parseClient(createGamingMailboxSchema, dto);
  const raw = await apiFetch<unknown>('/gaming/mailboxes', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
  const item = parseClient(gamingMailboxResponseSchema, raw);
  return {
    id: item.id,
    email: item.email,
    label: item.label,
    isActive: item.isActive,
    accountsCount: item.accountsCount,
    createdAt: toIso(item.createdAt) ?? '',
    updatedAt: toIso(item.updatedAt) ?? '',
  };
}

export async function updateGamingMailbox(
  id: string,
  dto: UpdateGamingMailboxDto,
): Promise<GamingMailbox> {
  const parsed = parseClient(updateGamingMailboxSchema, dto);
  const raw = await apiFetch<unknown>(`/gaming/mailboxes/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(parsed),
  });
  const item = parseClient(gamingMailboxResponseSchema, raw);
  return {
    id: item.id,
    email: item.email,
    label: item.label,
    isActive: item.isActive,
    accountsCount: item.accountsCount,
    createdAt: toIso(item.createdAt) ?? '',
    updatedAt: toIso(item.updatedAt) ?? '',
  };
}

export async function deleteGamingMailbox(id: string): Promise<void> {
  await apiFetch<void>(`/gaming/mailboxes/${id}`, {
    method: 'DELETE',
  });
}

export async function createGamingProduct(
  dto: CreateGamingProductDto,
): Promise<GamingProduct> {
  const parsed = parseClient(createGamingProductSchema, dto);
  const raw = await apiFetch<unknown>('/gaming/products', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
  return normalizeProduct(raw);
}

export type PriceCorrection = {
  id: string;
  gamingDeviceId: string;
  gamingAccountId: string;
  saleId: string;
  pgsharpKey: string;
  deviceLabel: string;
  customerName: string | null;
  requestedByUsername: string;
  reviewedByUsername: string | null;
  currentPrice: number;
  proposedPrice: number;
  reason: string;
  reviewNote: string | null;
  status: PriceCorrectionResponseDto['status'];
  createdAt: string;
  reviewedAt: string | null;
};

function normalizePriceCorrection(
  item: PriceCorrectionResponseDto,
): PriceCorrection {
  return {
    id: item.id,
    gamingDeviceId: item.gamingDeviceId,
    gamingAccountId: item.gamingAccountId,
    saleId: item.saleId,
    pgsharpKey: item.pgsharpKey,
    deviceLabel: item.deviceLabel,
    customerName: item.customerName,
    requestedByUsername: item.requestedByUsername,
    reviewedByUsername: item.reviewedByUsername,
    currentPrice: item.currentPrice,
    proposedPrice: item.proposedPrice,
    reason: item.reason,
    reviewNote: item.reviewNote,
    status: item.status,
    createdAt: toIso(item.createdAt) ?? '',
    reviewedAt: toIso(item.reviewedAt),
  };
}

export async function createPriceCorrection(
  deviceId: string,
  dto: CreatePriceCorrectionDto,
): Promise<PriceCorrection> {
  const parsed = parseClient(createPriceCorrectionSchema, dto);
  const raw = await apiFetch<unknown>(
    `/gaming/devices/${deviceId}/price-corrections`,
    { method: 'POST', body: JSON.stringify(parsed) },
  );
  return normalizePriceCorrection(parseClient(priceCorrectionResponseSchema, raw));
}

export async function listPriceCorrections(
  query?: Partial<ListPriceCorrectionsQueryDto>,
): Promise<PriceCorrection[]> {
  const parsed = parseClient(listPriceCorrectionsQuerySchema, query ?? {});
  const search = new URLSearchParams();
  search.set('status', parsed.status);
  const raw = await apiFetch<unknown>(
    `/gaming/price-corrections?${search.toString()}`,
  );
  const page = parseClient(listPriceCorrectionsResponseSchema, raw);
  return page.items.map((item) => normalizePriceCorrection(item));
}

export async function reviewPriceCorrection(
  id: string,
  dto: ReviewPriceCorrectionDto,
): Promise<PriceCorrection> {
  const parsed = parseClient(reviewPriceCorrectionSchema, dto);
  const raw = await apiFetch<unknown>(
    `/gaming/price-corrections/${id}/review`,
    { method: 'POST', body: JSON.stringify(parsed) },
  );
  return normalizePriceCorrection(parseClient(priceCorrectionResponseSchema, raw));
}

export async function adminAdjustSlotPrice(
  deviceId: string,
  dto: AdminAdjustSlotPriceDto,
): Promise<PriceCorrection> {
  const parsed = parseClient(adminAdjustSlotPriceSchema, dto);
  const raw = await apiFetch<unknown>(`/gaming/devices/${deviceId}/price`, {
    method: 'PATCH',
    body: JSON.stringify(parsed),
  });
  return normalizePriceCorrection(parseClient(priceCorrectionResponseSchema, raw));
}
