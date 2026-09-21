import { Injectable } from '@nestjs/common';
import type { CreateTopUpSkuDto } from '@ms360/shared';

import { TopUpSku } from '../../domain/entities/topup-sku.entity';
import { TopUpRepository } from '../../domain/repositories/topup.repository';

@Injectable()
export class CreateTopUpSkuUseCase {
  constructor(private readonly topUpRepository: TopUpRepository) {}

  execute(dto: CreateTopUpSkuDto): Promise<TopUpSku> {
    const payload: CreateTopUpSkuDto = {
      kind: dto.kind,
      name: dto.name,
      baseUnits: dto.baseUnits,
      bonusUnits: dto.bonusUnits,
    };
    if (dto.officialUsdHint !== undefined) {
      payload.officialUsdHint = dto.officialUsdHint;
    }
    return this.topUpRepository.createSku(payload);
  }
}
