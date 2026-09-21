import { Injectable } from '@nestjs/common';
import type { CreateTopUpSupplierDto } from '@ms360/shared';

import { TopUpSupplier } from '../../domain/entities/topup-supplier.entity';
import { TopUpRepository } from '../../domain/repositories/topup.repository';

@Injectable()
export class CreateTopUpSupplierUseCase {
  constructor(private readonly topUpRepository: TopUpRepository) {}

  execute(dto: CreateTopUpSupplierDto): Promise<TopUpSupplier> {
    const payload: CreateTopUpSupplierDto = {
      name: dto.name,
      kind: dto.kind,
    };
    if (dto.regionCode !== undefined) {
      payload.regionCode = dto.regionCode;
    }
    if (dto.notes !== undefined) {
      payload.notes = dto.notes;
    }
    return this.topUpRepository.createSupplier(payload);
  }
}
