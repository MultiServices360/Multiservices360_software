import { Injectable } from '@nestjs/common';
import { Prisma } from '@ms360/database';
import { randomUUID } from 'node:crypto';
import {
  computeTopUpCostBs,
  computeTopUpCostPerUnit,
  TOPUP_ORDER_STATUSES,
  TOPUP_PLATFORM,
  TOPUP_SKU_KINDS,
  TOPUP_SUPPLIER_KINDS,
  type CreateTopUpOfferDto,
  type CreateTopUpSkuDto,
  type CreateTopUpSupplierDto,
  type ListTopUpOrdersQueryDto,
  type UpdateTopUpOfferDto,
  type UpdateTopUpOrderDto,
  type UpdateTopUpSkuDto,
  type UpdateTopUpSupplierDto,
} from '@ms360/shared';

import { PostgresqlService } from '../../../../core/database';
import type { TopUpComparison } from '../../domain/entities/topup-comparison';
import { TopUpOffer } from '../../domain/entities/topup-offer.entity';
import { TopUpOrder } from '../../domain/entities/topup-order.entity';
import { TopUpSku } from '../../domain/entities/topup-sku.entity';
import { TopUpSupplier } from '../../domain/entities/topup-supplier.entity';
import {
  TopUpAlreadyCollectedError,
  TopUpCustomerNotFoundError,
  TopUpInactiveCatalogError,
  TopUpOfferConflictError,
  TopUpOfferNotFoundError,
  TopUpOrderClosedError,
  TopUpOrderNotFoundError,
  TopUpSkuNotFoundError,
  TopUpSupplierNotFoundError,
} from '../../domain/errors/topup.errors';
import {
  TopUpRepository,
  type CreateTopUpOrderInput,
  type PaginatedTopUpOrders,
} from '../../domain/repositories/topup.repository';
import {
  toOfferDomain,
  toOrderDomain,
  toSkuDomain,
  toSupplierDomain,
} from './prisma-topup.mapper';

const offerInclude = { supplier: true, sku: true } as const;
const orderInclude = { sku: true, supplier: true, sale: true } as const;

const SUGGESTED_SUPPLIERS: CreateTopUpSupplierDto[] = [
  { name: 'LootBar', kind: TOPUP_SUPPLIER_KINDS.MARKETPLACE },
  { name: 'GamesGo', kind: TOPUP_SUPPLIER_KINDS.MARKETPLACE },
  { name: 'Eldorado', kind: TOPUP_SUPPLIER_KINDS.MARKETPLACE },
  {
    name: 'Propio',
    kind: TOPUP_SUPPLIER_KINDS.SELF_OPERATED,
    regionCode: 'ID',
    notes:
      'Compra propia (sin intermediario). Ajustá región y costos cuando operes vos.',
  },
];

const SUGGESTED_SKUS: CreateTopUpSkuDto[] = [
  {
    kind: TOPUP_SKU_KINDS.POKECOINS,
    name: '100 PokéMonedas',
    baseUnits: 100,
    bonusUnits: 0,
    officialUsdHint: 0.99,
  },
  {
    kind: TOPUP_SKU_KINDS.POKECOINS,
    name: '550 PokéMonedas',
    baseUnits: 550,
    bonusUnits: 0,
    officialUsdHint: 4.99,
  },
  {
    kind: TOPUP_SKU_KINDS.POKECOINS,
    name: '1.200 PokéMonedas',
    baseUnits: 1200,
    bonusUnits: 0,
    officialUsdHint: 9.99,
  },
  {
    kind: TOPUP_SKU_KINDS.POKECOINS,
    name: '2.500 PokéMonedas',
    baseUnits: 2500,
    bonusUnits: 0,
    officialUsdHint: 19.99,
  },
  {
    kind: TOPUP_SKU_KINDS.POKECOINS,
    name: '5.200 PokéMonedas',
    baseUnits: 5200,
    bonusUnits: 0,
    officialUsdHint: 39.99,
  },
  {
    kind: TOPUP_SKU_KINDS.POKECOINS,
    name: '14.500 PokéMonedas',
    baseUnits: 14500,
    bonusUnits: 0,
    officialUsdHint: 99.99,
  },
  {
    kind: TOPUP_SKU_KINDS.EVENT_TICKET,
    name: 'Ticket de evento',
    baseUnits: 1,
    bonusUnits: 0,
    officialUsdHint: 4.99,
  },
  {
    kind: TOPUP_SKU_KINDS.BATTLE_PASS,
    name: 'Pase de batalla',
    baseUnits: 1,
    bonusUnits: 0,
  },
  {
    kind: TOPUP_SKU_KINDS.POKEMON_STORAGE,
    name: 'Almacenamiento Pokémon',
    baseUnits: 1,
    bonusUnits: 0,
  },
  {
    kind: TOPUP_SKU_KINDS.ITEM_BAG,
    name: 'Almacenamiento de bolsa',
    baseUnits: 1,
    bonusUnits: 0,
  },
];

