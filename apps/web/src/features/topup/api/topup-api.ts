import {
  createTopUpOfferSchema,
  createTopUpOrderSchema,
  createTopUpSkuSchema,
  createTopUpSupplierSchema,
  listTopUpOrdersResponseSchema,
  topUpComparisonResponseSchema,
  topUpOfferResponseSchema,
  topUpOrderResponseSchema,
  topUpSkuResponseSchema,
  topUpSupplierResponseSchema,
  updateTopUpOfferSchema,
  updateTopUpOrderSchema,
  updateTopUpSkuSchema,
  updateTopUpSupplierSchema,
  type CreateTopUpOfferDto,
  type CreateTopUpOrderDto,
  type CreateTopUpSkuDto,
  type CreateTopUpSupplierDto,
  type ListTopUpOrdersQueryDto,
  type TopUpComparisonResponseDto,
  type TopUpOfferResponseDto,
  type TopUpOrderResponseDto,
  type TopUpSkuResponseDto,
  type TopUpSupplierResponseDto,
  type UpdateTopUpOfferDto,
  type UpdateTopUpOrderDto,
  type UpdateTopUpSkuDto,
  type UpdateTopUpSupplierDto,
} from '@ms360/shared';

import { apiFetch } from '../../../shared/api/client';
import { parseClient } from '../../../shared/lib/zod-client';

function toIso(value: string | Date): string {
  return typeof value === 'string' ? value : value.toISOString();
}

export type TopUpSupplier = Omit<
  TopUpSupplierResponseDto,
  'createdAt' | 'updatedAt'
> & {
  createdAt: string;
  updatedAt: string;
};

export type TopUpSku = Omit<TopUpSkuResponseDto, 'createdAt' | 'updatedAt'> & {
  createdAt: string;
  updatedAt: string;
};

export type TopUpOffer = Omit<TopUpOfferResponseDto, 'createdAt' | 'updatedAt'> & {
  createdAt: string;
  updatedAt: string;
};

export type TopUpOrder = Omit<TopUpOrderResponseDto, 'createdAt'> & {
  createdAt: string;
};

export type TopUpOrdersPage = {
  items: TopUpOrder[];
  total: number;
  page: number;
  pageSize: number;
};

function normalizeSupplier(raw: unknown): TopUpSupplier {
  const parsed = parseClient(topUpSupplierResponseSchema, raw);
  return {
    ...parsed,
    createdAt: toIso(parsed.createdAt),
    updatedAt: toIso(parsed.updatedAt),
  };
}

function normalizeSku(raw: unknown): TopUpSku {
  const parsed = parseClient(topUpSkuResponseSchema, raw);
  return {
    ...parsed,
    createdAt: toIso(parsed.createdAt),
    updatedAt: toIso(parsed.updatedAt),
  };
}

function normalizeOffer(raw: unknown): TopUpOffer {
  const parsed = parseClient(topUpOfferResponseSchema, raw);
  return {
    ...parsed,
    createdAt: toIso(parsed.createdAt),
    updatedAt: toIso(parsed.updatedAt),
  };
}

function normalizeOrder(raw: unknown): TopUpOrder {
  const parsed = parseClient(topUpOrderResponseSchema, raw);
  return {
    ...parsed,
    createdAt: toIso(parsed.createdAt),
  };
}

export async function listTopUpSuppliers(): Promise<TopUpSupplier[]> {
  const raw = await apiFetch<unknown>('/topups/suppliers');
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => normalizeSupplier(item));
}

export async function createTopUpSupplier(
  dto: CreateTopUpSupplierDto,
): Promise<TopUpSupplier> {
  const parsed = parseClient(createTopUpSupplierSchema, dto);
  const raw = await apiFetch<unknown>('/topups/suppliers', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
  return normalizeSupplier(raw);
}

export async function updateTopUpSupplier(
  id: string,
  dto: UpdateTopUpSupplierDto,
): Promise<TopUpSupplier> {
  const parsed = parseClient(updateTopUpSupplierSchema, dto);
  const raw = await apiFetch<unknown>(`/topups/suppliers/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(parsed),
  });
  return normalizeSupplier(raw);
}

export async function listTopUpSkus(): Promise<TopUpSku[]> {
  const raw = await apiFetch<unknown>('/topups/skus');
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => normalizeSku(item));
}

export async function createTopUpSku(
  dto: CreateTopUpSkuDto,
): Promise<TopUpSku> {
  const parsed = parseClient(createTopUpSkuSchema, dto);
  const raw = await apiFetch<unknown>('/topups/skus', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
  return normalizeSku(raw);
}

export async function updateTopUpSku(
  id: string,
  dto: UpdateTopUpSkuDto,
): Promise<TopUpSku> {
  const parsed = parseClient(updateTopUpSkuSchema, dto);
  const raw = await apiFetch<unknown>(`/topups/skus/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(parsed),
  });
  return normalizeSku(raw);
}

