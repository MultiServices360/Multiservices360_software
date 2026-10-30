import {
  renewalNotificationResponseSchema,
  type RenewalNotificationResponseDto,
  type SendManualReminderDto,
} from '@ms360/shared';

import { apiFetch } from '../../../shared/api/client';
import { parseClient } from '../../../shared/lib/zod-client';

export async function notifyDeviceRenewal(
  deviceId: string,
  dto: SendManualReminderDto = {},
): Promise<RenewalNotificationResponseDto> {
  const json = await apiFetch(
    `/api/v1/notifications/devices/${deviceId}/notify-renewal`,
    {
      method: 'POST',
      body: JSON.stringify(dto),
    },
  );
  return parseClient(renewalNotificationResponseSchema, json);
}

export async function getDeviceNotificationStatus(
  deviceId: string,
): Promise<RenewalNotificationResponseDto | null> {
  const json = await apiFetch(
    `/api/v1/notifications/devices/${deviceId}/status`,
    {
      method: 'GET',
    },
  );
  if (!json) return null;
  return parseClient(renewalNotificationResponseSchema, json);
}
