import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GAMING_BILLING_CYCLES,
  PGSHARP_KEY_COST_USD,
  type GamingBillingCycle,
} from '@ms360/shared';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { listGamingAccounts, type GamingAccount } from '../api/pgsharp-api';

type PlanCard = {
  cycle: GamingBillingCycle;
  title: string;
  priceLabel: string;
  href: string;
  features: string[];
  accent?: boolean;
};

const PLANS: PlanCard[] = [
  {
    cycle: GAMING_BILLING_CYCLES.MONTHLY,
    title: 'Mensual',
    priceLabel: `$${PGSHARP_KEY_COST_USD.MONTHLY} USD`,
    href: '/app/pgsharp/mensual',
    features: [
      'KEY PGSharp 1 mes',
      'Fecha compartida por cuenta',
      'Renovación +1 mes calendario',
    ],
  },
  {
    cycle: GAMING_BILLING_CYCLES.QUARTERLY,
    title: 'Trimestral',
    priceLabel: `$${PGSHARP_KEY_COST_USD.QUARTERLY} USD`,
    href: '/app/pgsharp/trimestral',
    features: [
      'KEY PGSharp 3 meses',
      'Fecha compartida por cuenta',
      'Renovación +3 meses calendario',
    ],
    accent: true,
  },
];

function IconBox({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4.5 8.5 12 4.5l7.5 4v7l-7.5 4-7.5-4v-7Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M12 12.5v7M4.5 8.5 12 12.5l7.5-4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PlansHubPage() {
  const [accounts, setAccounts] = useState<GamingAccount[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const list = await listGamingAccounts();
        if (!cancelled) setAccounts(list);
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err, 'No se pudieron cargar los planes'));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function countFor(cycle: GamingBillingCycle) {
    return accounts.filter((a) => a.billingCycle === cycle && a.isActive).length;
  }

  function occupiedFor(cycle: GamingBillingCycle) {
    return accounts
      .filter((a) => a.billingCycle === cycle)
      .reduce(
        (sum, a) => sum + a.devices.filter((d) => d.status === 'OCCUPIED').length,
        0,
      );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[2rem] font-semibold tracking-tight text-fg">
            Plataforma PGSharp
          </h1>
          <p className="mt-1 text-sm text-fg-muted">
            Gestión de planes, licencias y estado del servicio
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/app/pgsharp/renovaciones"
            className="rounded-xl border border-border bg-surface px-3.5 py-2 text-sm font-medium text-fg hover:border-brand/40"
          >
            Renovaciones
          </Link>
          <Link
            to="/app/pgsharp/buscar"
            className="rounded-xl border border-border bg-surface px-3.5 py-2 text-sm font-medium text-fg hover:border-brand/40"
          >
            Buscar (global)
          </Link>
        </div>
      </div>

      {error ? <p className="text-sm text-brand">{error}</p> : null}

      <div className="grid gap-4 lg:grid-cols-2">
        {PLANS.map((plan) => {
          const keys = loading ? null : countFor(plan.cycle);
          const users = loading ? null : occupiedFor(plan.cycle);

          return (
            <article
              key={plan.cycle}
              className={[
                'flex flex-col rounded-2xl border bg-surface p-6 shadow-[0_8px_24px_rgba(40,10,10,0.05)]',
                plan.accent
                  ? 'border-brand/30 ring-1 ring-brand/10'
                  : 'border-border/80',
              ].join(' ')}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <IconBox className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-display text-xl font-semibold text-fg">
                {plan.title}
              </h2>
              <p
                className={[
                  'mt-2 font-display text-3xl font-semibold tabular-nums',
                  plan.accent ? 'text-brand' : 'text-fg',
                ].join(' ')}
              >
                {plan.priceLabel}
              </p>
              <p className="mt-1 text-sm text-fg-muted">
                {users == null ? '…' : users} usuarios activos ·{' '}
                {keys == null ? '…' : keys} KEY
              </p>

              <ul className="mt-5 flex-1 space-y-2 text-sm text-fg">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <span className="mt-0.5 text-brand" aria-hidden>
                      ✓
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                to={plan.href}
                className={[
                  'mt-6 inline-flex items-center justify-center rounded-xl border px-4 py-2.5 text-sm font-semibold transition',
                  plan.accent
                    ? 'border-brand bg-brand text-white hover:brightness-110'
                    : 'border-border bg-surface text-fg hover:border-brand/40 hover:bg-brand-soft',
                ].join(' ')}
              >
                Administrar plan
              </Link>
            </article>
          );
        })}
      </div>

      <p className="text-[13px] text-fg-muted">
        Consejo: el buscador global (⌘K / Buscar) encuentra KEY de cualquier plan.
        Dentro de cada plan, la lista y el filtro quedan scoped para no mezclar
        mensual con trimestral.
      </p>
    </div>
  );
}
