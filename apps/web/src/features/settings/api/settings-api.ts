import {
  appSettingsSchema,
  updateAppSettingsSchema,
  type UpdateAppSettingsDto,
} from '@ms360/shared';

import { apiFetch } from '../../../shared/api/client';
import { parseClient } from '../../../shared/lib/zod-client';

export type AppSettings = {
  companyName: string | null;
  logoUrl: string | null;
  usdBolivianoRate: number;
  defaultKeyCostUsd: number;
  defaultSlotSalePriceBs: number;
  updatedAt: string;
};

function normalizeSettings(raw: unknown): AppSettings {
  const parsed = parseClient(appSettingsSchema, raw);
  return {
    companyName: parsed.companyName,
    logoUrl: parsed.logoUrl,
    usdBolivianoRate: parsed.usdBolivianoRate,
    defaultKeyCostUsd: parsed.defaultKeyCostUsd,
    defaultSlotSalePriceBs: parsed.defaultSlotSalePriceBs,
    updatedAt:
      typeof parsed.updatedAt === 'string'
        ? parsed.updatedAt
        : parsed.updatedAt.toISOString(),
  };
}

export async function getAppSettings(): Promise<AppSettings> {
  const raw = await apiFetch<unknown>('/settings');
  return normalizeSettings(raw);
}

export async function updateAppSettings(
  dto: UpdateAppSettingsDto,
): Promise<AppSettings> {
  const parsed = parseClient(updateAppSettingsSchema, dto);
  const raw = await apiFetch<unknown>('/settings', {
    method: 'PATCH',
    body: JSON.stringify(parsed),
  });
  return normalizeSettings(raw);
}
