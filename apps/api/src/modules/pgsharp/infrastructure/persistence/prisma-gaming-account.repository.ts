import { Injectable } from '@nestjs/common';
import type {
  CreateGamingAccountDto,
  MigratePayersToNewKeyDto,
  RenewGamingKeyDto,
} from '@ms360/shared';
import { Prisma } from '@ms360/database';
import { randomUUID } from 'node:crypto';

import { PostgresqlService } from '../../../../core/database';
import { GamingAccount } from '../../domain/entities/gaming-account.entity';
import {
  GamingAccountAlreadyExistsError,
  GamingAccountNotFoundError,
  GamingDeviceNotFoundError,
  GamingSlotNotAvailableError,
  MigrateInvalidPayerError,
  MigrateRequiresPartialPayersError,
  ProductNotFoundError,
  RenewRequiresAllOccupiedError,
} from '../../domain/errors/pgsharp.errors';
import {
  GamingAccountRepository,
  type AssignSlotInput,
  type AssignSlotResult,
  type CreateProductInput,
  type GamingMetrics,
  type LookupResult,
  type MigratePayersResult,
  type ProductSummary,
  type RenewalsBoardStatus,
  type RenewKeyResult,
} from '../../domain/repositories/gaming-account.repository';

type AccountWithDevices = Prisma.GamingAccountGetPayload<{
  include: { devices: true };
}>;

@Injectable()
export class PrismaGamingAccountRepository extends GamingAccountRepository {
  constructor(private readonly db: PostgresqlService) {
    super();
  }

