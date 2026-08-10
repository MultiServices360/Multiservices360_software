import type { GamingAccount } from '../entities/gaming-account.entity';

export type RenewalsBoardStatus = 'expiring' | 'expired' | 'active';

export type LookupResult = {
  account: GamingAccount;
  matchedBy: 'key' | 'claimId';
  claimId: string | null;
  deviceId: string | null;
};

export type GamingMetrics = {
  availableSlots: number;
  occupiedSlots: number;
  activeAccounts: number;
  accountsExpiringSoon: number;
};

export abstract class GamingReadRepository {
  abstract listRenewalsBoard(
    status: RenewalsBoardStatus,
    expiringWithinDays: number,
    billingCycle?: 'MONTHLY' | 'QUARTERLY',
  ): Promise<GamingAccount[]>;

  abstract lookup(q: string): Promise<LookupResult | null>;

  abstract getMetrics(expiringWithinDays?: number): Promise<GamingMetrics>;
}
