import { Injectable } from '@nestjs/common';
import type { UpdateTopUpSkuDto } from '@ms360/shared';

import { TopUpSku } from '../../domain/entities/topup-sku.entity';
import { TopUpRepository } from '../../domain/repositories/topup.repository';

@Injectable()
export class UpdateTopUpSkuUseCase {
  constructor(private readonly topUpRepository: TopUpRepository) {}

  execute(id: string, dto: UpdateTopUpSkuDto): Promise<TopUpSku> {
    const payload: UpdateTopUpSkuDto = {};
    if (dto.kind !== undefined) payload.kind = dto.kind;
    if (dto.name !== undefined) payload.name = dto.name;
    if (dto.baseUnits !== undefined) payload.baseUnits = dto.baseUnits;
    if (dto.bonusUnits !== undefined) payload.bonusUnits = dto.bonusUnits;
    if (dto.officialUsdHint !== undefined) {
      payload.officialUsdHint = dto.officialUsdHint;
    }
    if (dto.isActive !== undefined) payload.isActive = dto.isActive;
    return this.topUpRepository.updateSku(id, payload);
  }
}
