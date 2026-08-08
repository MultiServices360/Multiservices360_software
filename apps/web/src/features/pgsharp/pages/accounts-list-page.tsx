import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { getErrorMessage } from '../../../shared/lib/zod-client';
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
          setError(getErrorMessage(err, 'No se pudieron cargar las cuentas'));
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[28px] font-semibold leading-none tracking-tight text-fg">
            PGSharp
          </h1>
          <p className="mt-1.5 text-sm text-fg-muted">
            Cuentas, keys y slots disponibles.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/app/pgsharp/renovaciones"
            className="rounded-lg border border-brand bg-surface px-3 py-2 text-sm font-medium text-fg hover:bg-brand-soft"
          >
            Renovaciones
          </Link>
          <Link
            to="/app/pgsharp/buscar"
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-fg hover:bg-surface-2"
          >
            Buscar
          </Link>
          <Link
            to="/app/pgsharp/nueva"
            className="rounded-lg bg-brand px-3.5 py-2 text-sm font-medium text-white hover:brightness-110"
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
              ['Por vencer (4d)', metrics.accountsExpiringSoon],
            ] as const
          ).map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl border border-border bg-surface px-4 py-3.5"
            >
              <p className="text-[11px] font-medium uppercase tracking-wider text-fg-muted">
                {label}
              </p>
              <p className="mt-1.5 font-display text-[28px] font-semibold leading-none tabular-nums text-fg">
                {value}
              </p>
            </div>
          ))}
        </div>
      ) : null}

      {error ? <p className="text-sm text-brand">{error}</p> : null}

      <section className="overflow-hidden rounded-xl border border-border bg-surface">
        {loading ? (
          <p className="p-4 text-sm text-fg-muted">Cargando…</p>
        ) : accounts.length === 0 ? (
          <p className="p-4 text-sm text-fg-muted">
            No hay cuentas todavía.{' '}
            <Link className="font-medium text-brand underline" to="/app/pgsharp/nueva">
              Crear la primera
            </Link>
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  {(
                    [
                      'KEY',
                      'EMAIL',
                      'VENCE',
                      'SLOTS LIBRES',
                    ] as const
                  ).map((heading) => (
                    <th
                      key={heading}
                      className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-fg-muted"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {accounts.map((account) => (
                  <tr
                    key={account.id}
                    className="border-b border-border last:border-0"
                  >
                    <td className="px-4 py-3 align-top">
                      <Link
                        className="font-mono text-xs font-medium text-fg underline decoration-fg/30 underline-offset-2 hover:text-brand"
                        to={`/app/pgsharp/${account.id}`}
                      >
                        {account.pgsharpKey}
                      </Link>
                      {account.hasEmptySlots ? (
                        <div className="mt-1 space-y-0.5">
                          <div className="text-xs font-medium text-amber-700 dark:text-amber-400">
                            Slot pendiente
                          </div>
                          <div className="text-xs tabular-nums text-fg-muted">
                            {account.availableSlots}
                          </div>
                        </div>
                      ) : account.groupLabel ? (
                        <div className="mt-1 text-xs text-fg-muted">
                          {account.groupLabel}
                        </div>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 align-top text-fg">
                      {account.email}
                    </td>
                    <td className="px-4 py-3 align-top tabular-nums text-fg">
                      {new Date(account.accountEndDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 align-top tabular-nums text-fg">
                      {account.availableSlots}/{account.maxDevices}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
