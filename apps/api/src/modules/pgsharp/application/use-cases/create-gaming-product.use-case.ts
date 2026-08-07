import { Injectable } from '@nestjs/common';

import {
  GamingAccountRepository,
  type CreateProductInput,
  type ProductSummary,
} from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class CreateGamingProductUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
  ) {}

  async execute(input: CreateProductInput): Promise<ProductSummary> {
    return this.gamingAccountRepository.createGamingProduct(input);
  }
}
