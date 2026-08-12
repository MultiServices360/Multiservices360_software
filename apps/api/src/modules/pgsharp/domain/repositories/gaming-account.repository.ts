import type {
  CreateGamingAccountDto,
  MigratePayersToNewKeyDto,
  RenewGamingKeyDto,
} from '@ms360/shared';

import type { GamingAccount } from '../entities/gaming-account.entity';
import type { ResolvedGmailCredentials } from '../policies/resolve-gmail-credentials';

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

export abstract class GamingAccountRepository {
  abstract createWithDevices(
    dto: CreateGamingAccountDto,
    credentials: ResolvedGmailCredentials,
    id: string,
  ): Promise<GamingAccount>;

  abstract findAll(filter?: {
    billingCycle?: 'MONTHLY' | 'QUARTERLY';
  }): Promise<GamingAccount[]>;

  abstract findById(id: string): Promise<GamingAccount | null>;

  abstract findByAccountId(accountId: string): Promise<GamingAccount | null>;

  abstract findByPgsharpKey(pgsharpKey: string): Promise<GamingAccount | null>;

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
}
