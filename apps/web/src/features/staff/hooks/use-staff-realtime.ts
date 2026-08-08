import { useEffect } from 'react';
import { io } from 'socket.io-client';

/**
 * Staff-room events: when any member verifies email, admins update the list.
 */
export function useStaffRealtime(handlers: {
  onEmailVerified?: (userId: string) => void;
}) {
  const { onEmailVerified } = handlers;

  useEffect(() => {
    const socket = io('/realtime', {
      withCredentials: true,
      path: '/socket.io',
      transports: ['websocket', 'polling'],
    });

    socket.on('staff.email.verified', (payload: { userId?: string }) => {
      if (payload?.userId) onEmailVerified?.(payload.userId);
    });

    return () => {
      socket.disconnect();
    };
  }, [onEmailVerified]);
}
