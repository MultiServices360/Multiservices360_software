import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

import { PostgresqlService } from '../../../../core/database';
import {
  GamingProductRepository,
  type CreateProductInput,
  type ProductSummary,
} from '../../domain/repositories/gaming-product.repository';
import { toProductSummary } from './gaming-prisma.mapper';

@Injectable()
export class PrismaGamingProductRepository extends GamingProductRepository {
  constructor(private readonly db: PostgresqlService) {
    super();
  }

  async findActiveById(id: string): Promise<ProductSummary | null> {
    const row = await this.db.product.findUnique({ where: { id } });
    if (!row || !row.isActive) {
      return null;
    }
    return toProductSummary(row);
  }

  async listGamingProducts(): Promise<ProductSummary[]> {
    const rows = await this.db.product.findMany({
      where: { category: 'GAMING', isActive: true },
      orderBy: { name: 'asc' },
    });
    return rows.map((row) => toProductSummary(row));
  }

  async createGamingProduct(
    input: CreateProductInput,
  ): Promise<ProductSummary> {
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

    return toProductSummary(row);
  }
}
