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
  ProductNotFoundError,
} from '../../domain/errors/pgsharp.errors';
import {
  GamingAccountRepository,
  type AssignSlotInput,
  type AssignSlotResult,
  type MigratePayersResult,
  type RenewKeyResult,
} from '../../domain/repositories/gaming-account.repository';
import {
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
      include: { devices: true },
    });

    return toGamingAccountDomain(row);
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
    return rows.map((row) => toGamingAccountDomain(row));
  }

  async findById(id: string): Promise<GamingAccount | null> {
    const row = await this.db.gamingAccount.findUnique({
      where: { id },
      include: { devices: true },
    });
    return row ? toGamingAccountDomain(row) : null;
  }

  async findByAccountId(accountId: string): Promise<GamingAccount | null> {
    const row = await this.db.gamingAccount.findUnique({
      where: { accountId },
      include: { devices: true },
    });
    return row ? toGamingAccountDomain(row) : null;
  }

  async findByPgsharpKey(pgsharpKey: string): Promise<GamingAccount | null> {
    const row = await this.db.gamingAccount.findUnique({
      where: { pgsharpKey },
      include: { devices: true },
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

        const customer = await upsertCustomer(
          tx,
          input.customerWhatsapp,
          input.customerName,
        );

        const clientStartDate = input.clientStartDate ?? new Date();
        const claimId = randomUUID();
        const saleId = randomUUID();
        const money = saleMoney(Number(product.costPrice), input.pricePaid);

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

        await tx.gamingAccount.update({
          where: { id: accountId },
          data: { accountEndDate: newEndDate },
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
          include: { devices: true },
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
          include: { devices: true },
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
          const customer = await upsertCustomer(tx, whatsapp, whatsapp);
          const price = payer.pricePaid ? Number(payer.pricePaid) : 22;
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
          oldAccount: toGamingAccountDomain(oldUpdated),
          newAccount: toGamingAccountDomain(newUpdated),
          claimIds,
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }
}
