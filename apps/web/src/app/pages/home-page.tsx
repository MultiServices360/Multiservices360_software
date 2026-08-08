import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { useAuthStore } from '../../features/auth/store/auth-store';
import { fetchGamingMetrics } from '../../features/pgsharp/api/pgsharp-api';
import { listStaff } from '../../features/staff/api/staff-api';
import { ApiError } from '../../shared/api/client';

export function HomePage() {
  const user = useAuthStore((s) => s.user);
  const [activeStaff, setActiveStaff] = useState<number | null>(null);
  const [availableSlots, setAvailableSlots] = useState<number | null>(null);
  const [expiringSoon, setExpiringSoon] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const metrics = await fetchGamingMetrics();
        if (!cancelled) {
          setAvailableSlots(metrics.availableSlots);
          setExpiringSoon(metrics.accountsExpiringSoon);
        }
        if (user?.role === 'ADMIN') {
          const staff = await listStaff();
          if (!cancelled) {
            setActiveStaff(staff.filter((s) => s.isActive).length);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : 'No se pudieron cargar las métricas',
          );
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user?.role]);

  if (!user) return null;

  const pending = !user.isEmailVerified;
  const today = new Date().toLocaleDateString('es-BO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-fg">
          Panel de Control
        </h1>
        <p className="mt-1 text-sm text-fg-muted">
          Resumen general — {today}. Bienvenido, {user.name}.
        </p>
      </div>

      {pending ? (
        <div className="rounded-lg border border-amber-400/50 bg-amber-50 p-4 text-sm text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
          Tu correo todavía no está verificado. Revisá tu bandeja o usá
          &quot;Mensaje pendiente&quot; en el encabezado.
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {user.role === 'ADMIN' ? (
          <Link
            to="/app/staff"
            className="rounded-xl border border-border bg-surface p-4 shadow-sm transition hover:border-brand/40"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-fg-muted">
              Staff activos
            </p>
            <p className="mt-2 font-display text-3xl font-semibold tabular-nums text-fg">
              {activeStaff ?? '…'}
            </p>
            <p className="mt-2 text-sm text-fg-muted">
              Gestionar operadores y admins
            </p>
          </Link>
        ) : null}

        <Link
          to="/app/pgsharp"
          className="rounded-xl border border-border bg-surface p-4 shadow-sm transition hover:border-brand/40"
        >
          <p className="text-xs font-medium uppercase tracking-wide text-fg-muted">
            Slots libres
          </p>
          <p className="mt-2 font-display text-3xl font-semibold tabular-nums text-fg">
            {availableSlots ?? '…'}
          </p>
          <p className="mt-2 text-sm text-fg-muted">
            Cuentas por vencer (4d): {expiringSoon ?? '…'}
          </p>
        </Link>

        <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-fg-muted">
            Sesión
          </p>
          <p className="mt-2 font-display text-lg font-semibold text-fg">
            {user.role}
          </p>
          <p className="mt-2 text-sm text-fg-muted">
            {pending ? 'Correo pendiente' : 'Correo verificado'}
          </p>
        </div>
      </div>

      {error ? <p className="text-sm text-brand">{error}</p> : null}
    </div>
  );
}