export async function listTopUpOffers(): Promise<TopUpOffer[]> {
  const raw = await apiFetch<unknown>('/topups/offers');
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => normalizeOffer(item));
}

export async function createTopUpOffer(
  dto: CreateTopUpOfferDto,
): Promise<TopUpOffer> {
  const parsed = parseClient(createTopUpOfferSchema, dto);
  const raw = await apiFetch<unknown>('/topups/offers', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
  return normalizeOffer(raw);
}

export async function updateTopUpOffer(
  id: string,
  dto: UpdateTopUpOfferDto,
): Promise<TopUpOffer> {
  const parsed = parseClient(updateTopUpOfferSchema, dto);
  const raw = await apiFetch<unknown>(`/topups/offers/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(parsed),
  });
  return normalizeOffer(raw);
}

export async function listTopUpOrders(
  query: Partial<ListTopUpOrdersQueryDto> = {},
): Promise<TopUpOrdersPage> {
  const params = new URLSearchParams();
  if (query.page) params.set('page', String(query.page));
  if (query.pageSize) params.set('pageSize', String(query.pageSize));
  if (query.q && query.q.trim().length > 0) params.set('q', query.q.trim());
  if (query.status) params.set('status', query.status);
  if (query.payment) params.set('payment', query.payment);
  const qs = params.toString() ? `?${params.toString()}` : '';
  const raw = await apiFetch<unknown>(`/topups/orders${qs}`);
  const parsed = parseClient(listTopUpOrdersResponseSchema, raw);
  return {
    items: parsed.items.map((item) => normalizeOrder(item)),
    total: parsed.total,
    page: parsed.page,
    pageSize: parsed.pageSize,
  };
}

export async function collectTopUpOrder(id: string): Promise<TopUpOrder> {
  const raw = await apiFetch<unknown>(
    `/topups/orders/${encodeURIComponent(id)}/collect`,
    { method: 'POST' },
  );
  return normalizeOrder(raw);
}

export async function deliverTopUpOrder(id: string): Promise<TopUpOrder> {
  const raw = await apiFetch<unknown>(
    `/topups/orders/${encodeURIComponent(id)}/deliver`,
    { method: 'POST' },
  );
  return normalizeOrder(raw);
}

export async function failTopUpOrder(id: string): Promise<TopUpOrder> {
  const raw = await apiFetch<unknown>(
    `/topups/orders/${encodeURIComponent(id)}/fail`,
    { method: 'POST' },
  );
  return normalizeOrder(raw);
}

export async function fetchTopUpOrderById(id: string): Promise<TopUpOrder> {
  const raw = await apiFetch<unknown>(
    `/topups/orders/${encodeURIComponent(id)}`,
  );
  return normalizeOrder(raw);
}

export async function updateTopUpOrder(
  id: string,
  dto: UpdateTopUpOrderDto,
): Promise<TopUpOrder> {
  const parsed = parseClient(updateTopUpOrderSchema, dto);
  const raw = await apiFetch<unknown>(
    `/topups/orders/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(parsed),
    },
  );
  return normalizeOrder(raw);
}

export async function deleteTopUpOrder(
  id: string,
): Promise<{ success: boolean; id: string }> {
  return apiFetch<{ success: boolean; id: string }>(
    `/topups/orders/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
    },
  );
}

export async function createTopUpOrder(
  dto: CreateTopUpOrderDto,
): Promise<TopUpOrder> {
  const parsed = parseClient(createTopUpOrderSchema, dto);
  const raw = await apiFetch<unknown>('/topups/orders', {
    method: 'POST',
    body: JSON.stringify(parsed),
  });
  return normalizeOrder(raw);
}

export async function fetchTopUpComparison(
  skuId?: string,
): Promise<TopUpComparisonResponseDto> {
  const qs = skuId ? `?skuId=${encodeURIComponent(skuId)}` : '';
  const raw = await apiFetch<unknown>(`/topups/compare${qs}`);
  return parseClient(topUpComparisonResponseSchema, raw);
}

export async function seedTopUpCatalog(): Promise<{
  suppliersCreated: number;
  skusCreated: number;
}> {
  return apiFetch<{ suppliersCreated: number; skusCreated: number }>(
    '/topups/catalog/seed',
    { method: 'POST' },
  );
}
