import {
  updateAppSettingsSchema,
  type AppSettingsDto,
  type UpdateAppSettingsDto,
} from '@ms360/shared';

import { apiFetch } from '../../../shared/api/client';
import { parseClient } from '../../../shared/lib/zod-client';

export type AppSettings = AppSettingsDto;

export async function getAppSettings(): Promise<AppSettings> {
  return apiFetch<AppSettings>('/settings');
}

export async function updateAppSettings(
  dto: UpdateAppSettingsDto,
): Promise<AppSettings> {
  const parsed = parseClient(updateAppSettingsSchema, dto);
  return apiFetch<AppSettings>('/settings', {
    method: 'PATCH',
    body: JSON.stringify(parsed),
  });
}
