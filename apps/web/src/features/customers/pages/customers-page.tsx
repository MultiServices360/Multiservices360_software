import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type {
  CustomerAdvanceFilter,
  CustomerUsernameFilter,
} from '@ms360/shared';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import {
  useListingQueryParam,
  useListingReturnPath,
  useListingSearchParams,
} from '../../../shared/hooks/use-listing-search-params';
import { usePersistedViewMode } from '../../../shared/hooks/use-persisted-view-mode';
import {
  Button,
  PageToolbar,
  Pagination,
  SegmentedControl,
} from '../../../shared/ui';
import {
  CustomerGridView,
  CustomerListView,
} from '../components/customer-views';
import { useCustomers } from '../hooks/use-customers-queries';

const VIEW_KEY = 'ms360-customers-view';
const PAGE_SIZE = 12;

const LISTING_DEFAULTS = {
  page: '1',
  q: '',
  username: 'all',
  advance: 'all',
} as const;

const USERNAME_OPTIONS: { value: CustomerUsernameFilter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'with', label: 'Con usuario' },
  { value: 'without', label: 'Sin usuario' },
];

const ADVANCE_OPTIONS: { value: CustomerAdvanceFilter; label: string }[] = [
  { value: 'all', label: 'Adelanto: todos' },
  { value: 'with', label: 'Con adelanto' },
  { value: 'without', label: 'Sin adelanto' },
];

function isUsernameFilter(value: string): value is CustomerUsernameFilter {
  return value === 'all' || value === 'with' || value === 'without';
}

function isAdvanceFilter(value: string): value is CustomerAdvanceFilter {
  return value === 'all' || value === 'with' || value === 'without';
}

export function CustomersPage() {
  const navigate = useNavigate();
  const returnTo = useListingReturnPath();
  const { getParam, setParams } = useListingSearchParams({
    ...LISTING_DEFAULTS,
  });
  const page = Math.max(1, Number(getParam('page')) || 1);
  const usernameRaw = getParam('username');
  const usernameFilter: CustomerUsernameFilter = isUsernameFilter(usernameRaw)
    ? usernameRaw
    : 'all';
  const advanceRaw = getParam('advance');
  const advanceFilter: CustomerAdvanceFilter = isAdvanceFilter(advanceRaw)
    ? advanceRaw
    : 'all';
  const listingQ = getParam('q');
  const setDebouncedQuery = useCallback(
    (q: string) => setParams({ q, page: '1' }),
    [setParams],
  );
  const { query, setQuery } = useListingQueryParam(listingQ, setDebouncedQuery);
  const [viewMode, setViewMode] = usePersistedViewMode(VIEW_KEY);

  const { data, isLoading, error: queryError } = useCustomers({
    page,
    pageSize: PAGE_SIZE,
    usernameFilter,
    advanceFilter,
    ...(listingQ ? { q: listingQ } : {}),
  });
  const customers = data?.items ?? [];
  const total = data?.total ?? 0;
  const error = queryError
    ? getErrorMessage(queryError, 'No se pudieron cargar los clientes')
    : null;

  return (
    <div className="w-full min-w-0 max-w-full space-y-5">
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-[24px] leading-none font-semibold tracking-tight text-fg sm:text-[28px]">
            Clientes
          </h1>
          <p className="mt-1.5 text-sm text-fg-muted">
            Usuario para recompras y adelanto a favor (sin cobro de caja hasta
            asignar la KEY).
          </p>
        </div>
        <Button onClick={() => navigate('/app/clientes/nuevo')}>
          Nuevo cliente
        </Button>
      </div>

      {error ? <p className="text-sm text-brand">{error}</p> : null}

      <PageToolbar
        searchValue={query}
        onSearchChange={setQuery}
        searchPlaceholder="Usuario, nombre o WhatsApp…"
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        filters={
          <div className="flex w-full min-w-0 flex-col gap-2">
            <SegmentedControl
              ariaLabel="Filtrar por usuario"
              value={usernameFilter}
              onChange={(username) => setParams({ username, page: '1' })}
              options={USERNAME_OPTIONS}
            />
            <SegmentedControl
              ariaLabel="Filtrar por adelanto"
              value={advanceFilter}
              onChange={(advance) => setParams({ advance, page: '1' })}
              options={ADVANCE_OPTIONS}
            />
          </div>
        }
      />

      {isLoading ? (
        <p className="text-sm text-fg-muted">Cargando clientes…</p>
      ) : customers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface px-4 py-10 text-center">
          <p className="text-sm font-medium text-fg">No hay clientes</p>
          <p className="mt-1 text-sm text-fg-muted">
            {listingQ ||
            usernameFilter !== 'all' ||
            advanceFilter !== 'all'
              ? 'Probá con otra búsqueda o filtro.'
              : 'Creá el primer cliente o asigná una KEY para registrarlo.'}
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <CustomerGridView customers={customers} returnTo={returnTo} />
      ) : (
        <CustomerListView customers={customers} returnTo={returnTo} />
      )}

      <Pagination
        page={page}
        pageSize={PAGE_SIZE}
        total={total}
        onPageChange={(nextPage) => setParams({ page: String(nextPage) })}
      />
    </div>
  );
}
