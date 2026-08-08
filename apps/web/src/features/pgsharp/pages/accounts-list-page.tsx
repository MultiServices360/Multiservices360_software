import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GAMING_BILLING_CYCLES,
  PGSHARP_KEY_COST_USD,
  type GamingBillingCycle,
} from '@ms360/shared';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import {
  listGamingAccounts,
  type GamingAccount,
} from '../api/pgsharp-api';

type AccountsListPageProps = {
  billingCycle: GamingBillingCycle;
};

function planMeta(cycle: GamingBillingCycle) {
  if (cycle === GAMING_BILLING_CYCLES.QUARTERLY) {
    return {
      title: 'Plan Trimestral',
      subtitle: `KEY PGSharp $${PGSHARP_KEY_COST_USD.QUARTERLY} USD · renovación +3 meses`,
      nuevaHref: '/app/pgsharp/nueva?plan=QUARTERLY',
      backHref: '/app/pgsharp',
    };
  }
  return {
    title: 'Plan Mensual',
    subtitle: `KEY PGSharp $${PGSHARP_KEY_COST_USD.MONTHLY} USD · renovación +1 mes`,
    nuevaHref: '/app/pgsharp/nueva?plan=MONTHLY',
    backHref: '/app/pgsharp',
  };
}

export function AccountsListPage({ billingCycle }: AccountsListPageProps) {
  const meta = planMeta(billingCycle);
  const [accounts, setAccounts] = useState<GamingAccount[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void (async () => {
      try {
        const list = await listGamingAccounts(billingCycle);
        if (!cancelled) setAccounts(list);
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
  }, [billingCycle]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return accounts;
    return accounts.filter((a) => {
      const hay = `${a.pgsharpKey} ${a.email} ${a.groupLabel ?? ''} ${a.accountId}`.toLowerCase();
      return hay.includes(q);
    });
  }, [accounts, query]);

  const freeSlots = accounts.reduce((s, a) => s + a.availableSlots, 0);
  const occupied = accounts.reduce(
    (s, a) => s + a.devices.filter((d) => d.status === 'OCCUPIED').length,
    0,
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link
            to={meta.backHref}
            className="text-sm font-medium text-brand hover:opacity-80"
          >
            ← Planes
          </Link>
          <h1 className="mt-2 font-display text-[28px] font-semibold leading-none tracking-tight text-fg">
            {meta.title}
          </h1>
          <p className="mt-1.5 text-sm text-fg-muted">{meta.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/app/pgsharp/renovaciones?plan=${billingCycle}`}
            className="rounded-lg border border-brand bg-surface px-3 py-2 text-sm font-medium text-fg hover:bg-brand-soft"
          >
            Renovaciones
          </Link>
          <Link
            to={meta.nuevaHref}
            className="rounded-lg bg-brand px-3.5 py-2 text-sm font-medium text-white hover:brightness-110"
          >
            Nueva KEY
          </Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {(
          [
            ['KEY activas', accounts.filter((a) => a.isActive).length],
            ['Slots libres', freeSlots],
            ['Slots ocupados', occupied],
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
              {loading ? '…' : value}
            </p>
          </div>
        ))}
      </div>

      <div className="relative">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Buscar KEY en ${billingCycle === 'MONTHLY' ? 'mensual' : 'trimestral'}…`}
          className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm outline-none focus:border-brand/40 focus:ring-2 focus:ring-brand/15"
        />
        <p className="mt-1.5 text-[12px] text-fg-muted">
          Búsqueda solo dentro de este plan (no mezcla con el otro ciclo).
        </p>
      </div>

      {error ? <p className="text-sm text-brand">{error}</p> : null}

      <section className="overflow-hidden rounded-xl border border-border bg-surface">
        {loading ? (
          <p className="p-4 text-sm text-fg-muted">Cargando…</p>
        ) : filtered.length === 0 ? (
          <p className="p-4 text-sm text-fg-muted">
            No hay cuentas en este plan.{' '}
            <Link className="font-medium text-brand underline" to={meta.nuevaHref}>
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
                      'Email',
                      'Slots',
                      'Vence',
                      'Costo Bs',
                    ] as const
                  ).map((h) => (
                    <th
                      key={h}
                      className="px-3 py-2.5 text-[11px] font-semibold tracking-wide text-fg-muted uppercase"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((account) => (
                  <tr
                    key={account.id}
                    className="border-b border-border/70 last:border-0 hover:bg-brand-soft/30"
                  >
                    <td className="px-3 py-3">
                      <Link
                        to={`/app/pgsharp/${account.id}`}
                        className="font-mono text-[12px] font-medium text-brand"
                      >
                        {account.pgsharpKey.slice(0, 18)}…
                      </Link>
                      {account.groupLabel ? (
                        <p className="text-[11px] text-fg-muted">
                          {account.groupLabel}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-3 py-3 text-fg">{account.email}</td>
                    <td className="px-3 py-3 tabular-nums text-fg">
                      {account.availableSlots}/{account.maxDevices}
                    </td>
                    <td className="px-3 py-3 tabular-nums text-fg">
                      {new Date(account.accountEndDate).toLocaleDateString(
                        'es-BO',
                      )}
                    </td>
                    <td className="px-3 py-3 tabular-nums text-fg">
                      {account.costPrice}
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
