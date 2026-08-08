import type {
  CreateGamingAccountDto,
  MigratePayersToNewKeyDto,
  RenewGamingKeyDto,
} from '@ms360/shared';

import type { GamingAccount } from '../entities/gaming-account.entity';

export type AssignSlotInput = {
  deviceId: string;
  customerWhatsapp: string;
  customerName: string;
  pricePaid: number;
  productId: string;
  notes?: string;
  clientStartDate?: Date;
};

export type AssignSlotResult = {
  account: GamingAccount;
  saleId: string;
  claimId: string;
  customerId: string;
  deviceId: string;
};

export type RenewKeyResult = {
  account: GamingAccount;
  claimIds: string[];
};

export type MigratePayersResult = {
  oldAccount: GamingAccount;
  newAccount: GamingAccount;
  claimIds: string[];
};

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

export type CreateProductInput = {
  name: string;
  platform: string;
  costPrice: number;
  salePrice: number;
};

export type ProductSummary = {
  id: string;
  name: string;
  category: string;
  platform: string;
  costPrice: number;
  salePrice: number;
  isActive: boolean;
};

export abstract class GamingAccountRepository {
  abstract createWithDevices(
    dto: CreateGamingAccountDto,
    encryptedPassword: string,
    id: string,
  ): Promise<GamingAccount>;

  abstract findAll(filter?: {
    billingCycle?: 'MONTHLY' | 'QUARTERLY';
  }): Promise<GamingAccount[]>;

  abstract findById(id: string): Promise<GamingAccount | null>;

  abstract findByAccountId(accountId: string): Promise<GamingAccount | null>;

  abstract findByPgsharpKey(pgsharpKey: string): Promise<GamingAccount | null>;

  abstract assignSlot(input: AssignSlotInput): Promise<AssignSlotResult>;

  abstract renewKey(
    accountId: string,
    dto: RenewGamingKeyDto,
    newEndDate: Date,
  ): Promise<RenewKeyResult>;

  abstract migratePayersToNewKey(
    oldAccountId: string,
    dto: MigratePayersToNewKeyDto,
    encryptedPassword: string,
    newAccountId: string,
  ): Promise<MigratePayersResult>;

  abstract listRenewalsBoard(
    status: RenewalsBoardStatus,
    expiringWithinDays: number,
    billingCycle?: 'MONTHLY' | 'QUARTERLY',
  ): Promise<GamingAccount[]>;

  abstract lookup(q: string): Promise<LookupResult | null>;

  abstract getMetrics(expiringWithinDays?: number): Promise<GamingMetrics>;

  abstract listGamingProducts(): Promise<ProductSummary[]>;

  abstract createGamingProduct(
    input: CreateProductInput,
  ): Promise<ProductSummary>;
}
