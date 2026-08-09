import { Injectable } from '@nestjs/common';

import {
  GamingProductRepository,
  type CreateProductInput,
  type ProductSummary,
} from '../../domain/repositories/gaming-product.repository';

@Injectable()
export class CreateGamingProductUseCase {
  constructor(
    private readonly gamingProductRepository: GamingProductRepository,
  ) {}

  async execute(input: CreateProductInput): Promise<ProductSummary> {
    return this.gamingProductRepository.createGamingProduct(input);
  }
}
