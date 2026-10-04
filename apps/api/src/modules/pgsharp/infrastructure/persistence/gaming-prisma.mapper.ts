import type { Prisma } from '@ms360/database';
import { randomUUID } from 'node:crypto';

import { GamingAccount } from '../../domain/entities/gaming-account.entity';

export const accountWithDevicesInclude = {
  devices: {
    include: {
      customer: true,
      sales: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        select: { claimId: true },
      },
      priceCorrections: {
        where: { status: 'PENDING' },
        select: { id: true },
        take: 1,
      },
    },
  },
} satisfies Prisma.GamingAccountInclude;

type AccountWithDevices = Prisma.GamingAccountGetPayload<{
  include: typeof accountWithDevicesInclude;
}>;

export function toGamingAccountDomain(row: AccountWithDevices): GamingAccount {
  return GamingAccount.reconstitute({
    id: row.id,
    accountId: row.accountId,
    pgsharpKey: row.pgsharpKey,
    platform: row.platform,
    groupLabel: row.groupLabel,
    email: row.email,
    password: row.password,
    maxDevices: row.maxDevices,
    billingCycle: row.billingCycle,
    accountStartDate: row.accountStartDate,
    accountEndDate: row.accountEndDate,
    costPrice: Number(row.costPrice),
    costUsd: row.costUsd == null ? null : Number(row.costUsd),
    exchangeRateBs:
      row.exchangeRateBs == null ? null : Number(row.exchangeRateBs),
    notes: row.notes,
    isActive: row.isActive,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    devices: row.devices.map((device) => ({
      id: device.id,
      gamingAccountId: device.gamingAccountId,
      customerId: device.customerId,
      customerWhatsapp: device.customerWhatsapp,
      customerName: device.customer?.name ?? null,
      customerUsername: device.customer?.username ?? null,
      customerAdvanceBalance: device.customer
        ? Number(device.customer.advanceBalance)
        : 0,
      deviceLabel: device.deviceLabel,
      status: device.status,
      clientStartDate: device.clientStartDate,
      pricePaid: device.pricePaid ? Number(device.pricePaid) : null,
      prepaidRenewalAmount: device.prepaidRenewalAmount
        ? Number(device.prepaidRenewalAmount)
        : null,
      prepaidRenewalAt: device.prepaidRenewalAt ?? null,
      notes: device.notes,
      claimId: device.sales[0]?.claimId ?? null,
      pendingPriceCorrection: device.priceCorrections.length > 0,
      createdAt: device.createdAt,
      updatedAt: device.updatedAt,
    })),
  });
}

export function saleMoney(unitCostPrice: number, unitSalePrice: number) {
  const quantity = 1;
  const totalCost = unitCostPrice * quantity;
  const totalRevenue = unitSalePrice * quantity;
  return {
    quantity,
    unitCostPrice,
    unitSalePrice,
    totalCost,
    totalRevenue,
    profit: totalRevenue - totalCost,
  };
}

export async function upsertCustomer(
  tx: Prisma.TransactionClient,
  whatsapp: string,
  name: string,
) {
  let customer = await tx.customer.findFirst({ where: { whatsapp } });
  if (!customer) {
    customer = await tx.customer.create({
      data: { id: randomUUID(), name, whatsapp },
    });
  }
  return customer;
}

export function toProductSummary(row: {
  id: string;
  name: string;
  category: string;
  platform: string;
  costPrice: Prisma.Decimal | number;
  salePrice: Prisma.Decimal | number;
  isActive: boolean;
}) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    platform: row.platform,
    costPrice: Number(row.costPrice),
    salePrice: Number(row.salePrice),
    isActive: row.isActive,
  };
}
