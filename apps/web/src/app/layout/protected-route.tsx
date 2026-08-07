import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

import { fetchCurrentStaff } from '../../features/auth/api/auth-api';
import { useAuthStore } from '../../features/auth/store/auth-store';
import { ApiError } from '../../shared/api/client';

/**
 * Always revalidates the session via GET /auth/me on mount.
 * Avoids stale Zustand user + expired access cookie showing fake "logged in" UI.
 */
export function ProtectedRoute() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [bootstrapping, setBootstrapping] = useState(true);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const me = await fetchCurrentStaff();
        if (!cancelled) setUser(me);
      } catch (err) {
        if (!cancelled) {
          if (!(err instanceof ApiError && err.status === 401)) {
            console.error(err);
          }
          setUser(null);
        }
      } finally {
        if (!cancelled) setBootstrapping(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [setUser]);

  if (bootstrapping) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16 text-sm text-slate-600">
        Cargando sesión…
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
