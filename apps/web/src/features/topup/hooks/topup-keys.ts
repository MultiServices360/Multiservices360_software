export const topupKeys = {
  all: ['topup'] as const,
  suppliers: () => [...topupKeys.all, 'suppliers'] as const,
  skus: () => [...topupKeys.all, 'skus'] as const,
  offers: () => [...topupKeys.all, 'offers'] as const,
  orders: (params?: unknown) => [...topupKeys.all, 'orders', params] as const,
  orderDetail: (id: string) => [...topupKeys.all, 'order', id] as const,
  comparison: (skuId?: string) =>
    [...topupKeys.all, 'compare', skuId ?? 'all'] as const,
};
