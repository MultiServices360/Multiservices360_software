import { useCallback, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  GAMING_BILLING_CYCLES,
  gamingLicenseSearchTerms,
  type GamingBillingCycle,
} from '@ms360/shared';

import {
  accountHealth,
  compareRenewalsByFilter,
  type AccountHealth,
} from '../../dashboard/lib/dashboard-metrics';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import {
  useListingQueryParam,
  useListingReturnPath,
  useListingSearchParams,
} from '../../../shared/hooks/use-listing-search-params';
import { usePersistedViewMode } from '../../../shared/hooks/use-persisted-view-mode';
import { PageToolbar, SegmentedControl } from '../../../shared/ui';
import {
  AccountsEmptyState,
  AccountsGridView,
  AccountsListView,
} from '../components/accounts-views';
import { CreateMailboxDialog } from '../components/create-mailbox-dialog';
import { useGamingAccounts } from '../hooks/use-pgsharp-queries';

type StatusFilter = 'todos' | AccountHealth;

const PGSHARP_RENEWALS_VIEW_KEY = 'ms360-pgsharp-renewals-view';

const LISTING_DEFAULTS = {
  status: 'pendiente',
  q: '',
} as const;

const STATUS_OPTIONS = [
  { value: 'todos' as const, label: 'Todos' },
  { value: 'activo' as const, label: 'Activo' },
  { value: 'pendiente' as const, label: 'Por vencer' },
  { value: 'expirado' as const, label: 'Expirado' },
];

function isStatusFilter(value: string): value is StatusFilter {
  return (
    value === 'todos' ||
    value === 'activo' ||
    value === 'pendiente' ||
    value === 'expirado'
  );
}

function parsePlan(raw: string | null): GamingBillingCycle | undefined {
  if (raw === GAMING_BILLING_CYCLES.MONTHLY)
    return GAMING_BILLING_CYCLES.MONTHLY;
  if (raw === GAMING_BILLING_CYCLES.QUARTERLY) {
    return GAMING_BILLING_CYCLES.QUARTERLY;
  }
  return undefined;
}

function StatCard({
  label,
  value,
  tone = 'default',
}: {
  label: string;
  value: string | number;
  tone?: 'default' | 'success' | 'warning' | 'danger';
}) {
  const valueClass =
    tone === 'success'
      ? 'text-emerald-600 dark:text-emerald-400'
      : tone === 'warning'
        ? 'text-amber-600 dark:text-amber-400'
        : tone === 'danger'
          ? 'text-brand'
          : 'text-fg';

  return (
    <div className="min-w-0 rounded-2xl border border-border/80 bg-surface px-3 py-3 shadow-[0_8px_24px_rgba(40,10,10,0.04)] sm:px-4 sm:py-3.5">
      <p className="text-[10px] font-medium tracking-wider text-fg-muted uppercase sm:text-[11px]">
        {label}
      </p>
      <p
        className={[
          'mt-1.5 font-display text-[24px] leading-none font-semibold tabular-nums sm:text-[28px]',
          valueClass,
        ].join(' ')}
      >
        {value}
      </p>
    </div>
  );
}

