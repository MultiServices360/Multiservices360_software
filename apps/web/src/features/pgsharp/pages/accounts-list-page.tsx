import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GAMING_BILLING_CYCLES,
  PGSHARP_KEY_COST_USD,
  type GamingAccountStatusFilter,
  type GamingBillingCycle,
  type ListGamingAccountsQueryDto,
} from '@ms360/shared';

import { accountHealth } from '../../dashboard/lib/dashboard-metrics';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import {
  useListingQueryParam,
  useListingReturnPath,
  useListingSearchParams,
} from '../../../shared/hooks/use-listing-search-params';
import { usePersistedViewMode } from '../../../shared/hooks/use-persisted-view-mode';
import { PageToolbar, Pagination, SegmentedControl } from '../../../shared/ui';
import {
  AccountsEmptyState,
  AccountsGridView,
  AccountsListView,
} from '../components/accounts-views';
import { CreateMailboxDialog } from '../components/create-mailbox-dialog';
import { useGamingAccounts } from '../hooks/use-pgsharp-queries';

type AccountsListPageProps = {
  billingCycle: GamingBillingCycle;
};

type StatusFilter = GamingAccountStatusFilter;

const PGSHARP_VIEW_KEY = 'ms360-pgsharp-accounts-view';
const PAGE_SIZE = 9;

