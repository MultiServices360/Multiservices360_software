import { Injectable } from '@nestjs/common';
import { EXPIRING_SOON_DAYS } from '@ms360/shared';

import {
  GamingReadRepository,
  type GamingMetrics,
} from '../../domain/repositories/gaming-read.repository';

@Injectable()
export class GetGamingMetricsUseCase {
  constructor(private readonly gamingReadRepository: GamingReadRepository) {}

  async execute(): Promise<GamingMetrics> {
    return this.gamingReadRepository.getMetrics(EXPIRING_SOON_DAYS);
  }
}
