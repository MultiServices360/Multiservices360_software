import { Injectable } from '@nestjs/common';
import { EXPIRING_SOON_DAYS } from '@ms360/shared';

import {
  GamingAccountRepository,
  type GamingMetrics,
} from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class GetGamingMetricsUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
  ) {}

  async execute(): Promise<GamingMetrics> {
    return this.gamingAccountRepository.getMetrics(EXPIRING_SOON_DAYS);
  }
}
