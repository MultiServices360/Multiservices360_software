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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Inicio</h1>
        <p className="mt-1 text-sm text-slate-600">
          Bienvenido, {user.name}. Operá desde el menú lateral.
        </p>
      </div>

      {pending ? (
        <div className="rounded border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          Tu correo todavía no está verificado. Revisá tu bandeja o usá
          &quot;Mensaje pendiente&quot; en el encabezado.
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {user.role === 'ADMIN' ? (
          <Link
            to="/app/staff"
            className="rounded border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-400"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Staff activos
            </p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">
              {activeStaff ?? '…'}
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Gestionar operadores y admins
            </p>
          </Link>
        ) : null}

        <Link
          to="/app/pgsharp"
          className="rounded border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-400"
        >
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Slots libres
          </p>
          <p className="mt-2 text-3xl font-semibold tabular-nums">
            {availableSlots ?? '…'}
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Cuentas por vencer (7d): {expiringSoon ?? '…'}
          </p>
        </Link>

        <div className="rounded border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Sesión
          </p>
          <p className="mt-2 text-lg font-semibold">{user.role}</p>
          <p className="mt-2 text-sm text-slate-600">
            {pending ? 'Correo pendiente' : 'Correo verificado'}
          </p>
        </div>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
