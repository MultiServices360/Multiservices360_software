import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UpdateAppSettingsDto } from '@ms360/shared';

import { getAppSettings, updateAppSettings } from '../api/settings-api';
import { settingsKeys } from './settings-keys';

export function useAppSettings(enabled = true) {
  return useQuery({
    queryKey: settingsKeys.detail(),
    queryFn: getAppSettings,
    enabled,
  });
}

export function useUpdateAppSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpdateAppSettingsDto) => updateAppSettings(dto),
    onSuccess: (data) => {
      queryClient.setQueryData(settingsKeys.detail(), data);
    },
  });
}