export function RenewalsBoardPage() {
  const [urlParams] = useSearchParams();
  const billingCycle = parsePlan(urlParams.get('plan'));
  const returnTo = useListingReturnPath();
  const { getParam, setParams } = useListingSearchParams({
    ...LISTING_DEFAULTS,
  });
  const statusRaw = getParam('status');
  const statusFilter: StatusFilter = isStatusFilter(statusRaw)
    ? statusRaw
    : 'pendiente';
  const listingQ = getParam('q');
  const setDebouncedQuery = useCallback(
    (q: string) => setParams({ q }),
    [setParams],
  );
  const { query, setQuery } = useListingQueryParam(listingQ, setDebouncedQuery);
  const [mailboxOpen, setMailboxOpen] = useState(false);
  const [viewMode, setViewMode] = usePersistedViewMode(
    PGSHARP_RENEWALS_VIEW_KEY,
  );

  const {
    data,
    isLoading: loading,
    error: queryError,
  } = useGamingAccounts(
    billingCycle ? { billingCycle, pageSize: 50 } : { pageSize: 50 },
  );

  const accounts = data?.items ?? [];

  const error = queryError
    ? getErrorMessage(queryError, 'No se pudo cargar renovaciones')
    : null;

  const healthCounts = useMemo(() => {
    const counts = { activo: 0, pendiente: 0, expirado: 0 };
    for (const account of accounts) {
      counts[accountHealth(account)] += 1;
    }
    return counts;
  }, [accounts]);

  const filtered = useMemo(() => {
    const q = listingQ.trim();
    return accounts
      .filter((account) => {
        if (q) {
          const hay =
            `${account.pgsharpKey} ${account.email} ${account.groupLabel ?? ''}`.toLowerCase();
          const compactHay = hay.replace(/-/g, '');
          return gamingLicenseSearchTerms(q).some((term) => {
            const lowered = term.toLowerCase();
            return (
              hay.includes(lowered) ||
              compactHay.includes(lowered.replace(/-/g, ''))
            );
          });
        }
        if (
          statusFilter !== 'todos' &&
          accountHealth(account) !== statusFilter
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) =>
        compareRenewalsByFilter(
          a.accountEndDate,
          b.accountEndDate,
          accountHealth(a),
          accountHealth(b),
          q ? 'todos' : statusFilter,
        ),
      );
  }, [accounts, listingQ, statusFilter]);

  const planLabel =
    billingCycle === 'MONTHLY'
      ? ' · Mensual'
      : billingCycle === 'QUARTERLY'
        ? ' · Trimestral'
        : '';

  return (
    <div className="w-full min-w-0 max-w-full space-y-5">
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div className="min-w-0">
          <Link
            to="/app/pgsharp"
            className="text-sm font-medium text-brand hover:opacity-80"
          >
            ← Planes
          </Link>
          <h1 className="mt-2 font-display text-[24px] leading-none font-semibold tracking-tight text-fg sm:text-[28px]">
            Renovaciones{planLabel}
          </h1>
          <p className="mt-1.5 text-sm text-fg-muted">
            Gestión de suscripciones y vencimientos KEY PGSharp
          </p>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMailboxOpen(true)}
            className="inline-flex items-center justify-center rounded-lg border border-brand bg-surface px-3 py-2 text-sm font-medium text-fg transition hover:bg-brand-soft"
          >
            Nuevo correo
          </button>
          <Link
            to="/app/pgsharp/buscar"
            className="inline-flex items-center justify-center rounded-lg border border-brand bg-surface px-3 py-2 text-sm font-medium text-fg transition hover:bg-brand-soft"
          >
            Buscar global
          </Link>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        <StatCard label="Total KEY" value={loading ? '…' : accounts.length} />
        <StatCard
          label="Activas"
          value={loading ? '…' : healthCounts.activo}
          tone="success"
        />
        <StatCard
          label="Por vencer"
          value={loading ? '…' : healthCounts.pendiente}
          tone="warning"
        />
        <StatCard
          label="Expiradas"
          value={loading ? '…' : healthCounts.expirado}
          tone="danger"
        />
      </div>

      <PageToolbar
        searchValue={query}
        onSearchChange={setQuery}
        searchPlaceholder="Buscar KEY, email o grupo…"
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        filters={
          <SegmentedControl
            ariaLabel="Filtrar renovaciones por estado"
            options={STATUS_OPTIONS}
            value={statusFilter}
            onChange={(status) => setParams({ status })}
            size="sm"
          />
        }
      />

      {error ? <p className="text-sm text-brand">{error}</p> : null}

      {loading ? (
        <p className="text-sm text-fg-muted">Cargando…</p>
      ) : filtered.length === 0 ? (
        <AccountsEmptyState>No hay KEY en este filtro.</AccountsEmptyState>
      ) : viewMode === 'grid' ? (
        <AccountsGridView
          accounts={filtered}
          showPlan={!billingCycle}
          returnTo={returnTo}
        />
      ) : (
        <AccountsListView
          accounts={filtered}
          showPlan={!billingCycle}
          returnTo={returnTo}
        />
      )}

      <CreateMailboxDialog
        open={mailboxOpen}
        onClose={() => setMailboxOpen(false)}
      />
    </div>
  );
}
