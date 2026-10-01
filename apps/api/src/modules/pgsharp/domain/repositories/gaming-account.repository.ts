import type {
  CreateGamingAccountDto,
  GamingAccountsSortOption,
  GamingAccountStatusFilter,
  MigratePayersToNewKeyDto,
  RenewGamingKeyDto,
} from '@ms360/shared';

import type { GamingAccount } from '../entities/gaming-account.entity';
import type { PriceCorrectionRequest } from '../entities/price-correction.entity';
import type { ResolvedGmailCredentials } from '../policies/resolve-gmail-credentials';

export type AssignSlotInput = {
  deviceId: string;
  customerWhatsapp: string;
  customerName: string;
  customerId?: string;
  customerUsername?: string;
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

export type UpdateSlotInput = {
  deviceId: string;
  customerWhatsapp?: string;
  customerName?: string;
  notes?: string;
};

export type SlotActionResult = {
  account: GamingAccount;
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

export type UpdateGamingAccountInput = {
  mailboxId?: string;
  email?: string;
  encryptedPassword?: string;
  groupLabel?: string | null;
  billingCycle?: 'MONTHLY' | 'QUARTERLY';
  accountStartDate?: Date;
  accountEndDate?: Date;
  costPrice?: number;
  costUsd?: number | null;
  exchangeRateBs?: number | null;
  notes?: string | null;
  isActive?: boolean;
};

export type MigrateExistingKeyResult = {
  oldAccount: GamingAccount;
  targetAccount: GamingAccount;
  claimIds: string[];
};

export type GamingAccountsPage = {
  items: GamingAccount[];
  total: number;
  page: number;
  pageSize: number;
};

export type ListGamingAccountsFilter = {
  billingCycle?: 'MONTHLY' | 'QUARTERLY';
  q?: string;
  status?: GamingAccountStatusFilter;
  sortBy?: GamingAccountsSortOption;
  page?: number;
  pageSize?: number;
};

export abstract class GamingAccountRepository {
  abstract createWithDevices(
    dto: CreateGamingAccountDto,
    credentials: ResolvedGmailCredentials,
    id: string,
  ): Promise<GamingAccount>;

  abstract findAll(
    filter?: ListGamingAccountsFilter,
  ): Promise<GamingAccountsPage>;

  abstract findById(id: string): Promise<GamingAccount | null>;

  abstract findByAccountId(accountId: string): Promise<GamingAccount | null>;

  abstract findByPgsharpKey(pgsharpKey: string): Promise<GamingAccount | null>;

  abstract update(
    id: string,
    data: UpdateGamingAccountInput,
  ): Promise<GamingAccount>;

  abstract delete(id: string): Promise<void>;

  abstract assignSlot(input: AssignSlotInput): Promise<AssignSlotResult>;

  abstract updateSlot(input: UpdateSlotInput): Promise<SlotActionResult>;

  abstract setPrepaidRenewal(
    deviceId: string,
    amount: number,
  ): Promise<SlotActionResult>;

  abstract unsetPrepaidRenewal(deviceId: string): Promise<SlotActionResult>;

  abstract releaseSlot(deviceId: string): Promise<SlotActionResult>;

  abstract deleteEmptyDevice(deviceId: string): Promise<SlotActionResult>;

  abstract renewKey(
    accountId: string,
    dto: RenewGamingKeyDto,
    newEndDate: Date,
  ): Promise<RenewKeyResult>;

  abstract migratePayersToNewKey(
    oldAccountId: string,
    dto: MigratePayersToNewKeyDto,
    credentials: ResolvedGmailCredentials,
    newAccountId: string,
  ): Promise<MigratePayersResult>;

  abstract migratePayersToExistingKey(
    sourceAccountId: string,
    targetAccountId: string,
    payerDeviceIds: string[],
    productId?: string,
  ): Promise<MigrateExistingKeyResult>;

  abstract createPriceCorrection(input: {
    deviceId: string;
    proposedPrice: number;
    reason: string;
    requestedByUserId: string;
  }): Promise<PriceCorrectionRequest>;

  abstract listPriceCorrections(
    status: PriceCorrectionRequest['status'],
  ): Promise<PriceCorrectionRequest[]>;

  abstract reviewPriceCorrection(input: {
    requestId: string;
    action: 'apply' | 'reject';
    reviewedByUserId: string;
    note?: string;
  }): Promise<PriceCorrectionRequest>;

  abstract adminAdjustSlotPrice(input: {
    deviceId: string;
    pricePaid: number;
    reason: string;
    reviewedByUserId: string;
  }): Promise<PriceCorrectionRequest>;
}
