import type { GamingBillingCycle } from '@ms360/shared';

import type { RenewalsStatus } from '../api/pgsharp-api';

export const pgsharpKeys = {
  all: ['pgsharp'] as const,
  accounts: (billingCycle?: GamingBillingCycle, q?: string) =>
    [...pgsharpKeys.all, 'accounts', billingCycle ?? 'all', q ?? ''] as const,
  account: (id: string) => [...pgsharpKeys.all, 'account', id] as const,
  renewals: (status: RenewalsStatus, billingCycle?: GamingBillingCycle) =>
    [...pgsharpKeys.all, 'renewals', status, billingCycle ?? 'all'] as const,
  metrics: () => [...pgsharpKeys.all, 'metrics'] as const,
  products: () => [...pgsharpKeys.all, 'products'] as const,
  mailboxes: () => [...pgsharpKeys.all, 'mailboxes'] as const,
  dashboard: () => [...pgsharpKeys.all, 'dashboard'] as const,
};
