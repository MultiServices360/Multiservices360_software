import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { SendManualReminderDto } from '@ms360/shared';
import { notifyDeviceRenewal } from '../api/notifications-api';

export function useNotifyDeviceRenewal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      deviceId,
      dto,
    }: {
      deviceId: string;
      dto?: SendManualReminderDto;
    }) => notifyDeviceRenewal(deviceId, dto ?? {}),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['gaming-accounts'] });
      void queryClient.invalidateQueries({ queryKey: ['gaming-account'] });
    },
  });
}
