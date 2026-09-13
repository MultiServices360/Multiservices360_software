import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GAMING_BILLING_CYCLES,
  PGSHARP_KEY_COST_USD,
  type GamingBillingCycle,
} from '@ms360/shared';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { listGamingAccounts, type GamingAccount } from '../api/pgsharp-api';

type PlanCardConfig = {
  cycle: GamingBillingCycle;
  title: string;
  priceLabel: string;
  href: string;
  features: string[];
  featured?: boolean;
  badge?: string;
};

const PLANS: PlanCardConfig[] = [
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
    featured: true,
    badge: 'Más vendido',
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

type PlanHubCardProps = {
  plan: PlanCardConfig;
  keys: number | null;
  users: number | null;
};

function PlanHubCard({ plan, keys, users }: PlanHubCardProps) {
  const featured = plan.featured === true;

  return (
    <Link
      to={plan.href}
      className={[
        'group relative flex min-w-0 flex-col rounded-2xl border bg-surface p-6 transition duration-300 ease-out',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
        featured
          ? [
              'border-brand/35 shadow-[0_10px_30px_rgba(235,3,9,0.14)] ring-2 ring-brand/15',
              'hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-[0_16px_40px_rgba(235,3,9,0.18)] hover:ring-brand/25',
            ].join(' ')
          : [
              'border-border/80 shadow-[0_8px_24px_rgba(40,10,10,0.04)]',
              'hover:-translate-y-0.5 hover:border-brand/35 hover:bg-brand-soft/10 hover:shadow-[0_12px_28px_rgba(235,3,9,0.1)]',
            ].join(' '),
      ].join(' ')}
    >
      {plan.badge ? (
        <span
          className={[
            'absolute top-4 right-4 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase',
            featured
              ? 'bg-brand text-white shadow-[0_4px_12px_rgba(235,3,9,0.35)]'
              : 'bg-brand-soft text-brand',
          ].join(' ')}
        >
          {plan.badge}
        </span>
      ) : null}

      <div
        className={[
          'flex h-11 w-11 items-center justify-center rounded-xl transition duration-300',
          featured
            ? 'bg-brand text-white shadow-[0_6px_16px_rgba(235,3,9,0.25)] group-hover:brightness-110'
            : 'bg-brand-soft text-brand group-hover:bg-brand group-hover:text-white group-hover:shadow-[0_6px_16px_rgba(235,3,9,0.2)]',
        ].join(' ')}
      >
        <IconBox className="h-5 w-5" />
      </div>

      <h2 className="mt-4 font-display text-xl font-semibold text-fg transition group-hover:text-brand">
        {plan.title}
      </h2>
      <p
        className={[
          'mt-2 font-display text-3xl font-semibold tabular-nums transition duration-300',
          featured ? 'text-brand' : 'text-fg group-hover:text-brand',
        ].join(' ')}
      >
        {plan.priceLabel}
      </p>
      <p className="mt-1 text-sm text-fg-muted">
        {users == null ? '…' : users} usuarios activos · {keys == null ? '…' : keys}{' '}
        KEY
      </p>

      <ul className="mt-5 flex-1 space-y-2 text-sm text-fg">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2">
            <span
              className={[
                'mt-0.5 transition duration-300',
                featured ? 'text-brand' : 'text-brand/70 group-hover:text-brand',
              ].join(' ')}
              aria-hidden
            >
              ✓
            </span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <span
        className={[
          'mt-6 inline-flex w-full items-center justify-center rounded-xl border px-4 py-2.5 text-sm font-semibold transition duration-300',
          featured
            ? 'border-brand bg-brand text-white group-hover:brightness-110 group-hover:shadow-[0_8px_20px_rgba(235,3,9,0.3)]'
            : 'border-border bg-surface text-fg group-hover:border-brand group-hover:bg-brand group-hover:text-white group-hover:shadow-[0_8px_20px_rgba(235,3,9,0.2)]',
        ].join(' ')}
      >
        Administrar plan
      </span>
    </Link>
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
        const res = await listGamingAccounts({ pageSize: 50 });
        if (!cancelled) setAccounts(res.items);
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
    <div className="w-full min-w-0 max-w-full space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-[2rem] font-semibold tracking-tight text-fg">
            Plataforma PGSharp
          </h1>
          <p className="mt-1 text-sm text-fg-muted">
            Gestión de planes, licencias y estado del servicio
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/app/pgsharp/correos"
            className="inline-flex items-center justify-center rounded-xl border border-border bg-surface px-3.5 py-2 text-sm font-medium text-fg transition hover:border-brand/40 hover:bg-brand-soft"
          >
            Correos Gmail
          </Link>
          <Link
            to="/app/pgsharp/renovaciones"
            className="inline-flex items-center justify-center rounded-xl border border-border bg-surface px-3.5 py-2 text-sm font-medium text-fg transition hover:border-brand/40 hover:bg-brand-soft"
          >
            Renovaciones
          </Link>
          <Link
            to="/app/pgsharp/buscar"
            className="inline-flex items-center justify-center rounded-xl border border-border bg-surface px-3.5 py-2 text-sm font-medium text-fg transition hover:border-brand/40 hover:bg-brand-soft"
          >
            Buscar (global)
          </Link>
        </div>
      </div>

      {error ? <p className="text-sm text-brand">{error}</p> : null}

      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        {PLANS.map((plan) => (
          <PlanHubCard
            key={plan.cycle}
            plan={plan}
            keys={loading ? null : countFor(plan.cycle)}
            users={loading ? null : occupiedFor(plan.cycle)}
          />
        ))}
      </div>

      <p className="text-[13px] text-fg-muted">
        Consejo: el buscador global (⌘K / Buscar) encuentra KEY de cualquier plan.
        Dentro de cada plan, la lista y el filtro quedan scoped para no mezclar
        mensual con trimestral.
      </p>
    </div>
  );
}