  async createWithDevices(
    dto: CreateGamingAccountDto,
    encryptedPassword: string,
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
        email: dto.email,
        password: encryptedPassword,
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
      include: { devices: true },
    });

    return this.toDomain(row);
  }

  async findAll(filter?: {
    billingCycle?: 'MONTHLY' | 'QUARTERLY';
  }): Promise<GamingAccount[]> {
    const rows = filter?.billingCycle
      ? await this.db.gamingAccount.findMany({
          where: { billingCycle: filter.billingCycle },
          include: { devices: true },
          orderBy: { accountEndDate: 'asc' },
        })
      : await this.db.gamingAccount.findMany({
          include: { devices: true },
          orderBy: { accountEndDate: 'asc' },
        });
    return rows.map((row) => this.toDomain(row));
  }

  async findById(id: string): Promise<GamingAccount | null> {
    const row = await this.db.gamingAccount.findUnique({
      where: { id },
      include: { devices: true },
    });
    return row ? this.toDomain(row) : null;
  }

  async findByAccountId(accountId: string): Promise<GamingAccount | null> {
    const row = await this.db.gamingAccount.findUnique({
      where: { accountId },
      include: { devices: true },
    });
    return row ? this.toDomain(row) : null;
  }

  async findByPgsharpKey(pgsharpKey: string): Promise<GamingAccount | null> {
    const row = await this.db.gamingAccount.findUnique({
      where: { pgsharpKey },
      include: { devices: true },
    });
    return row ? this.toDomain(row) : null;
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

        const customer = await this.upsertCustomer(
          tx,
          input.customerWhatsapp,
          input.customerName,
        );

        const clientStartDate = input.clientStartDate ?? new Date();
        const claimId = randomUUID();
        const saleId = randomUUID();
        const money = this.saleMoney(Number(product.costPrice), input.pricePaid);

        await tx.gamingDevice.update({
          where: { id: device.id },
          data: {
            status: 'OCCUPIED',
            customerId: customer.id,
            customerWhatsapp: input.customerWhatsapp,
            clientStartDate,
            pricePaid: input.pricePaid,
            notes: input.notes ?? null,
          },
        });

        await tx.gamingDeviceHistory.create({
          data: {
            id: randomUUID(),
            deviceId: device.id,
            customerWhatsapp: input.customerWhatsapp,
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

        const account = await tx.gamingAccount.findUniqueOrThrow({
          where: { id: device.gamingAccountId },
          include: { devices: true },
        });

        return {
          account: this.toDomain(account),
          saleId,
          claimId,
          customerId: customer.id,
          deviceId: device.id,
        };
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
          include: { devices: true },
        });
        if (!account) {
          throw new GamingAccountNotFoundError(accountId);
        }

        const occupied = account.devices.filter((d) => d.status === 'OCCUPIED');
        const occupiedIds = new Set(occupied.map((d) => d.id));
        const renewing = new Set(dto.renewingDeviceIds);

        if (
          occupiedIds.size === 0 ||
          occupiedIds.size !== renewing.size ||
          [...occupiedIds].some((id) => !renewing.has(id))
        ) {
          throw new RenewRequiresAllOccupiedError();
        }

        await tx.gamingAccount.update({
          where: { id: accountId },
          data: { accountEndDate: newEndDate },
        });

        const claimIds: string[] = [];

        if (dto.redeliver) {
          if (!dto.productId) {
            throw new ProductNotFoundError('missing');
          }
          const product = await tx.product.findUnique({
            where: { id: dto.productId },
          });
          if (!product || !product.isActive) {
            throw new ProductNotFoundError(dto.productId);
          }

          for (const device of occupied) {
            const claimId = randomUUID();
            claimIds.push(claimId);
            const price = device.pricePaid ? Number(device.pricePaid) : 0;
            const money = this.saleMoney(Number(product.costPrice), price);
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
          include: { devices: true },
        });

        return { account: this.toDomain(updated), claimIds };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  async migratePayersToNewKey(
    oldAccountId: string,
    dto: MigratePayersToNewKeyDto,
    encryptedPassword: string,
    newAccountRowId: string,
  ): Promise<MigratePayersResult> {
    return this.db.runInTransaction(
      async (tx) => {
        const old = await tx.gamingAccount.findUnique({
          where: { id: oldAccountId },
          include: { devices: true },
        });
        if (!old) {
          throw new GamingAccountNotFoundError(oldAccountId);
        }

        const occupied = old.devices.filter((d) => d.status === 'OCCUPIED');
        const occupiedIds = new Set(occupied.map((d) => d.id));
        const payers = dto.payerDeviceIds;

        if (payers.length === 0) {
          throw new MigrateInvalidPayerError();
        }
        if (payers.some((id) => !occupiedIds.has(id))) {
          throw new MigrateInvalidPayerError();
        }
        if (payers.length === occupied.length) {
          throw new MigrateRequiresPartialPayersError();
        }

        const keyExists = await tx.gamingAccount.findFirst({
          where: {
            OR: [{ pgsharpKey: dto.pgsharpKey }, { accountId: dto.pgsharpKey }],
          },
        });
        if (keyExists) {
          throw new GamingAccountAlreadyExistsError();
        }

        const product = await tx.product.findUnique({
          where: { id: dto.productId },
        });
        if (!product || !product.isActive) {
          throw new ProductNotFoundError(dto.productId);
        }

        const maxDevices = dto.maxDevices ?? 3;
        const email = dto.email ?? old.email;

        await tx.gamingAccount.create({
          data: {
            id: newAccountRowId,
            accountId: dto.pgsharpKey,
            pgsharpKey: dto.pgsharpKey,
            platform: old.platform,
            groupLabel: dto.groupLabel ?? old.groupLabel,
            email,
            password: encryptedPassword,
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

        const payerDevices = occupied.filter((d) =>
          payers.includes(d.id),
        );
        const now = new Date();

        for (const device of payerDevices) {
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
              notes: null,
            },
          });
        }

        const newAccount = await tx.gamingAccount.findUniqueOrThrow({
          where: { id: newAccountRowId },
          include: { devices: true },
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
          const customer = await this.upsertCustomer(
            tx,
            whatsapp,
            whatsapp,
          );
          const price = payer.pricePaid ? Number(payer.pricePaid) : 22;
          const claimId = randomUUID();
          claimIds.push(claimId);
          const money = this.saleMoney(Number(product.costPrice), price);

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
        }

        const [oldUpdated, newUpdated] = await Promise.all([
          tx.gamingAccount.findUniqueOrThrow({
            where: { id: oldAccountId },
            include: { devices: true },
          }),
          tx.gamingAccount.findUniqueOrThrow({
            where: { id: newAccountRowId },
            include: { devices: true },
          }),
        ]);

        return {
          oldAccount: this.toDomain(oldUpdated),
          newAccount: this.toDomain(newUpdated),
          claimIds,
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  async listRenewalsBoard(
    status: RenewalsBoardStatus,
    expiringWithinDays: number,
    billingCycle?: 'MONTHLY' | 'QUARTERLY',
  ): Promise<GamingAccount[]> {
    const now = new Date();
    const soon = new Date(now);
    soon.setDate(soon.getDate() + expiringWithinDays);

    let where: Prisma.GamingAccountWhereInput = { isActive: true };

    if (status === 'expiring') {
      where = {
        isActive: true,
        accountEndDate: { gte: now, lte: soon },
      };
    } else if (status === 'expired') {
      where = {
        isActive: true,
        accountEndDate: { lt: now },
      };
    } else {
      where = {
        isActive: true,
        accountEndDate: { gt: soon },
      };
    }

    if (billingCycle) {
      where = { ...where, billingCycle };
    }

    const rows = await this.db.gamingAccount.findMany({
      where,
      include: { devices: true },
      orderBy: { accountEndDate: 'asc' },
    });
    return rows.map((row) => this.toDomain(row));
  }

  async lookup(q: string): Promise<LookupResult | null> {
    const trimmed = q.trim();

    const byKey = await this.db.gamingAccount.findFirst({
      where: {
        OR: [
          { pgsharpKey: { equals: trimmed, mode: 'insensitive' } },
          { pgsharpKey: { contains: trimmed, mode: 'insensitive' } },
        ],
      },
      include: { devices: true },
    });
    if (byKey) {
      return {
        account: this.toDomain(byKey),
        matchedBy: 'key',
        claimId: null,
        deviceId: null,
      };
    }

    const sale = await this.db.sale.findFirst({
      where: { claimId: trimmed },
      include: {
        gamingDevice: {
          include: { gamingAccount: { include: { devices: true } } },
        },
      },
    });

    if (sale?.gamingDevice?.gamingAccount) {
      return {
        account: this.toDomain(sale.gamingDevice.gamingAccount),
        matchedBy: 'claimId',
        claimId: sale.claimId,
        deviceId: sale.gamingDeviceId,
      };
    }

    return null;
  }

  async getMetrics(expiringWithinDays = 4): Promise<GamingMetrics> {
    const soon = new Date();
    soon.setDate(soon.getDate() + expiringWithinDays);
    const now = new Date();

    const [availableSlots, occupiedSlots, activeAccounts, accountsExpiringSoon] =
      await Promise.all([
        this.db.gamingDevice.count({ where: { status: 'AVAILABLE' } }),
        this.db.gamingDevice.count({ where: { status: 'OCCUPIED' } }),
        this.db.gamingAccount.count({ where: { isActive: true } }),
        this.db.gamingAccount.count({
          where: {
            isActive: true,
            accountEndDate: { lte: soon, gte: now },
          },
        }),
      ]);

    return {
      availableSlots,
      occupiedSlots,
      activeAccounts,
      accountsExpiringSoon,
    };
  }

  async listGamingProducts(): Promise<ProductSummary[]> {
    const rows = await this.db.product.findMany({
      where: { category: 'GAMING', isActive: true },
      orderBy: { name: 'asc' },
    });
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      category: row.category,
      platform: row.platform,
      costPrice: Number(row.costPrice),
      salePrice: Number(row.salePrice),
      isActive: row.isActive,
    }));
  }

  async createGamingProduct(input: CreateProductInput): Promise<ProductSummary> {
    const row = await this.db.product.create({
      data: {
        id: randomUUID(),
        name: input.name,
        category: 'GAMING',
        platform: input.platform,
        costPrice: input.costPrice,
        salePrice: input.salePrice,
      },
    });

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

  private saleMoney(unitCostPrice: number, unitSalePrice: number) {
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

  private async upsertCustomer(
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

  private toDomain(row: AccountWithDevices): GamingAccount {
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
        deviceLabel: device.deviceLabel,
        status: device.status,
        clientStartDate: device.clientStartDate,
        pricePaid: device.pricePaid ? Number(device.pricePaid) : null,
        notes: device.notes,
        createdAt: device.createdAt,
        updatedAt: device.updatedAt,
      })),
    });
  }
}
