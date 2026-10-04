import type { GamingAccount } from '../../domain/entities/gaming-account.entity';
import type { PriceCorrectionRequest } from '../../domain/entities/price-correction.entity';
import type {
  AssignSlotResult,
  RenewKeyResult,
  SlotActionResult,
} from '../../domain/repositories/gaming-account.repository';
import type { LookupResult } from '../../domain/repositories/gaming-read.repository';

function marginOf(account: GamingAccount) {
  const revenue = account.devices
    .filter(
      (d) =>
        (d.status === 'OCCUPIED' || d.notes?.includes('Migrado')) &&
        d.pricePaid != null,
    )
    .reduce((sum, d) => sum + (d.pricePaid ?? 0), 0);
  const costPrice = account.costPrice;
  const profit = revenue - costPrice;
  return {
    costPrice,
    revenue,
    profit,
    underfunded: revenue < costPrice,
  };
}

export class GamingResponseMapper {
  static toAccountResponse(account: GamingAccount) {
    const availableSlots = account.availableSlots();
    return {
      id: account.id,
      accountId: account.accountId,
      pgsharpKey: account.pgsharpKey,
      platform: account.platform,
      groupLabel: account.groupLabel,
      email: account.email,
      maxDevices: account.maxDevices,
      billingCycle: account.billingCycle,
      accountStartDate: account.accountStartDate,
      accountEndDate: account.accountEndDate,
      costPrice: account.costPrice,
      costUsd: account.costUsd,
      exchangeRateBs: account.exchangeRateBs,
      notes: account.notes,
      isActive: account.isActive,
      availableSlots,
      hasEmptySlots: availableSlots > 0,
      margin: marginOf(account),
      createdAt: account.createdAt,
      updatedAt: account.updatedAt,
      devices: account.devices.map((device) => ({
        id: device.id,
        deviceLabel: device.deviceLabel,
        status: device.status,
        customerId: device.customerId,
        customerWhatsapp: device.customerWhatsapp,
        customerName: device.customerName,
        customerUsername: device.customerUsername,
        customerAdvanceBalance: device.customerAdvanceBalance,
        clientStartDate: device.clientStartDate,
        pricePaid: device.pricePaid,
        prepaidRenewalAmount: device.prepaidRenewalAmount,
        prepaidRenewalAt: device.prepaidRenewalAt,
        notes: device.notes,
        claimId: device.claimId,
        pendingPriceCorrection: device.pendingPriceCorrection,
        createdAt: device.createdAt,
        updatedAt: device.updatedAt,
      })),
    };
  }

  static toAssignResponse(result: AssignSlotResult) {
    return {
      saleId: result.saleId,
      claimId: result.claimId,
      customerId: result.customerId,
      deviceId: result.deviceId,
      account: this.toAccountResponse(result.account),
    };
  }

  static toSlotActionResponse(result: SlotActionResult) {
    return {
      deviceId: result.deviceId,
      account: this.toAccountResponse(result.account),
    };
  }

  static toRenewResponse(result: RenewKeyResult) {
    return {
      account: this.toAccountResponse(result.account),
      claimIds: result.claimIds,
    };
  }

  static toMigrateResponse(result: {
    oldAccount: GamingAccount;
    newAccount?: GamingAccount;
    targetAccount?: GamingAccount;
    claimIds: string[];
  }) {
    const destination = result.newAccount ?? result.targetAccount!;
    return {
      oldAccount: this.toAccountResponse(result.oldAccount),
      newAccount: this.toAccountResponse(destination),
      claimIds: result.claimIds,
    };
  }

  static toLookupResponse(result: LookupResult) {
    return {
      matchedBy: result.matchedBy,
      claimId: result.claimId,
      deviceId: result.deviceId,
      account: this.toAccountResponse(result.account),
    };
  }

  static toPriceCorrectionResponse(row: PriceCorrectionRequest) {
    return {
      id: row.id,
      gamingDeviceId: row.gamingDeviceId,
      gamingAccountId: row.gamingAccountId,
      saleId: row.saleId,
      pgsharpKey: row.pgsharpKey,
      deviceLabel: row.deviceLabel,
      customerName: row.customerName,
      requestedByUsername: row.requestedByUsername,
      reviewedByUsername: row.reviewedByUsername,
      currentPrice: row.currentPrice,
      proposedPrice: row.proposedPrice,
      reason: row.reason,
      reviewNote: row.reviewNote,
      status: row.status,
      createdAt: row.createdAt,
      reviewedAt: row.reviewedAt,
    };
  }
}
