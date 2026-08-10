import { Injectable } from '@nestjs/common';
import { EXPIRING_SOON_DAYS, type RenewalsBoardQueryDto } from '@ms360/shared';

import { GamingAccount } from '../../domain/entities/gaming-account.entity';
import { GamingReadRepository } from '../../domain/repositories/gaming-read.repository';

@Injectable()
export class ListRenewalsBoardUseCase {
  constructor(private readonly gamingReadRepository: GamingReadRepository) {}

  async execute(query: RenewalsBoardQueryDto): Promise<GamingAccount[]> {
    return this.gamingReadRepository.listRenewalsBoard(
      query.status,
      EXPIRING_SOON_DAYS,
      query.billingCycle,
    );
  }
}
