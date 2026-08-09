import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { io } from 'socket.io-client';

import { patchStaffEmailVerified } from './use-staff-queries';

/**
 * Staff-room events: when any member verifies email, admins update the list.
 */
export function useStaffRealtime() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket = io('/realtime', {
      withCredentials: true,
      path: '/socket.io',
      transports: ['websocket', 'polling'],
    });

    socket.on('staff.email.verified', (payload: { userId?: string }) => {
      if (payload?.userId) {
        patchStaffEmailVerified(queryClient, payload.userId);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [queryClient]);
}
