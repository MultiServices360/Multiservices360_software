import type {
  GamingBillingCycle,
  ListGamingAccountsQueryDto,
} from '@ms360/shared';

import type { RenewalsStatus } from '../api/pgsharp-api';

export const pgsharpKeys = {
  all: ['pgsharp'] as const,
  accounts: (params?: Partial<ListGamingAccountsQueryDto>) =>
    [...pgsharpKeys.all, 'accounts', params] as const,
  account: (id: string) => [...pgsharpKeys.all, 'account', id] as const,
  renewals: (status: RenewalsStatus, billingCycle?: GamingBillingCycle) =>
    [...pgsharpKeys.all, 'renewals', status, billingCycle ?? 'all'] as const,
  metrics: () => [...pgsharpKeys.all, 'metrics'] as const,
  products: () => [...pgsharpKeys.all, 'products'] as const,
  mailboxes: () => [...pgsharpKeys.all, 'mailboxes'] as const,
  dashboard: () => [...pgsharpKeys.all, 'dashboard'] as const,
  priceCorrections: (status?: string) =>
    [...pgsharpKeys.all, 'price-corrections', status ?? 'PENDING'] as const,
};
