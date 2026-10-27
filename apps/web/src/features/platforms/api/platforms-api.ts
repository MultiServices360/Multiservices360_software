import {
  createPlatformOfferSchema,
  createPlatformOrderSchema,
  createPlatformSkuSchema,
  createPlatformSupplierSchema,
  listPlatformOrdersResponseSchema,
  platformOfferResponseSchema,
  platformOrderResponseSchema,
  platformRefundSchema,
  platformSkuResponseSchema,
  platformSupplierResponseSchema,
  updatePlatformOfferSchema,
  updatePlatformOrderSchema,
  updatePlatformSkuSchema,
  updatePlatformSupplierSchema,
  type CreatePlatformOfferDto,
  type CreatePlatformOrderDto,
  type CreatePlatformSkuDto,
  type CreatePlatformSupplierDto,
  type ListPlatformOrdersQueryDto,
  type ListPlatformSkusQueryDto,
  type PlatformMenu,
  type PlatformOfferResponseDto,
  type PlatformOrderResponseDto,
  type PlatformRefundDto,
  type PlatformSkuResponseDto,
  type PlatformSupplierResponseDto,
  type UpdatePlatformOfferDto,
  type UpdatePlatformOrderDto,
  type UpdatePlatformSkuDto,
  type UpdatePlatformSupplierDto,
} from '@ms360/shared';

import { apiFetch } from '../../../shared/api/client';
import { parseClient } from '../../../shared/lib/zod-client';

function toIso(value: string | Date): string {
  return typeof value === 'string' ? value : value.toISOString();
}

export type PlatformSupplier = Omit<
  PlatformSupplierResponseDto,
  'createdAt' | 'updatedAt'
> & { createdAt: string; updatedAt: string };

export type PlatformSku = Omit<
  PlatformSkuResponseDto,
  'createdAt' | 'updatedAt'
> & { createdAt: string; updatedAt: string };

export type PlatformOffer = Omit<
  PlatformOfferResponseDto,
  'createdAt' | 'updatedAt'
> & { createdAt: string; updatedAt: string };

export type PlatformOrder = Omit<PlatformOrderResponseDto, 'createdAt'> & {
  createdAt: string;
};

export type PlatformOrdersPage = {
  items: PlatformOrder[];
  total: number;
  page: number;
  pageSize: number;
};

function normalizeSupplier(raw: unknown): PlatformSupplier {
  const parsed = parseClient(platformSupplierResponseSchema, raw);
  return {
    ...parsed,
    createdAt: toIso(parsed.createdAt),
    updatedAt: toIso(parsed.updatedAt),
  };
}

function normalizeSku(raw: unknown): PlatformSku {
  const parsed = parseClient(platformSkuResponseSchema, raw);
  return {
    ...parsed,
    createdAt: toIso(parsed.createdAt),
    updatedAt: toIso(parsed.updatedAt),
  };
}

function normalizeOffer(raw: unknown): PlatformOffer {
  const parsed = parseClient(platformOfferResponseSchema, raw);
  return {
    ...parsed,
    createdAt: toIso(parsed.createdAt),
    updatedAt: toIso(parsed.updatedAt),
  };
}

function normalizeOrder(raw: unknown): PlatformOrder {
  const parsed = parseClient(platformOrderResponseSchema, raw);
  return { ...parsed, createdAt: toIso(parsed.createdAt) };
}

export async function listPlatformSuppliers(): Promise<PlatformSupplier[]> {
  const raw = await apiFetch<unknown>('/platforms/suppliers');
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => normalizeSupplier(item));
}

