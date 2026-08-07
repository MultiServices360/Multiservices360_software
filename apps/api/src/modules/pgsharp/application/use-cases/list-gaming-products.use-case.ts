import { Injectable } from '@nestjs/common';

import {
  GamingAccountRepository,
  type ProductSummary,
} from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class ListGamingProductsUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
  ) {}

  async execute(): Promise<ProductSummary[]> {
    return this.gamingAccountRepository.listGamingProducts();
  }
}