const LISTING_DEFAULTS = {
  page: '1',
  status: 'activo',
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

function planMeta(cycle: GamingBillingCycle) {
  if (cycle === GAMING_BILLING_CYCLES.QUARTERLY) {
    return {
      title: 'Plan Trimestral',
      subtitle: `KEY PGSharp $${PGSHARP_KEY_COST_USD.QUARTERLY} USD · renovación +3 meses`,
      nuevaHref: '/app/pgsharp/nueva?plan=QUARTERLY',
      backHref: '/app/pgsharp',
      planSlug: 'trimestral' as const,
    };
  }
  return {
    title: 'Plan Mensual',
    subtitle: `KEY PGSharp $${PGSHARP_KEY_COST_USD.MONTHLY} USD · renovación +1 mes`,
    nuevaHref: '/app/pgsharp/nueva?plan=MONTHLY',
    backHref: '/app/pgsharp',
    planSlug: 'mensual' as const,
  };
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

export function AccountsListPage({ billingCycle }: AccountsListPageProps) {
  const meta = planMeta(billingCycle);
  const returnTo = useListingReturnPath();
  const { getParam, setParams } = useListingSearchParams({
    ...LISTING_DEFAULTS,
  });
  const page = Math.max(1, Number(getParam('page')) || 1);
  const statusRaw = getParam('status');
  const statusFilter: StatusFilter = isStatusFilter(statusRaw)
    ? statusRaw
    : 'activo';
  const listingQ = getParam('q');
  const setDebouncedQuery = useCallback(
    (q: string) => setParams({ q, page: '1' }),
    [setParams],
  );
  const { query, setQuery } = useListingQueryParam(listingQ, setDebouncedQuery);
  const [mailboxOpen, setMailboxOpen] = useState(false);
  const [viewMode, setViewMode] = usePersistedViewMode(PGSHARP_VIEW_KEY);

  const queryParams: Partial<ListGamingAccountsQueryDto> = {
    billingCycle,
    page,
    pageSize: PAGE_SIZE,
    sortBy: 'newest',
  };
  if (listingQ) {
    queryParams.q = listingQ;
  } else {
    queryParams.status = statusFilter;
  }

  const { data, isLoading, error: queryError } = useGamingAccounts(queryParams);

  const accounts = data?.items ?? [];
  const total = data?.total ?? 0;
  const error = queryError
    ? getErrorMessage(queryError, 'No se pudieron cargar las cuentas')
    : null;
  const loading = isLoading;

  const healthCounts = useMemo(() => {
    const counts = { activo: 0, pendiente: 0, expirado: 0 };
    for (const account of accounts) {
      counts[accountHealth(account)] += 1;
    }
    return counts;
  }, [accounts]);

  const freeSlots = accounts.reduce((s, a) => s + a.availableSlots, 0);
  const occupied = accounts.reduce(
    (s, a) => s + a.devices.filter((d) => d.status === 'OCCUPIED').length,
    0,
  );

  return (
    <div className="w-full min-w-0 max-w-full space-y-5">
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div className="min-w-0">
          <Link
            to={meta.backHref}
            className="text-sm font-medium text-brand hover:opacity-80"
          >
            ← Planes
          </Link>
          <h1 className="mt-2 font-display text-[24px] leading-none font-semibold tracking-tight text-fg sm:text-[28px]">
            {meta.title}
          </h1>
          <p className="mt-1.5 text-sm text-fg-muted">{meta.subtitle}</p>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Link
            to="/app/pgsharp/correos"
            className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-fg transition hover:border-brand/40 hover:bg-brand-soft"
          >
            Correos
          </Link>
          <Link
            to={`/app/pgsharp/renovaciones?plan=${billingCycle}`}
            className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-fg transition hover:border-brand/40 hover:bg-brand-soft"
          >
            Renovaciones
          </Link>
          <Link
            to={meta.nuevaHref}
            className="inline-flex items-center justify-center rounded-lg bg-brand px-3.5 py-2 text-sm font-medium text-white transition hover:brightness-110"
          >
            Nueva KEY
          </Link>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        <StatCard label="Total KEY" value={loading ? '…' : total} />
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

      <p className="text-[12px] text-fg-muted">
        Slots: {loading ? '…' : `${freeSlots} libres · ${occupied} ocupados`}
      </p>

      <PageToolbar
        searchValue={query}
        onSearchChange={setQuery}
        searchPlaceholder={`Buscar KEY en ${meta.planSlug}…`}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        filters={
          <SegmentedControl
            ariaLabel="Filtrar por estado"
            options={STATUS_OPTIONS}
            value={statusFilter}
            onChange={(status) => setParams({ status, page: '1' })}
            size="sm"
          />
        }
      />
      <p className="-mt-3 text-[12px] text-fg-muted">
        {listingQ
          ? 'Coincidencias en todos los estados de este plan (activo, por vencer y expirado).'
          : 'Búsqueda solo dentro de este plan (no mezcla con el otro ciclo).'}
      </p>

      {error ? <p className="text-sm text-brand">{error}</p> : null}

      {loading ? (
        <p className="text-sm text-fg-muted">Cargando…</p>
      ) : accounts.length === 0 ? (
        <AccountsEmptyState>
          {listingQ || statusFilter !== 'todos' ? (
            <div className="space-y-2">
              <p>Ninguna KEY coincide con el filtro.</p>
              {!listingQ && statusFilter !== 'todos' ? (
                <button
                  type="button"
                  onClick={() => setParams({ status: 'todos', page: '1' })}
                  className="cursor-pointer text-xs font-semibold text-brand underline transition hover:opacity-80"
                >
                  Buscar en todos los estados
                </button>
              ) : null}
            </div>
          ) : (
            <>
              No hay cuentas en este plan.{' '}
              <Link
                className="font-medium text-brand underline"
                to={meta.nuevaHref}
              >
                Crear la primera KEY
              </Link>
            </>
          )}
        </AccountsEmptyState>
      ) : viewMode === 'grid' ? (
        <AccountsGridView accounts={accounts} returnTo={returnTo} />
      ) : (
        <AccountsListView accounts={accounts} returnTo={returnTo} />
      )}

      {!loading && total > 0 ? (
        <Pagination
          page={page}
          pageSize={PAGE_SIZE}
          total={total}
          onPageChange={(nextPage) => setParams({ page: String(nextPage) })}
        />
      ) : null}

      <CreateMailboxDialog
        open={mailboxOpen}
        onClose={() => setMailboxOpen(false)}
      />
    </div>
  );
}