export async function createPlatformSupplier(
  dto: CreatePlatformSupplierDto,
): Promise<PlatformSupplier> {
  const parsed = parseClient(createPlatformSupplierSchema, dto);
  const raw = await apiFetch<unknown>('/platforms/suppliers', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
  return normalizeSupplier(raw);
}

export async function updatePlatformSupplier(
  id: string,
  dto: UpdatePlatformSupplierDto,
): Promise<PlatformSupplier> {
  const parsed = parseClient(updatePlatformSupplierSchema, dto);
  const raw = await apiFetch<unknown>(`/platforms/suppliers/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(parsed),
  });
  return normalizeSupplier(raw);
}

export async function listPlatformSkus(
  query: ListPlatformSkusQueryDto = {},
): Promise<PlatformSku[]> {
  const params = new URLSearchParams();
  if (query.menu) params.set('menu', query.menu);
  const qs = params.toString() ? `?${params.toString()}` : '';
  const raw = await apiFetch<unknown>(`/platforms/skus${qs}`);
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => normalizeSku(item));
}

export async function createPlatformSku(
  dto: CreatePlatformSkuDto,
): Promise<PlatformSku> {
  const parsed = parseClient(createPlatformSkuSchema, dto);
  const raw = await apiFetch<unknown>('/platforms/skus', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
  return normalizeSku(raw);
}

export async function updatePlatformSku(
  id: string,
  dto: UpdatePlatformSkuDto,
): Promise<PlatformSku> {
  const parsed = parseClient(updatePlatformSkuSchema, dto);
  const raw = await apiFetch<unknown>(`/platforms/skus/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(parsed),
  });
  return normalizeSku(raw);
}

export async function listPlatformOffers(): Promise<PlatformOffer[]> {
  const raw = await apiFetch<unknown>('/platforms/offers');
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => normalizeOffer(item));
}

export async function createPlatformOffer(
  dto: CreatePlatformOfferDto,
): Promise<PlatformOffer> {
  const parsed = parseClient(createPlatformOfferSchema, dto);
  const raw = await apiFetch<unknown>('/platforms/offers', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
  return normalizeOffer(raw);
}

export async function updatePlatformOffer(
  id: string,
  dto: UpdatePlatformOfferDto,
): Promise<PlatformOffer> {
  const parsed = parseClient(updatePlatformOfferSchema, dto);
  const raw = await apiFetch<unknown>(`/platforms/offers/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(parsed),
  });
  return normalizeOffer(raw);
}

export async function listPlatformOrders(
  query: Partial<ListPlatformOrdersQueryDto> & { menu: PlatformMenu },
): Promise<PlatformOrdersPage> {
  const params = new URLSearchParams();
  params.set('menu', query.menu);
  if (query.page) params.set('page', String(query.page));
  if (query.pageSize) params.set('pageSize', String(query.pageSize));
  if (query.q && query.q.trim().length > 0) params.set('q', query.q.trim());
  if (query.status) params.set('status', query.status);
  const raw = await apiFetch<unknown>(`/platforms/orders?${params.toString()}`);
  const parsed = parseClient(listPlatformOrdersResponseSchema, raw);
  return {
    items: parsed.items.map((item) => normalizeOrder(item)),
    total: parsed.total,
    page: parsed.page,
    pageSize: parsed.pageSize,
  };
}

export async function getPlatformOrder(id: string): Promise<PlatformOrder> {
  const raw = await apiFetch<unknown>(`/platforms/orders/${id}`);
  return normalizeOrder(raw);
}

export async function createPlatformOrder(
  dto: CreatePlatformOrderDto,
): Promise<PlatformOrder> {
  const parsed = parseClient(createPlatformOrderSchema, dto);
  const raw = await apiFetch<unknown>('/platforms/orders', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
  return normalizeOrder(raw);
}

export async function failPlatformOrder(id: string): Promise<PlatformOrder> {
  const raw = await apiFetch<unknown>(`/platforms/orders/${id}/fail`, {
    method: 'POST',
  });
  return normalizeOrder(raw);
}

export async function refundPlatformOrder(
  id: string,
  dto: PlatformRefundDto,
): Promise<PlatformOrder> {
  const parsed = parseClient(platformRefundSchema, dto);
  const raw = await apiFetch<unknown>(`/platforms/orders/${id}/refund`, {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
  return normalizeOrder(raw);
}

export async function updatePlatformOrder(
  id: string,
  dto: UpdatePlatformOrderDto,
): Promise<PlatformOrder> {
  const parsed = parseClient(updatePlatformOrderSchema, dto);
  const raw = await apiFetch<unknown>(
    `/platforms/orders/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(parsed),
    },
  );
  return normalizeOrder(raw);
}

export async function deletePlatformOrder(
  id: string,
): Promise<{ success: boolean; id: string }> {
  return apiFetch<{ success: boolean; id: string }>(
    `/platforms/orders/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
    },
  );
}

