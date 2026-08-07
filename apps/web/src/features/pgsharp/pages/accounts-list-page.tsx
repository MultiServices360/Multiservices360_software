import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { ApiError } from '../../../shared/api/client';
import {
  fetchGamingMetrics,
  listGamingAccounts,
  type GamingAccount,
  type GamingMetrics,
} from '../api/pgsharp-api';

export function AccountsListPage() {
  const [accounts, setAccounts] = useState<GamingAccount[]>([]);
  const [metrics, setMetrics] = useState<GamingMetrics | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [list, stats] = await Promise.all([
          listGamingAccounts(),
          fetchGamingMetrics(),
        ]);
        if (!cancelled) {
          setAccounts(list);
          setMetrics(stats);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : 'No se pudieron cargar las cuentas',
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">PGSharp</h1>
          <p className="mt-1 text-sm text-slate-600">
            Cuentas, keys y slots disponibles.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/app/pgsharp/renovaciones"
            className="rounded border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            Renovaciones
          </Link>
          <Link
            to="/app/pgsharp/buscar"
            className="rounded border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            Buscar
          </Link>
          <Link
            to="/app/pgsharp/nueva"
            className="rounded bg-slate-900 px-3 py-2 text-sm text-white"
          >
            Nueva KEY
          </Link>
        </div>
      </div>

      {metrics ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              ['Slots libres', metrics.availableSlots],
              ['Slots ocupados', metrics.occupiedSlots],
              ['Cuentas activas', metrics.activeAccounts],
              ['Por vencer (7d)', metrics.accountsExpiringSoon],
            ] as const
          ).map(([label, value]) => (
            <div
              key={label}
              className="rounded border border-slate-200 bg-white p-4"
            >
              <p className="text-xs uppercase tracking-wide text-slate-500">
                {label}
              </p>
              <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
            </div>
          ))}
        </div>
      ) : null}

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <section className="overflow-hidden rounded border border-slate-200 bg-white">
        {loading ? (
          <p className="p-4 text-sm text-slate-600">Cargando…</p>
        ) : accounts.length === 0 ? (
          <p className="p-4 text-sm text-slate-600">
            No hay cuentas todavía.{' '}
            <Link className="underline" to="/app/pgsharp/nueva">
              Crear la primera
            </Link>
          </p>
        ) : (
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2 font-medium">KEY</th>
                <th className="px-3 py-2 font-medium">Email</th>
                <th className="px-3 py-2 font-medium">Vence</th>
                <th className="px-3 py-2 font-medium">Slots libres</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((account) => (
                <tr
                  key={account.id}
                  className="border-b border-slate-100 last:border-0"
                >
                  <td className="px-3 py-2">
                    <Link
                      className="font-mono text-xs font-medium underline"
                      to={`/app/pgsharp/${account.id}`}
                    >
                      {account.pgsharpKey}
                    </Link>
                    {account.hasEmptySlots ? (
                      <div className="text-xs text-amber-700">
                        Slot pendiente
                      </div>
                    ) : null}
                    {account.groupLabel ? (
                      <div className="text-xs text-slate-500">
                        {account.groupLabel}
                      </div>
                    ) : null}
                  </td>
                  <td className="px-3 py-2">{account.email}</td>
                  <td className="px-3 py-2">
                    {new Date(account.accountEndDate).toLocaleDateString()}
                  </td>
                  <td className="px-3 py-2 tabular-nums">
                    {account.availableSlots}/{account.maxDevices}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
