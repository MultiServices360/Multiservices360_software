import { Injectable } from '@nestjs/common';
import type {
  CreatePlatformSupplierDto,
  UpdatePlatformSupplierDto,
} from '@ms360/shared';

import { PlatformSupplier } from '../../domain/entities/platform-supplier.entity';
import { PlatformRepository } from '../../domain/repositories/platform.repository';

@Injectable()
export class ListPlatformSuppliersUseCase {
  constructor(private readonly repository: PlatformRepository) {}

  execute(): Promise<PlatformSupplier[]> {
    return this.repository.listSuppliers();
  }
}

@Injectable()
export class CreatePlatformSupplierUseCase {
  constructor(private readonly repository: PlatformRepository) {}

  execute(dto: CreatePlatformSupplierDto): Promise<PlatformSupplier> {
    return this.repository.createSupplier(dto);
  }
}

@Injectable()
export class UpdatePlatformSupplierUseCase {
  constructor(private readonly repository: PlatformRepository) {}

  execute(
    id: string,
    dto: UpdatePlatformSupplierDto,
  ): Promise<PlatformSupplier> {
    return this.repository.updateSupplier(id, dto);
  }
}