@Injectable()
export class PrismaTopUpRepository extends TopUpRepository {
  constructor(private readonly db: PostgresqlService) {
    super();
  }

  async listSuppliers(): Promise<TopUpSupplier[]> {
    const rows = await this.db.topUpSupplier.findMany({
      orderBy: [{ kind: 'asc' }, { name: 'asc' }],
    });
    return rows.map(toSupplierDomain);
  }

  async createSupplier(dto: CreateTopUpSupplierDto): Promise<TopUpSupplier> {
    const data: Prisma.TopUpSupplierCreateInput = {
      name: dto.name,
      kind: dto.kind,
    };
    if (dto.regionCode !== undefined) {
      data.regionCode = dto.regionCode.toUpperCase();
    }
    if (dto.notes !== undefined) {
      data.notes = dto.notes;
    }
    const row = await this.db.topUpSupplier.create({ data });
    return toSupplierDomain(row);
  }

  async updateSupplier(
    id: string,
    dto: UpdateTopUpSupplierDto,
  ): Promise<TopUpSupplier> {
    await this.requireSupplier(id);
    const data: Prisma.TopUpSupplierUpdateInput = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.kind !== undefined) data.kind = dto.kind;
    if (dto.regionCode !== undefined) {
      data.regionCode =
        dto.regionCode === null ? null : dto.regionCode.toUpperCase();
    }
    if (dto.notes !== undefined) data.notes = dto.notes;
    if (dto.isActive !== undefined) data.isActive = dto.isActive;
    const row = await this.db.topUpSupplier.update({ where: { id }, data });
    return toSupplierDomain(row);
  }

  async listSkus(): Promise<TopUpSku[]> {
    const rows = await this.db.topUpSku.findMany({
      orderBy: [{ kind: 'asc' }, { baseUnits: 'asc' }, { name: 'asc' }],
    });
    return rows.map(toSkuDomain);
  }

  async createSku(dto: CreateTopUpSkuDto): Promise<TopUpSku> {
    const bonusUnits = dto.bonusUnits ?? 0;
    const row = await this.db.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          name: dto.name,
          category: 'TOPUP',
          platform: TOPUP_PLATFORM,
          costPrice: 0,
          salePrice: dto.officialUsdHint ?? 1,
        },
      });
      const skuData: Prisma.TopUpSkuCreateInput = {
        kind: dto.kind,
        name: dto.name,
        baseUnits: dto.baseUnits,
        bonusUnits,
        product: { connect: { id: product.id } },
      };
      if (dto.officialUsdHint !== undefined) {
        skuData.officialUsdHint = dto.officialUsdHint;
      }
      return tx.topUpSku.create({ data: skuData });
    });
    return toSkuDomain(row);
  }

  async updateSku(id: string, dto: UpdateTopUpSkuDto): Promise<TopUpSku> {
    const existing = await this.requireSku(id);
    const skuData: Prisma.TopUpSkuUpdateInput = {};
    const productData: Prisma.ProductUpdateInput = {};
    if (dto.kind !== undefined) skuData.kind = dto.kind;
    if (dto.name !== undefined) {
      skuData.name = dto.name;
      productData.name = dto.name;
    }
    if (dto.baseUnits !== undefined) skuData.baseUnits = dto.baseUnits;
    if (dto.bonusUnits !== undefined) skuData.bonusUnits = dto.bonusUnits;
    if (dto.officialUsdHint !== undefined) {
      skuData.officialUsdHint = dto.officialUsdHint;
    }
    if (dto.isActive !== undefined) {
      skuData.isActive = dto.isActive;
      productData.isActive = dto.isActive;
    }

    const row = await this.db.$transaction(async (tx) => {
      if (Object.keys(productData).length > 0) {
        await tx.product.update({
          where: { id: existing.productId },
          data: productData,
        });
      }
      return tx.topUpSku.update({ where: { id }, data: skuData });
    });
    return toSkuDomain(row);
  }

  async listOffers(): Promise<TopUpOffer[]> {
    const rows = await this.db.topUpOffer.findMany({
      include: offerInclude,
      orderBy: [{ sku: { name: 'asc' } }, { costUsd: 'asc' }],
    });
    return rows.map(toOfferDomain);
  }

  async createOffer(dto: CreateTopUpOfferDto): Promise<TopUpOffer> {
    await this.requireSupplier(dto.supplierId);
    await this.requireSku(dto.skuId);
    try {
      const row = await this.db.topUpOffer.create({
        data: {
          costUsd: dto.costUsd,
          supplier: { connect: { id: dto.supplierId } },
          sku: { connect: { id: dto.skuId } },
        },
        include: offerInclude,
      });
      return toOfferDomain(row);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new TopUpOfferConflictError();
      }
      throw error;
    }
  }

  async updateOffer(id: string, dto: UpdateTopUpOfferDto): Promise<TopUpOffer> {
    const existing = await this.db.topUpOffer.findUnique({
      where: { id },
      include: offerInclude,
    });
    if (!existing) {
      throw new TopUpOfferNotFoundError(id);
    }
    const data: Prisma.TopUpOfferUpdateInput = {};
    if (dto.costUsd !== undefined) data.costUsd = dto.costUsd;
    if (dto.isActive !== undefined) data.isActive = dto.isActive;
    const row = await this.db.topUpOffer.update({
      where: { id },
      data,
      include: offerInclude,
    });
    return toOfferDomain(row);
  }

  async createOrder(input: CreateTopUpOrderInput): Promise<TopUpOrder> {
    const sku = await this.requireSku(input.skuId);
    const supplier = await this.requireSupplier(input.supplierId);
    if (!sku.isActive || !supplier.isActive) {
      throw new TopUpInactiveCatalogError();
    }

    const status = input.delivered
      ? TOPUP_ORDER_STATUSES.DELIVERED
      : TOPUP_ORDER_STATUSES.PENDING;
    const noteParts = [
      `Top-up ${sku.name} vía ${supplier.name}`,
      input.trainerNickname ? `entrenador ${input.trainerNickname}` : null,
    ].filter((part): part is string => part != null);

    if (input.customerId !== undefined) {
      const customer = await this.db.customer.findUnique({
        where: { id: input.customerId },
      });
      if (!customer) {
        throw new TopUpCustomerNotFoundError();
      }
    }

    const row = await this.db.$transaction(async (tx) => {
      let saleId: string | undefined;
      if (input.paid) {
        const sale = await tx.sale.create({
          data: {
            productId: sku.productId,
            claimId: randomUUID(),
            quantity: 1,
            unitCostPrice: input.costBs,
            unitSalePrice: input.salePriceBs,
            totalCost: input.costBs,
            totalRevenue: input.salePriceBs,
            profit: input.salePriceBs - input.costBs,
            notes: noteParts.join(' · '),
            ...(input.customerId !== undefined
              ? { customerId: input.customerId }
              : {}),
          },
        });
        saleId = sale.id;
      }

      const orderData: Prisma.TopUpOrderCreateInput = {
        customerWhatsapp: input.customerWhatsapp,
        costUsd: input.costUsd,
        fxRateBs: input.fxRateBs,
        costBs: input.costBs,
        salePriceBs: input.salePriceBs,
        status,
        sku: { connect: { id: sku.id } },
        supplier: { connect: { id: supplier.id } },
        soldBy: { connect: { id: input.soldByUserId } },
      };
      if (saleId !== undefined) {
        orderData.sale = { connect: { id: saleId } };
      }
      if (input.customerId !== undefined) {
        orderData.customer = { connect: { id: input.customerId } };
      }
      if (input.trainerNickname !== undefined) {
        orderData.trainerNickname = input.trainerNickname;
      }
      if (input.ptcUsername !== undefined) {
        orderData.ptcUsername = input.ptcUsername;
      }
      if (input.paymentLabel !== undefined) {
        orderData.paymentLabel = input.paymentLabel;
      }
      if (input.notes !== undefined) {
        orderData.notes = input.notes;
      }

      return tx.topUpOrder.create({
        data: orderData,
        include: orderInclude,
      });
    });

    return toOrderDomain(row);
  }

  async collectOrder(id: string): Promise<TopUpOrder> {
    const existing = await this.db.topUpOrder.findUnique({
      where: { id },
      include: orderInclude,
    });
    if (!existing) {
      throw new TopUpOrderNotFoundError();
    }
    if (existing.saleId) {
      throw new TopUpAlreadyCollectedError();
    }
    if (existing.status === TOPUP_ORDER_STATUSES.FAILED) {
      throw new TopUpOrderClosedError();
    }

    const costBs = Number(existing.costBs);
    const salePriceBs = Number(existing.salePriceBs);
    const row = await this.db.$transaction(async (tx) => {
      const sale = await tx.sale.create({
        data: {
          productId: existing.sku.productId,
          claimId: randomUUID(),
          quantity: 1,
          unitCostPrice: costBs,
          unitSalePrice: salePriceBs,
          totalCost: costBs,
          totalRevenue: salePriceBs,
          profit: salePriceBs - costBs,
          notes: `Top-up ${existing.sku.name} vía ${existing.supplier.name}`,
          ...(existing.customerId !== null
            ? { customerId: existing.customerId }
            : {}),
        },
      });
      return tx.topUpOrder.update({
        where: { id },
        data: { sale: { connect: { id: sale.id } } },
        include: orderInclude,
      });
    });
    return toOrderDomain(row);
  }

  async deliverOrder(id: string): Promise<TopUpOrder> {
    const existing = await this.db.topUpOrder.findUnique({ where: { id } });
    if (!existing) {
      throw new TopUpOrderNotFoundError();
    }
    if (existing.status === TOPUP_ORDER_STATUSES.FAILED) {
      throw new TopUpOrderClosedError();
    }
    const row = await this.db.topUpOrder.update({
      where: { id },
      data: { status: TOPUP_ORDER_STATUSES.DELIVERED },
      include: orderInclude,
    });
    return toOrderDomain(row);
  }

  async findOrderById(id: string): Promise<TopUpOrder | null> {
    const row = await this.db.topUpOrder.findUnique({
      where: { id },
      include: orderInclude,
    });
    return row ? toOrderDomain(row) : null;
  }

  async updateOrder(id: string, dto: UpdateTopUpOrderDto): Promise<TopUpOrder> {
    const existing = await this.db.topUpOrder.findUnique({
      where: { id },
      include: orderInclude,
    });
    if (!existing) {
      throw new TopUpOrderNotFoundError();
    }
    const data: Prisma.TopUpOrderUpdateInput = {};
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.customerWhatsapp !== undefined) {
      data.customerWhatsapp = dto.customerWhatsapp;
    }
    if (dto.trainerNickname !== undefined) {
      data.trainerNickname = dto.trainerNickname;
    }
    if (dto.ptcUsername !== undefined) data.ptcUsername = dto.ptcUsername;
    if (dto.paymentLabel !== undefined) data.paymentLabel = dto.paymentLabel;
    if (dto.notes !== undefined) data.notes = dto.notes;

    const nextCostUsd = dto.costUsd ?? Number(existing.costUsd);
    const nextFxRate = dto.fxRateBs ?? Number(existing.fxRateBs);
    const nextSalePriceBs = dto.salePriceBs ?? Number(existing.salePriceBs);
    const nextCostBs = Number((nextCostUsd * nextFxRate).toFixed(2));

    if (dto.costUsd !== undefined) data.costUsd = nextCostUsd;
    if (dto.fxRateBs !== undefined) data.fxRateBs = nextFxRate;
    if (dto.salePriceBs !== undefined) data.salePriceBs = nextSalePriceBs;
    if (dto.costUsd !== undefined || dto.fxRateBs !== undefined) {
      data.costBs = nextCostBs;
    }

    const row = await this.db.$transaction(async (tx) => {
      if (
        existing.saleId &&
        (dto.salePriceBs !== undefined ||
          dto.costUsd !== undefined ||
          dto.fxRateBs !== undefined)
      ) {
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
      return tx.topUpOrder.update({
        where: { id },
        data,
        include: orderInclude,
      });
    });
    return toOrderDomain(row);
  }

  async deleteOrder(id: string): Promise<void> {
    const existing = await this.db.topUpOrder.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new TopUpOrderNotFoundError();
    }
    await this.db.$transaction(async (tx) => {
      await tx.topUpOrder.delete({
        where: { id },
      });
      if (existing.saleId) {
        await tx.sale.delete({
          where: { id: existing.saleId },
        });
      }
    });
  }

  async failOrder(id: string): Promise<TopUpOrder> {
    const existing = await this.db.topUpOrder.findUnique({ where: { id } });
    if (!existing) {
      throw new TopUpOrderNotFoundError();
    }
    if (existing.saleId) {
      throw new TopUpAlreadyCollectedError();
    }
    const row = await this.db.topUpOrder.update({
      where: { id },
      data: { status: TOPUP_ORDER_STATUSES.FAILED },
      include: orderInclude,
    });
    return toOrderDomain(row);
  }

  async listOrders(
    query: ListTopUpOrdersQueryDto,
  ): Promise<PaginatedTopUpOrders> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 12;
    const where: Prisma.TopUpOrderWhereInput = {};
    if (query.payment === 'unpaid') {
      where.saleId = null;
      where.status = { not: TOPUP_ORDER_STATUSES.FAILED };
    } else if (query.payment === 'paid') {
      where.saleId = { not: null };
    } else if (query.payment === 'failed') {
      where.status = TOPUP_ORDER_STATUSES.FAILED;
    } else if (query.status) {
      where.status = query.status;
    }
    const q = query.q?.trim();
    if (q) {
      where.OR = [
        { customerWhatsapp: { contains: q, mode: 'insensitive' } },
        { trainerNickname: { contains: q, mode: 'insensitive' } },
        { ptcUsername: { contains: q, mode: 'insensitive' } },
        { sku: { name: { contains: q, mode: 'insensitive' } } },
        { supplier: { name: { contains: q, mode: 'insensitive' } } },
      ];
    }

    const [total, rows] = await this.db.$transaction([
      this.db.topUpOrder.count({ where }),
      this.db.topUpOrder.findMany({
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

  async getComparison(skuId?: string): Promise<TopUpComparison> {
    const settings = await this.db.appSettings.findUnique({
      where: { id: 1 },
    });
    const fxRateBs = Number(settings?.usdBolivianoRate ?? 0);

    const skuWhere: Prisma.TopUpSkuWhereInput = { isActive: true };
    if (skuId) {
      skuWhere.id = skuId;
    }

    const skus = await this.db.topUpSku.findMany({
      where: skuWhere,
      include: {
        offers: {
          where: { isActive: true, supplier: { isActive: true } },
          include: { supplier: true },
        },
      },
      orderBy: [{ kind: 'asc' }, { baseUnits: 'asc' }, { name: 'asc' }],
    });

    const rows = skus.map((sku) => {
      const sorted = [...sku.offers].sort(
        (a, b) => Number(a.costUsd) - Number(b.costUsd),
      );
      const cheapest = sorted[0] ? Number(sorted[0].costUsd) : null;
      return {
        skuId: sku.id,
        skuName: sku.name,
        skuKind: sku.kind,
        baseUnits: sku.baseUnits,
        bonusUnits: sku.bonusUnits,
        officialUsdHint:
          sku.officialUsdHint == null ? null : Number(sku.officialUsdHint),
        fxRateBs,
        offers: sorted.map((offer) => {
          const costUsd = Number(offer.costUsd);
          return {
            offerId: offer.id,
            supplierId: offer.supplierId,
            supplierName: offer.supplier.name,
            supplierKind: offer.supplier.kind,
            regionCode: offer.supplier.regionCode,
            costUsd,
            costBs: computeTopUpCostBs(costUsd, fxRateBs),
            costPerUnitUsd: computeTopUpCostPerUnit(
              costUsd,
              sku.baseUnits,
              sku.bonusUnits,
            ),
            isCheapest: cheapest != null && costUsd === cheapest,
          };
        }),
      };
    });

    return { fxRateBs, rows };
  }

  async seedSuggestedCatalog(): Promise<{
    suppliersCreated: number;
    skusCreated: number;
  }> {
    let suppliersCreated = 0;
    let skusCreated = 0;

    await this.db.$transaction(async (tx) => {
      for (const dto of SUGGESTED_SUPPLIERS) {
        const existing = await tx.topUpSupplier.findFirst({
          where: { name: dto.name },
        });
        if (existing) {
          continue;
        }
        const data: Prisma.TopUpSupplierCreateInput = {
          name: dto.name,
          kind: dto.kind,
        };
        if (dto.regionCode !== undefined) {
          data.regionCode = dto.regionCode.toUpperCase();
        }
        if (dto.notes !== undefined) {
          data.notes = dto.notes;
        }
        await tx.topUpSupplier.create({ data });
        suppliersCreated += 1;
      }

      for (const dto of SUGGESTED_SKUS) {
        const existing = await tx.topUpSku.findFirst({
          where: { name: dto.name },
        });
        if (existing) {
          continue;
        }
        const product = await tx.product.create({
          data: {
            name: dto.name,
            category: 'TOPUP',
            platform: TOPUP_PLATFORM,
            costPrice: 0,
            salePrice: dto.officialUsdHint ?? 1,
          },
        });
        const skuData: Prisma.TopUpSkuCreateInput = {
          kind: dto.kind,
          name: dto.name,
          baseUnits: dto.baseUnits,
          bonusUnits: dto.bonusUnits ?? 0,
          product: { connect: { id: product.id } },
        };
        if (dto.officialUsdHint !== undefined) {
          skuData.officialUsdHint = dto.officialUsdHint;
        }
        await tx.topUpSku.create({ data: skuData });
        skusCreated += 1;
      }
    });

    return { suppliersCreated, skusCreated };
  }

  private async requireSupplier(id: string): Promise<TopUpSupplier> {
    const row = await this.db.topUpSupplier.findUnique({ where: { id } });
    if (!row) {
      throw new TopUpSupplierNotFoundError(id);
    }
    return toSupplierDomain(row);
  }

  private async requireSku(id: string): Promise<TopUpSku> {
    const row = await this.db.topUpSku.findUnique({ where: { id } });
    if (!row) {
      throw new TopUpSkuNotFoundError(id);
    }
    return toSkuDomain(row);
  }
}
