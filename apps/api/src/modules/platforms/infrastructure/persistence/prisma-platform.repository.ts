import { Injectable } from '@nestjs/common';
import { Prisma } from '@ms360/database';
import { randomUUID } from 'node:crypto';
import {
  EXPENSE_CATEGORIES,
  familiesForMenu,
  financePlatformForFamily,
  noonUtcFromDateOnly,
  parseDateOnly,
  PLATFORM_ORDER_STATUSES,
  PLATFORM_PRODUCT_CATEGORY,
  type CreatePlatformOfferDto,
  type CreatePlatformSkuDto,
  type CreatePlatformSupplierDto,
  type ListPlatformOrdersQueryDto,
  type ListPlatformSkusQueryDto,
  type UpdatePlatformOfferDto,
  type UpdatePlatformOrderDto,
  type UpdatePlatformSkuDto,
  type UpdatePlatformSupplierDto,
} from '@ms360/shared';

import { PostgresqlService } from '../../../../core/database';
import { PlatformOffer } from '../../domain/entities/platform-offer.entity';
import { PlatformOrder } from '../../domain/entities/platform-order.entity';
import { PlatformSku } from '../../domain/entities/platform-sku.entity';
import { PlatformSupplier } from '../../domain/entities/platform-supplier.entity';
import {
  PlatformAlreadyRefundedError,
  PlatformCannotFailError,
  PlatformCustomerNotFoundError,
  PlatformInactiveCatalogError,
  PlatformOfferConflictError,
  PlatformOfferNotFoundError,
  PlatformOrderNotFoundError,
  PlatformSkuNotFoundError,
  PlatformSupplierNotFoundError,
  PlatformTransactionConflictError,
} from '../../domain/errors/platform.errors';
import {
  PlatformRepository,
  type CreatePlatformOrderInput,
  type PaginatedPlatformOrders,
  type RefundPlatformOrderInput,
} from '../../domain/repositories/platform.repository';
import {
  toOfferDomain,
  toOrderDomain,
  toSkuDomain,
  toSupplierDomain,
} from './prisma-platform.mapper';

const offerInclude = { supplier: true, sku: true } as const;
const orderInclude = {
  sku: true,
  supplier: true,
  sale: true,
  customer: true,
} as const;

function isUniqueConflict(
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  );
}

function uniqueTarget(error: Prisma.PrismaClientKnownRequestError): string {
  const target = error.meta?.['target'];
  if (Array.isArray(target)) {
    return target.join(',');
  }
  return typeof target === 'string' ? target : '';
}

@Injectable()
export class PrismaPlatformRepository extends PlatformRepository {
  constructor(private readonly db: PostgresqlService) {
    super();
  }

  async listSuppliers(): Promise<PlatformSupplier[]> {
    const rows = await this.db.platformSupplier.findMany({
      orderBy: { name: 'asc' },
    });
    return rows.map(toSupplierDomain);
  }

  async createSupplier(
    dto: CreatePlatformSupplierDto,
  ): Promise<PlatformSupplier> {
    const data: Prisma.PlatformSupplierCreateInput = {
      name: dto.name,
      kind: dto.kind,
    };
    if (dto.notes !== undefined) {
      data.notes = dto.notes;
    }
    const row = await this.db.platformSupplier.create({ data });
    return toSupplierDomain(row);
  }

