import { Injectable } from '@nestjs/common';

import { GamingAccount } from '../../domain/entities/gaming-account.entity';
import { GamingAccountRepository } from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class ListGamingAccountsUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
  ) {}

  async execute(): Promise<GamingAccount[]> {
    return this.gamingAccountRepository.findAll();
  }
}
