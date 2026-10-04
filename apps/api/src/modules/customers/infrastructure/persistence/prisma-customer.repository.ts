import { Injectable } from '@nestjs/common';
import { Prisma } from '@ms360/database';
import { normalizeCustomerUsername } from '@ms360/shared';
import { randomUUID } from 'node:crypto';

import { PostgresqlService } from '../../../../core/database';
import type {
  CustomerActiveSlot,
  CustomerPurchaseAggregate,
  CustomerPurchaseRecord,
} from '../../domain/entities/customer-profile';
import type { Customer } from '../../domain/entities/customer.entity';
import { CustomerUsernameTakenError } from '../../domain/errors/customer.errors';
import {
  CustomerRepository,
  type CreateCustomerInput,
  type CustomersPage,
  type ListCustomersFilter,
  type UpdateCustomerInput,
} from '../../domain/repositories/customer.repository';
import { toCustomerDomain } from './prisma-customer.mapper';

function isUsernameConflict(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  );
}

@Injectable()
export class PrismaCustomerRepository extends CustomerRepository {
  constructor(private readonly db: PostgresqlService) {
    super();
  }

  async list(filter: ListCustomersFilter): Promise<CustomersPage> {
    const where: Prisma.CustomerWhereInput = {};

    if (filter.usernameFilter === 'with') {
      where.username = { not: null };
    } else if (filter.usernameFilter === 'without') {
      where.username = null;
    }

    if (filter.advanceFilter === 'with') {
      where.advanceBalance = { gt: 0 };
    } else if (filter.advanceFilter === 'without') {
      where.advanceBalance = { lte: 0 };
    }

    if (filter.q) {
      const term = filter.q;
      const handle = normalizeCustomerUsername(term);
      const digits = term.replace(/\D/g, '');
      const or: Prisma.CustomerWhereInput[] = [
        { name: { contains: term, mode: 'insensitive' } },
        { whatsapp: { contains: term, mode: 'insensitive' } },
      ];
      if (handle) {
        or.push({ username: { contains: handle } });
      }
      if (digits.length >= 3) {
        or.push({ whatsapp: { contains: digits } });
      }
      where.OR = or;
    }

    const [total, rows] = await this.db.$transaction([
      this.db.customer.count({ where }),
      this.db.customer.findMany({
        where,
        include: { _count: { select: { sales: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (filter.page - 1) * filter.pageSize,
        take: filter.pageSize,
      }),
    ]);

    return {
      items: rows.map((row) => ({
        customer: toCustomerDomain(row),
        purchasesCount: row._count.sales,
      })),
      total,
      page: filter.page,
      pageSize: filter.pageSize,
    };
  }

  async findById(id: string): Promise<Customer | null> {
    const row = await this.db.customer.findUnique({ where: { id } });
    return row ? toCustomerDomain(row) : null;
  }

  async findByUsername(username: string): Promise<Customer | null> {
    const row = await this.db.customer.findUnique({ where: { username } });
    return row ? toCustomerDomain(row) : null;
  }

  async findByWhatsapp(whatsapp: string): Promise<Customer | null> {
    const row = await this.db.customer.findFirst({
      where: { whatsapp },
      orderBy: { createdAt: 'asc' },
    });
    return row ? toCustomerDomain(row) : null;
  }

  async create(input: CreateCustomerInput): Promise<Customer> {
    try {
      const row = await this.db.customer.create({
        data: {
          id: randomUUID(),
          username: input.username,
          name: input.name,
          whatsapp: input.whatsapp,
          notes: input.notes ?? null,
        },
      });
      return toCustomerDomain(row);
    } catch (error) {
      if (isUsernameConflict(error)) {
        throw new CustomerUsernameTakenError(input.username);
      }
      throw error;
    }
  }

  async update(id: string, input: UpdateCustomerInput): Promise<Customer> {
    const data: Prisma.CustomerUpdateInput = {};
    if (input.username !== undefined) data.username = input.username;
    if (input.name !== undefined) data.name = input.name;
    if (input.whatsapp !== undefined) data.whatsapp = input.whatsapp;
    if (input.notes !== undefined) data.notes = input.notes;

    try {
      const row = await this.db.customer.update({ where: { id }, data });
      return toCustomerDomain(row);
    } catch (error) {
      if (isUsernameConflict(error) && input.username !== undefined) {
        throw new CustomerUsernameTakenError(input.username);
      }
      throw error;
    }
  }

  async addAdvance(id: string, amount: number): Promise<Customer> {
    const row = await this.db.customer.update({
      where: { id },
      data: {
        advanceBalance: { increment: amount },
        advanceUpdatedAt: new Date(),
      },
    });
    return toCustomerDomain(row);
  }

  async clearAdvance(id: string): Promise<Customer> {
    const row = await this.db.customer.update({
      where: { id },
      data: {
        advanceBalance: 0,
        advanceUpdatedAt: new Date(),
      },
    });
    return toCustomerDomain(row);
  }

  async getPurchaseAggregate(
    customerId: string,
  ): Promise<CustomerPurchaseAggregate> {
    const aggregate = await this.db.sale.aggregate({
      where: { customerId },
      _count: { id: true },
      _sum: { totalRevenue: true },
      _max: { soldAt: true },
    });
    return {
      count: aggregate._count.id,
      totalRevenue: Number(aggregate._sum.totalRevenue ?? 0),
      lastSoldAt: aggregate._max.soldAt,
    };
  }

  async listRecentPurchases(
    customerId: string,
    limit: number,
  ): Promise<CustomerPurchaseRecord[]> {
    const rows = await this.db.sale.findMany({
      where: { customerId },
      orderBy: { soldAt: 'desc' },
      take: limit,
      include: {
        product: { select: { name: true } },
        gamingDevice: {
          select: {
            deviceLabel: true,
            gamingAccount: { select: { id: true, pgsharpKey: true } },
          },
        },
      },
    });

    return rows.map((row) => ({
      saleId: row.id,
      claimId: row.claimId,
      soldAt: row.soldAt,
      totalRevenue: Number(row.totalRevenue),
      productName: row.product.name,
      gamingAccountId: row.gamingDevice?.gamingAccount.id ?? null,
      pgsharpKey: row.gamingDevice?.gamingAccount.pgsharpKey ?? null,
      deviceLabel: row.gamingDevice?.deviceLabel ?? null,
    }));
  }

  async listActiveSlots(customerId: string): Promise<CustomerActiveSlot[]> {
    const rows = await this.db.gamingDevice.findMany({
      where: { customerId, status: 'OCCUPIED' },
      include: {
        gamingAccount: {
          select: { id: true, pgsharpKey: true, accountEndDate: true },
        },
      },
      orderBy: [{ clientStartDate: 'desc' }, { updatedAt: 'desc' }],
    });

    return rows.map((row) => ({
      deviceId: row.id,
      deviceLabel: row.deviceLabel,
      gamingAccountId: row.gamingAccount.id,
      pgsharpKey: row.gamingAccount.pgsharpKey,
      accountEndDate: row.gamingAccount.accountEndDate,
    }));
  }
}
