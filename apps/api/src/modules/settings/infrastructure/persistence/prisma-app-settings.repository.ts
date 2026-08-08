import { Injectable } from '@nestjs/common';
import type { Prisma } from '@ms360/database';
import type { UpdateAppSettingsDto } from '@ms360/shared';

import { PostgresqlService } from '../../../../core/database';
import { AppSettings } from '../../domain/entities/app-settings.entity';
import { AppSettingsRepository } from '../../domain/repositories/app-settings.repository';

const SINGLETON_ID = 1;

const DEFAULTS = {
  usdBolivianoRate: 0,
  defaultKeyCostUsd: 5,
  defaultSlotSalePriceBs: 22,
} as const;

type PrismaAppSettings = Prisma.AppSettingsGetPayload<object>;

@Injectable()
export class PrismaAppSettingsRepository extends AppSettingsRepository {
  constructor(private readonly db: PostgresqlService) {
    super();
  }

  async getOrCreate(): Promise<AppSettings> {
    const row = await this.db.appSettings.upsert({
      where: { id: SINGLETON_ID },
      create: {
        id: SINGLETON_ID,
        ...DEFAULTS,
      },
      update: {},
    });
    return this.toDomain(row);
  }

  async update(dto: UpdateAppSettingsDto): Promise<AppSettings> {
    const createData: Prisma.AppSettingsCreateInput = {
      id: SINGLETON_ID,
      companyName: dto.companyName ?? null,
      logoUrl: dto.logoUrl ?? null,
      usdBolivianoRate: dto.usdBolivianoRate ?? DEFAULTS.usdBolivianoRate,
      defaultKeyCostUsd: dto.defaultKeyCostUsd ?? DEFAULTS.defaultKeyCostUsd,
      defaultSlotSalePriceBs:
        dto.defaultSlotSalePriceBs ?? DEFAULTS.defaultSlotSalePriceBs,
    };

    const updateData: Prisma.AppSettingsUpdateInput = {};
    if (dto.companyName !== undefined) updateData.companyName = dto.companyName;
    if (dto.logoUrl !== undefined) updateData.logoUrl = dto.logoUrl;
    if (dto.usdBolivianoRate !== undefined) {
      updateData.usdBolivianoRate = dto.usdBolivianoRate;
    }
    if (dto.defaultKeyCostUsd !== undefined) {
      updateData.defaultKeyCostUsd = dto.defaultKeyCostUsd;
    }
    if (dto.defaultSlotSalePriceBs !== undefined) {
      updateData.defaultSlotSalePriceBs = dto.defaultSlotSalePriceBs;
    }

    const row = await this.db.appSettings.upsert({
      where: { id: SINGLETON_ID },
      create: createData,
      update: updateData,
    });
    return this.toDomain(row);
  }

  private toDomain(row: PrismaAppSettings): AppSettings {
    return AppSettings.reconstitute({
      id: row.id,
      companyName: row.companyName,
      logoUrl: row.logoUrl,
      usdBolivianoRate: Number(row.usdBolivianoRate),
      defaultKeyCostUsd: Number(row.defaultKeyCostUsd),
      defaultSlotSalePriceBs: Number(row.defaultSlotSalePriceBs),
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }
}
