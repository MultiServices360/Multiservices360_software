import { Injectable } from '@nestjs/common';

import { TopUpSupplier } from '../../domain/entities/topup-supplier.entity';
import { TopUpRepository } from '../../domain/repositories/topup.repository';

@Injectable()
export class ListTopUpSuppliersUseCase {
  constructor(private readonly topUpRepository: TopUpRepository) {}

  execute(): Promise<TopUpSupplier[]> {
    return this.topUpRepository.listSuppliers();
  }
}
