import { Injectable } from '@nestjs/common';

import { GamingAccount } from '../../domain/entities/gaming-account.entity';
import { GamingAccountNotFoundError } from '../../domain/errors/pgsharp.errors';
import { GamingAccountRepository } from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class GetGamingAccountUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
  ) {}

  async execute(id: string): Promise<GamingAccount> {
    const account = await this.gamingAccountRepository.findById(id);
    if (!account) {
      throw new GamingAccountNotFoundError(id);
    }
    return account;
  }
}
