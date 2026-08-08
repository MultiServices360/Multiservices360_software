import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  GAMING_BILLING_CYCLES,
  type GamingBillingCycle,
} from '@ms360/shared';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import {
  listRenewalsBoard,
  type GamingAccount,
  type RenewalsStatus,
} from '../api/pgsharp-api';

const TABS: { id: RenewalsStatus; label: string }[] = [
  { id: 'expiring', label: 'Por vencer (4d)' },
  { id: 'expired', label: 'Vencidas' },
  { id: 'active', label: 'Activas' },
];

function parsePlan(raw: string | null): GamingBillingCycle | undefined {
  if (raw === GAMING_BILLING_CYCLES.MONTHLY) return GAMING_BILLING_CYCLES.MONTHLY;
  if (raw === GAMING_BILLING_CYCLES.QUARTERLY) {
    return GAMING_BILLING_CYCLES.QUARTERLY;
  }
  return undefined;
}

export function RenewalsBoardPage() {
  const [params] = useSearchParams();
  const billingCycle = parsePlan(params.get('plan'));
  const [status, setStatus] = useState<RenewalsStatus>('expiring');
  const [accounts, setAccounts] = useState<GamingAccount[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoading(true);
      try {
        const rows = await listRenewalsBoard(status, billingCycle);
        if (!cancelled) {
          setAccounts(rows);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err, 'No se pudo cargar renovaciones'));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [status, billingCycle]);

  const planLabel =
    billingCycle === 'MONTHLY'
      ? ' · Mensual'
      : billingCycle === 'QUARTERLY'
        ? ' · Trimestral'
        : '';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link to="/app/pgsharp" className="text-sm font-medium text-brand">
            ← Planes
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            Renovaciones{planLabel}
          </h1>
          <p className="mt-1 text-sm text-fg-muted">
            {billingCycle
              ? 'Filtrado por el plan seleccionado. Keys por vencer, vencidas y activas.'
              : 'Todas las KEY (mensual y trimestral). Keys por vencer, vencidas y activas.'}
          </p>
        </div>
        <div className="flex gap-2 text-sm">
          <Link className="underline" to="/app/pgsharp/buscar">
            Buscar global
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatus(tab.id)}
            className={[
              'rounded px-3 py-1.5 text-sm',
              status === tab.id
                ? 'bg-slate-900 text-white'
                : 'border border-slate-300 bg-white',
            ].join(' ')}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <section className="overflow-hidden rounded border border-slate-200 bg-white">
        {loading ? (
          <p className="p-4 text-sm text-slate-600">Cargando…</p>
        ) : accounts.length === 0 ? (
          <p className="p-4 text-sm text-slate-600">No hay keys en este filtro.</p>
        ) : (
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2 font-medium">KEY</th>
                <th className="px-3 py-2 font-medium">Vence</th>
                <th className="px-3 py-2 font-medium">Slots</th>
                <th className="px-3 py-2 font-medium">Margen</th>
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
                      className="font-mono text-xs underline"
                      to={`/app/pgsharp/${account.id}`}
                    >
                      {account.pgsharpKey}
                    </Link>
                    {account.hasEmptySlots ? (
                      <div className="text-xs text-amber-700">
                        Slot pendiente de vender
                      </div>
                    ) : null}
                  </td>
                  <td className="px-3 py-2">
                    {new Date(account.accountEndDate).toLocaleDateString()}
                  </td>
                  <td className="px-3 py-2 tabular-nums">
                    {account.availableSlots}/{account.maxDevices} libres
                  </td>
                  <td className="px-3 py-2 tabular-nums">
                    {account.margin
                      ? `${account.margin.profit.toFixed(0)} Bs`
                      : '—'}
                    {account.margin?.underfunded ? (
                      <div className="text-xs text-amber-700">Bajo costo</div>
                    ) : null}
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
