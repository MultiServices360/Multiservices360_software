import type { AppSettings } from '../../domain/entities/app-settings.entity';

export class AppSettingsResponseMapper {
  static toResponse(settings: AppSettings) {
    return {
      companyName: settings.companyName,
      logoUrl: settings.logoUrl,
      usdBolivianoRate: settings.usdBolivianoRate,
      defaultKeyCostUsd: settings.defaultKeyCostUsd,
      defaultSlotSalePriceBs: settings.defaultSlotSalePriceBs,
      updatedAt: settings.updatedAt,
    };
  }
}
