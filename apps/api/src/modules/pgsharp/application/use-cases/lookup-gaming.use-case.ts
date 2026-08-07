import { Injectable } from '@nestjs/common';
import type { GamingLookupQueryDto } from '@ms360/shared';

import { ClaimLookupNotFoundError } from '../../domain/errors/pgsharp.errors';
import {
  GamingAccountRepository,
  type LookupResult,
} from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class LookupGamingUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
  ) {}

  async execute(query: GamingLookupQueryDto): Promise<LookupResult> {
    const result = await this.gamingAccountRepository.lookup(query.q);
    if (!result) {
      throw new ClaimLookupNotFoundError(query.q);
    }
    return result;
  }
}
