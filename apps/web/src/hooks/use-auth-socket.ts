import { useEffect } from 'react';
import { io } from 'socket.io-client';

import { useAuthStore } from '../stores/auth-store';

/**
 * Connects to /realtime when the user is logged in.
 * Hides the pending-verification icon on `email.verified`.
 */
export function useAuthSocket(enabled: boolean) {
  const markEmailVerified = useAuthStore((s) => s.markEmailVerified);

  useEffect(() => {
    if (!enabled) return;

    const socket = io('/realtime', {
      withCredentials: true,
      path: '/socket.io',
      transports: ['websocket', 'polling'],
    });

    socket.on('email.verified', () => {
      markEmailVerified();
    });

    return () => {
      socket.disconnect();
    };
  }, [enabled, markEmailVerified]);
}
