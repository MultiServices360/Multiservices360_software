import { Injectable } from '@nestjs/common';

import {
  GamingProductRepository,
  type ProductSummary,
} from '../../domain/repositories/gaming-product.repository';

@Injectable()
export class ListGamingProductsUseCase {
  constructor(
    private readonly gamingProductRepository: GamingProductRepository,
  ) {}

  async execute(): Promise<ProductSummary[]> {
    return this.gamingProductRepository.listGamingProducts();
  }
}
