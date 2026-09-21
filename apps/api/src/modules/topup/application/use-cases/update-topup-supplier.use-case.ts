import { Injectable } from '@nestjs/common';
import type { UpdateTopUpSupplierDto } from '@ms360/shared';

import { TopUpSupplier } from '../../domain/entities/topup-supplier.entity';
import { TopUpRepository } from '../../domain/repositories/topup.repository';

@Injectable()
export class UpdateTopUpSupplierUseCase {
  constructor(private readonly topUpRepository: TopUpRepository) {}

  execute(id: string, dto: UpdateTopUpSupplierDto): Promise<TopUpSupplier> {
    const payload: UpdateTopUpSupplierDto = {};
    if (dto.name !== undefined) payload.name = dto.name;
    if (dto.kind !== undefined) payload.kind = dto.kind;
    if (dto.regionCode !== undefined) payload.regionCode = dto.regionCode;
    if (dto.notes !== undefined) payload.notes = dto.notes;
    if (dto.isActive !== undefined) payload.isActive = dto.isActive;
    return this.topUpRepository.updateSupplier(id, payload);
  }
}
