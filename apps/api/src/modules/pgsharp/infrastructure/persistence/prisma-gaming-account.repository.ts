import { Injectable } from '@nestjs/common';
import {
  EXPIRING_SOON_DAYS,
  GAMING_ACCOUNTS_MAX_PAGE_SIZE,
  gamingLicenseSearchTerms,
  normalizeWhatsapp,
  type CreateGamingAccountDto,
  type MigratePayersToNewKeyDto,
  type RenewGamingKeyDto,
} from '@ms360/shared';
import { Prisma } from '@ms360/database';
import { randomUUID } from 'node:crypto';

import { PostgresqlService } from '../../../../core/database';
import { GamingAccount } from '../../domain/entities/gaming-account.entity';
import type { PriceCorrectionRequest } from '../../domain/entities/price-correction.entity';
import {
  AssignCustomerNotFoundError,
  AssignCustomerUsernameTakenError,
  GamingAccountAlreadyExistsError,
  GamingAccountNotFoundError,
  GamingDeviceHasHistoryError,
  GamingDeviceNotFoundError,
  GamingSlotNotAvailableError,
  GamingSlotNotOccupiedError,
  GamingSlotOccupiedError,
  PriceCorrectionAlreadyPendingError,
  PriceCorrectionNotFoundError,
  PriceCorrectionNotPendingError,
  PriceCorrectionSaleNotFoundError,
  PriceCorrectionUnchangedError,
  ProductNotFoundError,
} from '../../domain/errors/pgsharp.errors';
import {
  GamingAccountRepository,
  type AssignSlotInput,
  type AssignSlotResult,
  type GamingAccountsPage,
  type ListGamingAccountsFilter,
  type MigrateExistingKeyResult,
  type MigratePayersResult,
  type RenewKeyResult,
  type SlotActionResult,
  type UpdateGamingAccountInput,
  type UpdateSlotInput,
} from '../../domain/repositories/gaming-account.repository';
import {
  accountWithDevicesInclude,
  saleMoney,
  toGamingAccountDomain,
  upsertCustomer,
} from './gaming-prisma.mapper';

@Injectable()
export class PrismaGamingAccountRepository extends GamingAccountRepository {
  constructor(private readonly db: PostgresqlService) {
    super();
  }

  async createWithDevices(
    dto: CreateGamingAccountDto,
    credentials: {
      mailboxId: string;
      email: string;
      encryptedPassword: string;
    },
    id: string,
  ): Promise<GamingAccount> {
    const key = dto.pgsharpKey;
    const accountId = key;

    const existing = await this.db.gamingAccount.findFirst({
      where: { OR: [{ pgsharpKey: key }, { accountId }] },
    });
    if (existing) {
      throw new GamingAccountAlreadyExistsError();
    }

    const maxDevices = dto.maxDevices ?? 3;
    const row = await this.db.gamingAccount.create({
      data: {
        id,
        accountId,
        pgsharpKey: key,
        platform: dto.platform ?? 'pgsharp',
        groupLabel: dto.groupLabel ?? null,
        email: credentials.email,
        password: credentials.encryptedPassword,
        mailboxId: credentials.mailboxId,
        maxDevices,
        billingCycle: dto.billingCycle ?? 'MONTHLY',
        accountStartDate: dto.accountStartDate,
        accountEndDate: dto.accountEndDate,
        costPrice: dto.costPrice,
        costUsd: dto.costUsd ?? null,
        exchangeRateBs: dto.exchangeRateBs ?? null,
        notes: dto.notes ?? null,
        devices: {
          create: Array.from({ length: maxDevices }, (_, index) => ({
            id: randomUUID(),
            deviceLabel: `Slot ${index + 1}`,
            status: 'AVAILABLE',
          })),
        },
      },
      include: accountWithDevicesInclude,
    });

    return toGamingAccountDomain(row);
  }