  async updateSupplier(
    id: string,
    dto: UpdatePlatformSupplierDto,
  ): Promise<PlatformSupplier> {
    await this.requireSupplier(id);
    const data: Prisma.PlatformSupplierUpdateInput = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.kind !== undefined) data.kind = dto.kind;
    if (dto.notes !== undefined) data.notes = dto.notes;
    if (dto.isActive !== undefined) data.isActive = dto.isActive;
    const row = await this.db.platformSupplier.update({ where: { id }, data });
    return toSupplierDomain(row);
  }

  async listSkus(query: ListPlatformSkusQueryDto): Promise<PlatformSku[]> {
    const where: Prisma.PlatformSkuWhereInput = {};
    if (query.menu) {
      where.family = { in: [...familiesForMenu(query.menu)] };
    }
    const rows = await this.db.platformSku.findMany({
      where,
      orderBy: [{ family: 'asc' }, { name: 'asc' }],
    });
    return rows.map(toSkuDomain);
  }

  async createSku(dto: CreatePlatformSkuDto): Promise<PlatformSku> {
    const row = await this.db.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          name: dto.name,
          category: PLATFORM_PRODUCT_CATEGORY,
          platform: financePlatformForFamily(dto.family),
          costPrice: 0,
          salePrice: 0,
        },
      });
      const skuData: Prisma.PlatformSkuCreateInput = {
        family: dto.family,
        name: dto.name,
        defaultDurationDays: dto.defaultDurationDays,
        product: { connect: { id: product.id } },
      };
      if (dto.screenCount !== undefined) {
        skuData.screenCount = dto.screenCount;
      }
      return tx.platformSku.create({ data: skuData });
    });
    return toSkuDomain(row);
  }

  async updateSku(id: string, dto: UpdatePlatformSkuDto): Promise<PlatformSku> {
    const existing = await this.requireSku(id);
    const data: Prisma.PlatformSkuUpdateInput = {};
    if (dto.family !== undefined) data.family = dto.family;
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.screenCount !== undefined) data.screenCount = dto.screenCount;
    if (dto.defaultDurationDays !== undefined) {
      data.defaultDurationDays = dto.defaultDurationDays;
    }
    if (dto.isActive !== undefined) data.isActive = dto.isActive;
    const row = await this.db.$transaction(async (tx) => {
      if (dto.name !== undefined || dto.family !== undefined) {
        const productData: Prisma.ProductUpdateInput = {};
        if (dto.name !== undefined) productData.name = dto.name;
        if (dto.family !== undefined) {
          productData.platform = financePlatformForFamily(dto.family);
        }
        await tx.product.update({
          where: { id: existing.productId },
          data: productData,
        });
      }
      return tx.platformSku.update({ where: { id }, data });
    });
    return toSkuDomain(row);
  }

  async listOffers(): Promise<PlatformOffer[]> {
    const rows = await this.db.platformOffer.findMany({
      include: offerInclude,
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toOfferDomain);
  }

  async createOffer(dto: CreatePlatformOfferDto): Promise<PlatformOffer> {
    await this.requireSku(dto.skuId);
    await this.requireSupplier(dto.supplierId);
    try {
      const row = await this.db.platformOffer.create({
        data: {
          referenceCostBs: dto.referenceCostBs,
          supplier: { connect: { id: dto.supplierId } },
          sku: { connect: { id: dto.skuId } },
        },
        include: offerInclude,
      });
      return toOfferDomain(row);
    } catch (error) {
      if (isUniqueConflict(error)) {
        throw new PlatformOfferConflictError();
      }
      throw error;
    }
  }

  async updateOffer(
    id: string,
    dto: UpdatePlatformOfferDto,
  ): Promise<PlatformOffer> {
    const existing = await this.db.platformOffer.findUnique({ where: { id } });
    if (!existing) {
      throw new PlatformOfferNotFoundError(id);
    }
    const data: Prisma.PlatformOfferUpdateInput = {};
    if (dto.referenceCostBs !== undefined) {
      data.referenceCostBs = dto.referenceCostBs;
    }
    if (dto.isActive !== undefined) data.isActive = dto.isActive;
    const row = await this.db.platformOffer.update({
      where: { id },
      data,
      include: offerInclude,
    });
    return toOfferDomain(row);
  }

  async createOrder(input: CreatePlatformOrderInput): Promise<PlatformOrder> {
    const sku = await this.requireSku(input.skuId);
    const supplier = await this.requireSupplier(input.supplierId);
    if (!sku.isActive || !supplier.isActive) {
      throw new PlatformInactiveCatalogError();
    }

    let customerId: string | null = null;
    let whatsapp = input.whatsapp ?? null;
    if (input.customerId !== undefined) {
      const customer = await this.db.customer.findUnique({
        where: { id: input.customerId },
      });
      if (!customer) {
        throw new PlatformCustomerNotFoundError(input.customerId);
      }
      customerId = customer.id;
      if (whatsapp == null && customer.whatsapp) {
        whatsapp = customer.whatsapp;
      }
    }

    const startsAt = parseDateOnly(input.startsAt);
    const durationDays = input.durationDays ?? sku.defaultDurationDays;
    const profit = input.salePriceBs - input.costBs;
    const claimId = randomUUID();

    try {
      const row = await this.db.$transaction(async (tx) => {
        const sale = await tx.sale.create({
          data: {
            productId: sku.productId,
            claimId,
            quantity: 1,
            unitCostPrice: input.costBs,
            unitSalePrice: input.salePriceBs,
            totalCost: input.costBs,
            totalRevenue: input.salePriceBs,
            profit,
            soldAt: noonUtcFromDateOnly(startsAt),
            notes: `Plataforma ${sku.name} vía ${supplier.name}`,
            ...(customerId ? { customerId } : {}),
          },
        });

        const orderData: Prisma.PlatformOrderCreateInput = {
          supplierTransactionRef: input.supplierTransactionRef,
          transactionSource: input.transactionSource,
          startsAt,
          durationDays,
          costBs: input.costBs,
          salePriceBs: input.salePriceBs,
          sku: { connect: { id: sku.id } },
          supplier: { connect: { id: supplier.id } },
          sale: { connect: { id: sale.id } },
          soldBy: { connect: { id: input.soldByUserId } },
        };
        if (customerId) {
          orderData.customer = { connect: { id: customerId } };
        }
        if (whatsapp) {
          orderData.whatsapp = whatsapp;
        }
        if (input.notes !== undefined) {
          orderData.notes = input.notes;
        }
        return tx.platformOrder.create({
          data: orderData,
          include: orderInclude,
        });
      });
      return toOrderDomain(row);
    } catch (error) {
      if (
        isUniqueConflict(error) &&
        uniqueTarget(error).includes('supplier_transaction_ref')
      ) {
        throw new PlatformTransactionConflictError();
      }
      throw error;
    }
  }

  async listOrders(
    query: ListPlatformOrdersQueryDto,
  ): Promise<PaginatedPlatformOrders> {
    const page = query.page;
    const pageSize = query.pageSize;
    const where: Prisma.PlatformOrderWhereInput = {};
    if (query.status) {
      where.status = query.status;
    }
    if (query.menu) {
      where.sku = { family: { in: [...familiesForMenu(query.menu)] } };
    }
    const q = query.q?.trim();
    if (q) {
      where.OR = [
        { supplierTransactionRef: { contains: q, mode: 'insensitive' } },
        { whatsapp: { contains: q, mode: 'insensitive' } },
        { customer: { name: { contains: q, mode: 'insensitive' } } },
        { sku: { name: { contains: q, mode: 'insensitive' } } },
        { supplier: { name: { contains: q, mode: 'insensitive' } } },
      ];
    }

    const [total, rows] = await this.db.$transaction([
      this.db.platformOrder.count({ where }),
      this.db.platformOrder.findMany({
        where,
        include: orderInclude,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return {
      items: rows.map(toOrderDomain),
      total,
      page,
      pageSize,
    };
  }

  async findOrder(id: string): Promise<PlatformOrder> {
    const row = await this.db.platformOrder.findUnique({
      where: { id },
      include: orderInclude,
    });
    if (!row) {
      throw new PlatformOrderNotFoundError(id);
    }
    return toOrderDomain(row);
  }

  async updateOrder(
    id: string,
    dto: UpdatePlatformOrderDto,
  ): Promise<PlatformOrder> {
    const existing = await this.db.platformOrder.findUnique({
      where: { id },
      include: orderInclude,
    });
    if (!existing) {
      throw new PlatformOrderNotFoundError(id);
    }
    const data: Prisma.PlatformOrderUpdateInput = {};
    if (dto.supplierTransactionRef !== undefined) {
      data.supplierTransactionRef = dto.supplierTransactionRef;
    }
    if (dto.startsAt !== undefined) {
      data.startsAt = parseDateOnly(dto.startsAt);
    }
    if (dto.durationDays !== undefined) {
      data.durationDays = dto.durationDays;
    }
    if (dto.whatsapp !== undefined) {
      data.whatsapp = dto.whatsapp;
    }
    if (dto.notes !== undefined) {
      data.notes = dto.notes;
    }
    if (dto.status !== undefined) {
      data.status = dto.status;
    }

    const nextCostBs = dto.costBs ?? Number(existing.costBs);
    const nextSalePriceBs = dto.salePriceBs ?? Number(existing.salePriceBs);
    if (dto.costBs !== undefined) data.costBs = nextCostBs;
    if (dto.salePriceBs !== undefined) data.salePriceBs = nextSalePriceBs;

    const row = await this.db.$transaction(async (tx) => {
      if (dto.salePriceBs !== undefined || dto.costBs !== undefined) {
        await tx.sale.update({
          where: { id: existing.saleId },
          data: {
            unitCostPrice: nextCostBs,
            unitSalePrice: nextSalePriceBs,
            totalCost: nextCostBs,
            totalRevenue: nextSalePriceBs,
            profit: nextSalePriceBs - nextCostBs,
          },
        });
      }
      return tx.platformOrder.update({
        where: { id },
        data,
        include: orderInclude,
      });
    });
    return toOrderDomain(row);
  }

  async deleteOrder(id: string): Promise<void> {
    const existing = await this.db.platformOrder.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new PlatformOrderNotFoundError(id);
    }
    await this.db.$transaction(async (tx) => {
      await tx.platformOrder.delete({
        where: { id },
      });
      await tx.sale.delete({
        where: { id: existing.saleId },
      });
      if (existing.refundExpenseId) {
        await tx.expense.delete({
          where: { id: existing.refundExpenseId },
        });
      }
    });
  }

  async failOrder(id: string): Promise<PlatformOrder> {
    const existing = await this.findOrder(id);
    if (existing.status === PLATFORM_ORDER_STATUSES.REFUNDED) {
      throw new PlatformCannotFailError();
    }
    if (existing.status === PLATFORM_ORDER_STATUSES.FAILED) {
      return existing;
    }
    const row = await this.db.platformOrder.update({
      where: { id },
      data: { status: PLATFORM_ORDER_STATUSES.FAILED },
      include: orderInclude,
    });
    return toOrderDomain(row);
  }

  async refundOrder(input: RefundPlatformOrderInput): Promise<PlatformOrder> {
    try {
      const row = await this.db.$transaction(async (tx) => {
        const existing = await tx.platformOrder.findUnique({
          where: { id: input.id },
          include: orderInclude,
        });
        if (!existing) {
          throw new PlatformOrderNotFoundError(input.id);
        }
        if (
          existing.status === PLATFORM_ORDER_STATUSES.REFUNDED ||
          existing.refundExpenseId
        ) {
          throw new PlatformAlreadyRefundedError();
        }

        let refundExpenseId: string | undefined;
        if (input.refundBs > 0) {
          const expense = await tx.expense.create({
            data: {
              description: input.description.slice(0, 250),
              category: EXPENSE_CATEGORIES.REFUND,
              amount: input.refundBs,
              platform: input.platform,
              expenseDate: noonUtcFromDateOnly(input.asOf),
            },
          });
          refundExpenseId = expense.id;
        }

        const data: Prisma.PlatformOrderUpdateInput = {
          status: PLATFORM_ORDER_STATUSES.REFUNDED,
          refundAsOf: input.asOf,
        };
        if (refundExpenseId) {
          data.refundExpense = { connect: { id: refundExpenseId } };
        }
        return tx.platformOrder.update({
          where: { id: input.id },
          data,
          include: orderInclude,
        });
      });
      return toOrderDomain(row);
    } catch (error) {
      if (isUniqueConflict(error)) {
        throw new PlatformAlreadyRefundedError();
      }
      throw error;
    }
  }

  private async requireSupplier(id: string): Promise<PlatformSupplier> {
    const row = await this.db.platformSupplier.findUnique({ where: { id } });
    if (!row) {
      throw new PlatformSupplierNotFoundError(id);
    }
    return toSupplierDomain(row);
  }

  private async requireSku(id: string): Promise<PlatformSku> {
    const row = await this.db.platformSku.findUnique({ where: { id } });
    if (!row) {
      throw new PlatformSkuNotFoundError(id);
    }
    return toSkuDomain(row);
  }
}
