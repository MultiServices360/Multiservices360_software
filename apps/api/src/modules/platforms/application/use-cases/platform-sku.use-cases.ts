import { Injectable } from '@nestjs/common';
import type {
  CreatePlatformSkuDto,
  ListPlatformSkusQueryDto,
  UpdatePlatformSkuDto,
} from '@ms360/shared';

import { PlatformSku } from '../../domain/entities/platform-sku.entity';
import { PlatformRepository } from '../../domain/repositories/platform.repository';

@Injectable()
export class ListPlatformSkusUseCase {
  constructor(private readonly repository: PlatformRepository) {}

  execute(query: ListPlatformSkusQueryDto): Promise<PlatformSku[]> {
    return this.repository.listSkus(query);
  }
}

@Injectable()
export class CreatePlatformSkuUseCase {
  constructor(private readonly repository: PlatformRepository) {}

  execute(dto: CreatePlatformSkuDto): Promise<PlatformSku> {
    return this.repository.createSku(dto);
  }
}

@Injectable()
export class UpdatePlatformSkuUseCase {
  constructor(private readonly repository: PlatformRepository) {}

  execute(id: string, dto: UpdatePlatformSkuDto): Promise<PlatformSku> {
    return this.repository.updateSku(id, dto);
  }
}
