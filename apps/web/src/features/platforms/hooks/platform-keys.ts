import type { PlatformMenu } from '@ms360/shared';

export const platformKeys = {
  all: ['platforms'] as const,
  suppliers: () => [...platformKeys.all, 'suppliers'] as const,
  skus: (menu?: PlatformMenu) => [...platformKeys.all, 'skus', menu ?? 'all'] as const,
  offers: () => [...platformKeys.all, 'offers'] as const,
  orders: (params?: unknown) => [...platformKeys.all, 'orders', params] as const,
  order: (id: string) => [...platformKeys.all, 'order', id] as const,
};