  async findAll(
    filter?: ListGamingAccountsFilter,
  ): Promise<GamingAccountsPage> {
    const where: Prisma.GamingAccountWhereInput = {};
    if (filter?.billingCycle) {
      where.billingCycle = filter.billingCycle;
    }
    if (filter?.q && filter.q.trim().length > 0) {
      const term = filter.q.trim();
      const keyTerms = gamingLicenseSearchTerms(term);
      const digits = term.replace(/\D/g, '');
      const normalizedPhone = normalizeWhatsapp(term);

      const deviceOr: Prisma.GamingDeviceWhereInput[] = [
        { customerWhatsapp: { contains: term, mode: 'insensitive' } },
        { customer: { name: { contains: term, mode: 'insensitive' } } },
        { customer: { whatsapp: { contains: term, mode: 'insensitive' } } },
        { notes: { contains: term, mode: 'insensitive' } },
        { deviceLabel: { contains: term, mode: 'insensitive' } },
        {
          sales: { some: { claimId: { contains: term, mode: 'insensitive' } } },
        },
      ];

      if (digits.length >= 3) {
        deviceOr.push(
          { customerWhatsapp: { contains: digits, mode: 'insensitive' } },
          { customer: { whatsapp: { contains: digits, mode: 'insensitive' } } },
        );
      }

      if (normalizedPhone && normalizedPhone !== term) {
        deviceOr.push(
          {
            customerWhatsapp: {
              contains: normalizedPhone,
              mode: 'insensitive',
            },
          },
          {
            customer: {
              whatsapp: { contains: normalizedPhone, mode: 'insensitive' },
            },
          },
        );
      }

      const licenseOr: Prisma.GamingAccountWhereInput[] = keyTerms.flatMap(
        (keyTerm) => [
          { accountId: { contains: keyTerm, mode: 'insensitive' as const } },
          { pgsharpKey: { contains: keyTerm, mode: 'insensitive' as const } },
        ],
      );

      where.OR = [
        ...licenseOr,
        { email: { contains: term, mode: 'insensitive' } },
        { groupLabel: { contains: term, mode: 'insensitive' } },
        { notes: { contains: term, mode: 'insensitive' } },
        { devices: { some: { OR: deviceOr } } },
      ];
    }

    const hasSearch = Boolean(filter?.q && filter.q.trim().length > 0);
    if (!hasSearch && filter?.status && filter.status !== 'todos') {
      const now = new Date();
      const soon = new Date(
        now.getTime() + EXPIRING_SOON_DAYS * 24 * 60 * 60 * 1000,
      );

      if (filter.status === 'activo') {
        where.accountEndDate = { gt: soon };
      } else if (filter.status === 'pendiente') {
        where.accountEndDate = { gte: now, lte: soon };
      } else if (filter.status === 'expirado') {
        where.accountEndDate = { lt: now };
      }
    }

    const page = Math.max(1, filter?.page ?? 1);
    const pageSize = Math.min(
      GAMING_ACCOUNTS_MAX_PAGE_SIZE,
      Math.max(1, filter?.pageSize ?? 9),
    );

    const orderBy: Prisma.GamingAccountOrderByWithRelationInput[] =
      filter?.sortBy === 'expiring_soon'
        ? [{ accountEndDate: 'asc' }, { createdAt: 'desc' }]
        : [{ createdAt: 'desc' }, { id: 'desc' }];

    const [total, rows] = await Promise.all([
      this.db.gamingAccount.count({ where }),
      this.db.gamingAccount.findMany({
        where,
        include: accountWithDevicesInclude,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return {
      items: rows.map((row) => toGamingAccountDomain(row)),
      total,
      page,
      pageSize,
    };
  }

  async update(
    id: string,
    data: UpdateGamingAccountInput,
  ): Promise<GamingAccount> {
    const existing = await this.db.gamingAccount.findUnique({ where: { id } });
    if (!existing) {
      throw new GamingAccountNotFoundError(id);
    }

    const row = await this.db.gamingAccount.update({
      where: { id },
      data: {
        ...(data.mailboxId !== undefined ? { mailboxId: data.mailboxId } : {}),
        ...(data.email !== undefined ? { email: data.email } : {}),
        ...(data.encryptedPassword !== undefined
          ? { password: data.encryptedPassword }
          : {}),
        ...(data.groupLabel !== undefined
          ? { groupLabel: data.groupLabel }
          : {}),
        ...(data.billingCycle !== undefined
          ? { billingCycle: data.billingCycle }
          : {}),
        ...(data.accountStartDate !== undefined
          ? { accountStartDate: data.accountStartDate }
          : {}),
        ...(data.accountEndDate !== undefined
          ? { accountEndDate: data.accountEndDate }
          : {}),
        ...(data.costUsd !== undefined ? { costUsd: data.costUsd } : {}),
        ...(data.exchangeRateBs !== undefined
          ? { exchangeRateBs: data.exchangeRateBs }
          : {}),
        ...(data.costPrice !== undefined ? { costPrice: data.costPrice } : {}),
        ...(data.notes !== undefined ? { notes: data.notes } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
      include: accountWithDevicesInclude,
    });

    return toGamingAccountDomain(row);
  }

  async delete(id: string): Promise<void> {
    const existing = await this.db.gamingAccount.findUnique({
      where: { id },
      include: accountWithDevicesInclude,
    });
    if (!existing) {
      throw new GamingAccountNotFoundError(id);
    }

    await this.db.runInTransaction(async (tx) => {
      const deviceIds = existing.devices.map((d) => d.id);
      await tx.gamingDeviceHistory.deleteMany({
        where: { deviceId: { in: deviceIds } },
      });
      await tx.sale.deleteMany({
        where: { gamingDeviceId: { in: deviceIds } },
      });
      await tx.gamingDevice.deleteMany({
        where: { gamingAccountId: id },
      });
      await tx.gamingAccount.delete({
        where: { id },
      });
    });
  }

  async findById(id: string): Promise<GamingAccount | null> {
    const row = await this.db.gamingAccount.findUnique({
      where: { id },
      include: accountWithDevicesInclude,
    });
    return row ? toGamingAccountDomain(row) : null;
  }

  async findByAccountId(accountId: string): Promise<GamingAccount | null> {
    const row = await this.db.gamingAccount.findUnique({
      where: { accountId },
      include: accountWithDevicesInclude,
    });
    return row ? toGamingAccountDomain(row) : null;
  }

  async findByPgsharpKey(pgsharpKey: string): Promise<GamingAccount | null> {
    const row = await this.db.gamingAccount.findUnique({
      where: { pgsharpKey },
      include: accountWithDevicesInclude,
    });
    return row ? toGamingAccountDomain(row) : null;
  }

  async assignSlot(input: AssignSlotInput): Promise<AssignSlotResult> {
    return this.db.runInTransaction(
      async (tx) => {
        const device = await tx.gamingDevice.findUnique({
          where: { id: input.deviceId },
          include: { gamingAccount: true },
        });

        if (!device) {
          throw new GamingDeviceNotFoundError(input.deviceId);
        }
        if (device.status !== 'AVAILABLE') {
          throw new GamingSlotNotAvailableError();
        }

        const product = await tx.product.findUnique({
          where: { id: input.productId },
        });
        if (!product || !product.isActive) {
          throw new ProductNotFoundError(input.productId);
        }

        const customer = await this.resolveAssignCustomer(tx, input);
        const customerWhatsapp = customer.whatsapp ?? input.customerWhatsapp;

        const clientStartDate =
          input.clientStartDate ?? device.gamingAccount.accountStartDate;
        const claimId = randomUUID();
        const saleId = randomUUID();
        const money = saleMoney(Number(product.costPrice), input.pricePaid);

        await tx.gamingDevice.update({
          where: { id: device.id },
          data: {
            status: 'OCCUPIED',
            customerId: customer.id,
            customerWhatsapp,
            clientStartDate,
            pricePaid: input.pricePaid,
            notes: input.notes ?? null,
          },
        });

        await tx.gamingDeviceHistory.create({
          data: {
            id: randomUUID(),
            deviceId: device.id,
            customerWhatsapp,
            accountEndDate: device.gamingAccount.accountEndDate,
            clientStartDate,
            clientEndDate: device.gamingAccount.accountEndDate,
            status: 'ACTIVE',
            pricePaid: input.pricePaid,
            notes: input.notes ?? null,
          },
        });

        await tx.sale.create({
          data: {
            id: saleId,
            claimId,
            customerId: customer.id,
            productId: product.id,
            gamingDeviceId: device.id,
            ...money,
            notes: input.notes ?? null,
          },
        });

        await this.consumeCustomerAdvance(tx, customer.id, input.pricePaid);

        const account = await tx.gamingAccount.findUniqueOrThrow({
          where: { id: device.gamingAccountId },
          include: accountWithDevicesInclude,
        });

        return {
          account: toGamingAccountDomain(account),
          saleId,
          claimId,
          customerId: customer.id,
          deviceId: device.id,
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  private async resolveAssignCustomer(
    tx: Prisma.TransactionClient,
    input: AssignSlotInput,
  ) {
    const customer =
      input.customerId !== undefined
        ? await tx.customer.findUnique({ where: { id: input.customerId } })
        : await upsertCustomer(tx, input.customerWhatsapp, input.customerName);
    if (!customer) {
      throw new AssignCustomerNotFoundError(input.customerId ?? '');
    }

    const data: Prisma.CustomerUpdateInput = {};
    if (!customer.whatsapp) {
      data.whatsapp = input.customerWhatsapp;
    }
    if (input.customerUsername !== undefined && !customer.username) {
      const owner = await tx.customer.findUnique({
        where: { username: input.customerUsername },
        select: { id: true },
      });
      if (owner && owner.id !== customer.id) {
        throw new AssignCustomerUsernameTakenError(input.customerUsername);
      }
      data.username = input.customerUsername;
    }

    if (Object.keys(data).length === 0) {
      return customer;
    }
    return tx.customer.update({ where: { id: customer.id }, data });
  }

  /** Consume profile adelanto when a Sale is booked (never creates a separate Sale). */
  private async consumeCustomerAdvance(
    tx: Prisma.TransactionClient,
    customerId: string,
    pricePaid: number,
  ): Promise<number> {
    const row = await tx.customer.findUnique({
      where: { id: customerId },
      select: { advanceBalance: true },
    });
    if (!row) return 0;
    const balance = Number(row.advanceBalance);
    if (balance <= 0) return 0;
    const consumed = Math.min(pricePaid, balance);
    if (consumed <= 0) return 0;
    await tx.customer.update({
      where: { id: customerId },
      data: {
        advanceBalance: { decrement: consumed },
        advanceUpdatedAt: new Date(),
      },
    });
    return consumed;
  }

  async updateSlot(input: UpdateSlotInput): Promise<SlotActionResult> {
    return this.db.runInTransaction(
      async (tx) => {
        const device = await tx.gamingDevice.findUnique({
          where: { id: input.deviceId },
        });

        if (!device) {
          throw new GamingDeviceNotFoundError(input.deviceId);
        }
        if (device.status !== 'OCCUPIED') {
          throw new GamingSlotNotOccupiedError();
        }

        const data: Prisma.GamingDeviceUpdateInput = {};

        if (input.customerWhatsapp !== undefined) {
          const customer = await upsertCustomer(
            tx,
            input.customerWhatsapp,
            input.customerName ?? input.customerWhatsapp,
          );
          data.customer = { connect: { id: customer.id } };
          data.customerWhatsapp = input.customerWhatsapp;
        } else if (input.customerName !== undefined && device.customerId) {
          await tx.customer.update({
            where: { id: device.customerId },
            data: { name: input.customerName },
          });
        }

        if (input.notes !== undefined) {
          data.notes = input.notes === '' ? null : input.notes;
        }

        await tx.gamingDevice.update({
          where: { id: device.id },
          data,
        });

        const account = await tx.gamingAccount.findUniqueOrThrow({
          where: { id: device.gamingAccountId },
          include: accountWithDevicesInclude,
        });

        return { account: toGamingAccountDomain(account), deviceId: device.id };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  async setPrepaidRenewal(
    deviceId: string,
    amount: number,
  ): Promise<SlotActionResult> {
    return this.db.runInTransaction(
      async (tx) => {
        const device = await tx.gamingDevice.findUnique({
          where: { id: deviceId },
        });

        if (!device) {
          throw new GamingDeviceNotFoundError(deviceId);
        }
        if (device.status !== 'OCCUPIED') {
          throw new GamingSlotNotOccupiedError();
        }
        if (!device.customerId) {
          throw new AssignCustomerNotFoundError(deviceId);
        }

        // Adelanto lives on the customer profile (no Sale).
        await tx.customer.update({
          where: { id: device.customerId },
          data: {
            advanceBalance: { increment: amount },
            advanceUpdatedAt: new Date(),
          },
        });

        const account = await tx.gamingAccount.findUniqueOrThrow({
          where: { id: device.gamingAccountId },
          include: accountWithDevicesInclude,
        });

        return { account: toGamingAccountDomain(account), deviceId: device.id };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  async unsetPrepaidRenewal(deviceId: string): Promise<SlotActionResult> {
    return this.db.runInTransaction(
      async (tx) => {
        const device = await tx.gamingDevice.findUnique({
          where: { id: deviceId },
        });

        if (!device) {
          throw new GamingDeviceNotFoundError(deviceId);
        }

        if (device.customerId) {
          await tx.customer.update({
            where: { id: device.customerId },
            data: {
              advanceBalance: 0,
              advanceUpdatedAt: new Date(),
            },
          });
        }

        const account = await tx.gamingAccount.findUniqueOrThrow({
          where: { id: device.gamingAccountId },
          include: accountWithDevicesInclude,
        });

        return { account: toGamingAccountDomain(account), deviceId: device.id };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  async releaseSlot(deviceId: string): Promise<SlotActionResult> {
    return this.db.runInTransaction(
      async (tx) => {
        const device = await tx.gamingDevice.findUnique({
          where: { id: deviceId },
        });

        if (!device) {
          throw new GamingDeviceNotFoundError(deviceId);
        }
        if (device.status !== 'OCCUPIED') {
          throw new GamingSlotNotOccupiedError();
        }

        const now = new Date();

        await tx.gamingDeviceHistory.updateMany({
          where: { deviceId: device.id, status: 'ACTIVE' },
          data: { status: 'CANCELLED', clientEndDate: now },
        });

        await tx.gamingDevice.update({
          where: { id: device.id },
          data: {
            status: 'AVAILABLE',
            customerId: null,
            customerWhatsapp: null,
            clientStartDate: null,
            pricePaid: null,
            prepaidRenewalAmount: null,
            prepaidRenewalAt: null,
            notes: null,
          },
        });

        const account = await tx.gamingAccount.findUniqueOrThrow({
          where: { id: device.gamingAccountId },
          include: accountWithDevicesInclude,
        });

        return { account: toGamingAccountDomain(account), deviceId: device.id };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  async deleteEmptyDevice(deviceId: string): Promise<SlotActionResult> {
    return this.db.runInTransaction(
      async (tx) => {
        const device = await tx.gamingDevice.findUnique({
          where: { id: deviceId },
          include: {
            _count: { select: { history: true, sales: true } },
          },
        });

        if (!device) {
          throw new GamingDeviceNotFoundError(deviceId);
        }
        if (device.status !== 'AVAILABLE') {
          throw new GamingSlotOccupiedError();
        }
        if (device._count.history > 0 || device._count.sales > 0) {
          throw new GamingDeviceHasHistoryError();
        }

        const accountId = device.gamingAccountId;

        await tx.gamingDevice.delete({ where: { id: device.id } });

        const remaining = await tx.gamingDevice.findMany({
          where: { gamingAccountId: accountId },
          orderBy: { createdAt: 'asc' },
        });

        for (let i = 0; i < remaining.length; i++) {
          const label = `Slot ${i + 1}`;
          if (remaining[i]!.deviceLabel !== label) {
            await tx.gamingDevice.update({
              where: { id: remaining[i]!.id },
              data: { deviceLabel: label },
            });
          }
        }

        const account = await tx.gamingAccount.update({
          where: { id: accountId },
          data: { maxDevices: remaining.length },
          include: accountWithDevicesInclude,
        });

        return { account: toGamingAccountDomain(account), deviceId };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  async renewKey(
    accountId: string,
    dto: RenewGamingKeyDto,
    newEndDate: Date,
  ): Promise<RenewKeyResult> {
    return this.db.runInTransaction(
      async (tx) => {
        const account = await tx.gamingAccount.findUnique({
          where: { id: accountId },
          include: accountWithDevicesInclude,
        });
        if (!account) {
          throw new GamingAccountNotFoundError(accountId);
        }

        const occupied = account.devices.filter((d) => d.status === 'OCCUPIED');

        await tx.gamingAccount.update({
          where: { id: accountId },
          data: { accountEndDate: newEndDate },
        });

        //? Consume any prepaid renewal marks — the renewal just happened
        await tx.gamingDevice.updateMany({
          where: { id: { in: dto.renewingDeviceIds } },
          data: { prepaidRenewalAmount: null, prepaidRenewalAt: null },
        });

        const claimIds: string[] = [];

        if (dto.redeliver) {
          const product = await tx.product.findUnique({
            where: { id: dto.productId! },
          });
          if (!product || !product.isActive) {
            throw new ProductNotFoundError(dto.productId!);
          }

          for (const device of occupied) {
            const claimId = randomUUID();
            claimIds.push(claimId);
            const price = device.pricePaid ? Number(device.pricePaid) : 0;
            const money = saleMoney(Number(product.costPrice), price);
            await tx.sale.create({
              data: {
                id: randomUUID(),
                claimId,
                customerId: device.customerId,
                productId: product.id,
                gamingDeviceId: device.id,
                ...money,
                notes: 'Redelivery after KEY renew',
              },
            });
          }
        }

        const updated = await tx.gamingAccount.findUniqueOrThrow({
          where: { id: accountId },
          include: accountWithDevicesInclude,
        });

        return { account: toGamingAccountDomain(updated), claimIds };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  async migratePayersToNewKey(
    oldAccountId: string,
    dto: MigratePayersToNewKeyDto,
    credentials: {
      mailboxId: string;
      email: string;
      encryptedPassword: string;
    },
    newAccountRowId: string,
  ): Promise<MigratePayersResult> {
    return this.db.runInTransaction(
      async (tx) => {
        const old = await tx.gamingAccount.findUnique({
          where: { id: oldAccountId },
          include: accountWithDevicesInclude,
        });
        if (!old) {
          throw new GamingAccountNotFoundError(oldAccountId);
        }

        const occupied = old.devices.filter((d) => d.status === 'OCCUPIED');
        const payers = dto.payerDeviceIds;

        const product = await tx.product.findUnique({
          where: { id: dto.productId },
        });
        if (!product || !product.isActive) {
          throw new ProductNotFoundError(dto.productId);
        }

        const maxDevices = dto.maxDevices ?? 3;

        await tx.gamingAccount.create({
          data: {
            id: newAccountRowId,
            accountId: dto.pgsharpKey,
            pgsharpKey: dto.pgsharpKey,
            platform: old.platform,
            groupLabel: dto.groupLabel ?? old.groupLabel,
            email: credentials.email,
            password: credentials.encryptedPassword,
            mailboxId: credentials.mailboxId,
            maxDevices,
            billingCycle: dto.billingCycle ?? old.billingCycle,
            accountStartDate: dto.accountStartDate,
            accountEndDate: dto.accountEndDate,
            costPrice: dto.costPrice,
            costUsd: dto.costUsd ?? null,
            exchangeRateBs: dto.exchangeRateBs ?? null,
            notes: dto.notes ?? null,
            devices: {
              create: Array.from({ length: maxDevices }, (_, index) => ({
                id: randomUUID(),
                deviceLabel: `Slot ${index + 1}`,
                status: 'AVAILABLE',
              })),
            },
          },
        });

        const payerDevices = occupied.filter((d) => payers.includes(d.id));
        const now = new Date();
        const isOldExpired = old.accountEndDate <= now;

        for (const device of payerDevices) {
          await tx.gamingDeviceHistory.updateMany({
            where: { deviceId: device.id, status: 'ACTIVE' },
            data: { status: 'EXPIRED', clientEndDate: now },
          });

          if (isOldExpired) {
            await tx.gamingDevice.update({
              where: { id: device.id },
              data: {
                prepaidRenewalAmount: null,
                prepaidRenewalAt: null,
                notes: device.notes
                  ? `${device.notes} | Migrado a nueva KEY`
                  : 'Migrado a nueva KEY',
              },
            });
          } else {
            await tx.gamingDevice.update({
              where: { id: device.id },
              data: {
                status: 'AVAILABLE',
                customerId: null,
                customerWhatsapp: null,
                clientStartDate: null,
                pricePaid: null,
                prepaidRenewalAmount: null,
                prepaidRenewalAt: null,
                notes: null,
              },
            });
          }
        }

        const newAccount = await tx.gamingAccount.findUniqueOrThrow({
          where: { id: newAccountRowId },
          include: accountWithDevicesInclude,
        });
        const available = newAccount.devices
          .filter((d) => d.status === 'AVAILABLE')
          .sort((a, b) => a.deviceLabel.localeCompare(b.deviceLabel));

        if (available.length < payerDevices.length) {
          throw new GamingSlotNotAvailableError();
        }

        const claimIds: string[] = [];

        for (let i = 0; i < payerDevices.length; i++) {
          const payer = payerDevices[i]!;
          const target = available[i]!;
          const whatsapp = payer.customerWhatsapp!;
          const customer = await upsertCustomer(tx, whatsapp, whatsapp);
          const profileAdvance = Number(customer.advanceBalance);
          const price =
            profileAdvance > 0
              ? profileAdvance
              : payer.pricePaid
                ? Number(payer.pricePaid)
                : 22;
          const claimId = randomUUID();
          claimIds.push(claimId);
          const money = saleMoney(Number(product.costPrice), price);

          await tx.gamingDevice.update({
            where: { id: target.id },
            data: {
              status: 'OCCUPIED',
              customerId: customer.id,
              customerWhatsapp: whatsapp,
              clientStartDate: dto.accountStartDate,
              pricePaid: price,
            },
          });

          await tx.gamingDeviceHistory.create({
            data: {
              id: randomUUID(),
              deviceId: target.id,
              customerWhatsapp: whatsapp,
              accountEndDate: dto.accountEndDate,
              clientStartDate: dto.accountStartDate,
              clientEndDate: dto.accountEndDate,
              status: 'ACTIVE',
              pricePaid: price,
              notes: 'Migrated from previous KEY',
            },
          });

          await tx.sale.create({
            data: {
              id: randomUUID(),
              claimId,
              customerId: customer.id,
              productId: product.id,
              gamingDeviceId: target.id,
              ...money,
              notes: 'Migrate to new KEY',
            },
          });

          await this.consumeCustomerAdvance(tx, customer.id, price);
        }

        const [oldUpdated, newUpdated] = await Promise.all([
          tx.gamingAccount.findUniqueOrThrow({
            where: { id: oldAccountId },
            include: accountWithDevicesInclude,
          }),
          tx.gamingAccount.findUniqueOrThrow({
            where: { id: newAccountRowId },
            include: accountWithDevicesInclude,
          }),
        ]);

        return {
          oldAccount: toGamingAccountDomain(oldUpdated),
          newAccount: toGamingAccountDomain(newUpdated),
          claimIds,
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  async migratePayersToExistingKey(
    sourceAccountId: string,
    targetAccountId: string,
    payerDeviceIds: string[],
    productId?: string,
  ): Promise<MigrateExistingKeyResult> {
    return this.db.runInTransaction(
      async (tx) => {
        const source = await tx.gamingAccount.findUnique({
          where: { id: sourceAccountId },
          include: accountWithDevicesInclude,
        });
        if (!source) {
          throw new GamingAccountNotFoundError(sourceAccountId);
        }

        const target = await tx.gamingAccount.findUnique({
          where: { id: targetAccountId },
          include: accountWithDevicesInclude,
        });
        if (!target) {
          throw new GamingAccountNotFoundError(targetAccountId);
        }

        const sourcePayerDevices = source.devices.filter(
          (d) => d.status === 'OCCUPIED' && payerDeviceIds.includes(d.id),
        );

        if (sourcePayerDevices.length === 0) {
          throw new GamingSlotNotOccupiedError();
        }

        const targetAvailableDevices = target.devices
          .filter((d) => d.status === 'AVAILABLE')
          .sort((a, b) => a.deviceLabel.localeCompare(b.deviceLabel));

        if (targetAvailableDevices.length < sourcePayerDevices.length) {
          throw new GamingSlotNotAvailableError();
        }

        const product = productId
          ? await tx.product.findUnique({ where: { id: productId } })
          : await tx.product.findFirst({ where: { isActive: true } });

        const now = new Date();
        const claimIds: string[] = [];
        const isSourceExpired = source.accountEndDate <= now;

        for (let i = 0; i < sourcePayerDevices.length; i++) {
          const payer = sourcePayerDevices[i]!;
          const targetSlot = targetAvailableDevices[i]!;
          const whatsapp = payer.customerWhatsapp!;
          const customer = await upsertCustomer(tx, whatsapp, whatsapp);
          const profileAdvance = Number(customer.advanceBalance);
          const price =
            profileAdvance > 0
              ? profileAdvance
              : payer.pricePaid
                ? Number(payer.pricePaid)
                : 22;
          const claimId = randomUUID();
          claimIds.push(claimId);

          // 1. Update history of source slot
          await tx.gamingDeviceHistory.updateMany({
            where: { deviceId: payer.id, status: 'ACTIVE' },
            data: { status: 'EXPIRED', clientEndDate: now },
          });

          // 2. Update source slot:
          // If source account has expired, keep occupant and pricePaid so the KEY retains its profit!
          if (isSourceExpired) {
            await tx.gamingDevice.update({
              where: { id: payer.id },
              data: {
                prepaidRenewalAmount: null,
                prepaidRenewalAt: null,
                notes: payer.notes
                  ? `${payer.notes} | Migrado a otra KEY`
                  : 'Migrado a otra KEY',
              },
            });
          } else {
            await tx.gamingDevice.update({
              where: { id: payer.id },
              data: {
                status: 'AVAILABLE',
                customerId: null,
                customerWhatsapp: null,
                clientStartDate: null,
                pricePaid: null,
                prepaidRenewalAmount: null,
                prepaidRenewalAt: null,
                notes: null,
              },
            });
          }

          // 3. Populate target slot
          await tx.gamingDevice.update({
            where: { id: targetSlot.id },
            data: {
              status: 'OCCUPIED',
              customerId: customer.id,
              customerWhatsapp: whatsapp,
              clientStartDate: target.accountStartDate,
              pricePaid: price,
            },
          });

          await tx.gamingDeviceHistory.create({
            data: {
              id: randomUUID(),
              deviceId: targetSlot.id,
              customerWhatsapp: whatsapp,
              accountEndDate: target.accountEndDate,
              clientStartDate: target.accountStartDate,
              clientEndDate: target.accountEndDate,
              status: 'ACTIVE',
              pricePaid: price,
              notes: 'Migrated to existing KEY',
            },
          });

          if (product) {
            const money = saleMoney(Number(product.costPrice), price);
            await tx.sale.create({
              data: {
                id: randomUUID(),
                claimId,
                customerId: customer.id,
                productId: product.id,
                gamingDeviceId: targetSlot.id,
                ...money,
                notes: 'Migrate to existing KEY',
              },
            });
            await this.consumeCustomerAdvance(tx, customer.id, price);
          }
        }

        const [sourceUpdated, targetUpdated] = await Promise.all([
          tx.gamingAccount.findUniqueOrThrow({
            where: { id: sourceAccountId },
            include: accountWithDevicesInclude,
          }),
          tx.gamingAccount.findUniqueOrThrow({
            where: { id: targetAccountId },
            include: accountWithDevicesInclude,
          }),
        ]);

        return {
          oldAccount: toGamingAccountDomain(sourceUpdated),
          targetAccount: toGamingAccountDomain(targetUpdated),
          claimIds,
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  async createPriceCorrection(input: {
    deviceId: string;
    proposedPrice: number;
    reason: string;
    requestedByUserId: string;
  }): Promise<PriceCorrectionRequest> {
    return this.db.runInTransaction(
      async (tx) => {
        const device = await loadOccupiedDeviceWithLatestSale(
          tx,
          input.deviceId,
        );
        const sale = device.sales[0];
        if (!sale) {
          throw new PriceCorrectionSaleNotFoundError();
        }

        const currentPrice = Number(device.pricePaid ?? sale.unitSalePrice);
        if (currentPrice === input.proposedPrice) {
          throw new PriceCorrectionUnchangedError();
        }

        const pending = await tx.priceCorrectionRequest.findFirst({
          where: { gamingDeviceId: device.id, status: 'PENDING' },
        });
        if (pending) {
          throw new PriceCorrectionAlreadyPendingError();
        }

        const created = await tx.priceCorrectionRequest.create({
          data: {
            id: randomUUID(),
            gamingDeviceId: device.id,
            saleId: sale.id,
            requestedByUserId: input.requestedByUserId,
            currentPrice,
            proposedPrice: input.proposedPrice,
            reason: input.reason,
            status: 'PENDING',
          },
        });

        return loadPriceCorrectionById(tx, created.id);
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  async listPriceCorrections(
    status: PriceCorrectionRequest['status'],
  ): Promise<PriceCorrectionRequest[]> {
    const rows = await this.db.priceCorrectionRequest.findMany({
      where: { status },
      orderBy: { createdAt: 'desc' },
      include: priceCorrectionInclude,
    });
    return rows.map(toPriceCorrection);
  }

  async reviewPriceCorrection(input: {
    requestId: string;
    action: 'apply' | 'reject';
    reviewedByUserId: string;
    note?: string;
  }): Promise<PriceCorrectionRequest> {
    return this.db.runInTransaction(
      async (tx) => {
        const existing = await tx.priceCorrectionRequest.findUnique({
          where: { id: input.requestId },
        });
        if (!existing) {
          throw new PriceCorrectionNotFoundError(input.requestId);
        }
        if (existing.status !== 'PENDING') {
          throw new PriceCorrectionNotPendingError();
        }

        if (input.action === 'apply') {
          await applySlotSalePrice(
            tx,
            existing.gamingDeviceId,
            Number(existing.proposedPrice),
          );
        }

        const reviewNote =
          input.note !== undefined && input.note !== '' ? input.note : null;

        await tx.priceCorrectionRequest.update({
          where: { id: existing.id },
          data: {
            status: input.action === 'apply' ? 'APPLIED' : 'REJECTED',
            reviewedByUserId: input.reviewedByUserId,
            reviewedAt: new Date(),
            reviewNote,
          },
        });

        return loadPriceCorrectionById(tx, existing.id);
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  async adminAdjustSlotPrice(input: {
    deviceId: string;
    pricePaid: number;
    reason: string;
    reviewedByUserId: string;
  }): Promise<PriceCorrectionRequest> {
    return this.db.runInTransaction(
      async (tx) => {
        const device = await loadOccupiedDeviceWithLatestSale(
          tx,
          input.deviceId,
        );
        const sale = device.sales[0];
        if (!sale) {
          throw new PriceCorrectionSaleNotFoundError();
        }

        const currentPrice = Number(device.pricePaid ?? sale.unitSalePrice);
        if (currentPrice === input.pricePaid) {
          throw new PriceCorrectionUnchangedError();
        }

        const pending = await tx.priceCorrectionRequest.findFirst({
          where: { gamingDeviceId: device.id, status: 'PENDING' },
        });

        await applySlotSalePrice(tx, device.id, input.pricePaid);

        if (pending) {
          await tx.priceCorrectionRequest.update({
            where: { id: pending.id },
            data: {
              status: 'APPLIED',
              proposedPrice: input.pricePaid,
              reviewedByUserId: input.reviewedByUserId,
              reviewedAt: new Date(),
              reviewNote: input.reason,
            },
          });
          return loadPriceCorrectionById(tx, pending.id);
        }

        const created = await tx.priceCorrectionRequest.create({
          data: {
            id: randomUUID(),
            gamingDeviceId: device.id,
            saleId: sale.id,
            requestedByUserId: input.reviewedByUserId,
            reviewedByUserId: input.reviewedByUserId,
            currentPrice,
            proposedPrice: input.pricePaid,
            reason: input.reason,
            reviewNote: input.reason,
            status: 'APPLIED',
            reviewedAt: new Date(),
          },
        });

        return loadPriceCorrectionById(tx, created.id);
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }
}

const priceCorrectionInclude = {
  gamingDevice: {
    include: {
      customer: true,
      gamingAccount: { select: { id: true, pgsharpKey: true } },
    },
  },
  requestedBy: { select: { username: true } },
  reviewedBy: { select: { username: true } },
} satisfies Prisma.PriceCorrectionRequestInclude;

type PriceCorrectionRow = Prisma.PriceCorrectionRequestGetPayload<{
  include: typeof priceCorrectionInclude;
}>;

function toPriceCorrection(row: PriceCorrectionRow): PriceCorrectionRequest {
  return {
    id: row.id,
    gamingDeviceId: row.gamingDeviceId,
    gamingAccountId: row.gamingDevice.gamingAccount.id,
    saleId: row.saleId,
    pgsharpKey: row.gamingDevice.gamingAccount.pgsharpKey,
    deviceLabel: row.gamingDevice.deviceLabel,
    customerName: row.gamingDevice.customer?.name ?? null,
    requestedByUsername: row.requestedBy.username,
    reviewedByUsername: row.reviewedBy?.username ?? null,
    currentPrice: Number(row.currentPrice),
    proposedPrice: Number(row.proposedPrice),
    reason: row.reason,
    reviewNote: row.reviewNote,
    status: row.status,
    createdAt: row.createdAt,
    reviewedAt: row.reviewedAt,
  };
}

async function loadPriceCorrectionById(
  tx: Prisma.TransactionClient,
  id: string,
): Promise<PriceCorrectionRequest> {
  const row = await tx.priceCorrectionRequest.findUniqueOrThrow({
    where: { id },
    include: priceCorrectionInclude,
  });
  return toPriceCorrection(row);
}

async function loadOccupiedDeviceWithLatestSale(
  tx: Prisma.TransactionClient,
  deviceId: string,
) {
  const device = await tx.gamingDevice.findUnique({
    where: { id: deviceId },
    include: {
      sales: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
  });
  if (!device) {
    throw new GamingDeviceNotFoundError(deviceId);
  }
  if (device.status !== 'OCCUPIED') {
    throw new GamingSlotNotOccupiedError();
  }
  return device;
}

async function applySlotSalePrice(
  tx: Prisma.TransactionClient,
  deviceId: string,
  newPrice: number,
): Promise<void> {
  const device = await loadOccupiedDeviceWithLatestSale(tx, deviceId);
  const sale = device.sales[0];
  if (!sale) {
    throw new PriceCorrectionSaleNotFoundError();
  }

  const money = saleMoney(Number(sale.unitCostPrice), newPrice);
  await tx.sale.update({
    where: { id: sale.id },
    data: {
      unitSalePrice: money.unitSalePrice,
      totalRevenue: money.totalRevenue,
      profit: money.profit,
    },
  });
  await tx.gamingDevice.update({
    where: { id: deviceId },
    data: { pricePaid: newPrice },
  });
  await tx.gamingDeviceHistory.updateMany({
    where: { deviceId, status: 'ACTIVE' },
    data: { pricePaid: newPrice },
  });
}
