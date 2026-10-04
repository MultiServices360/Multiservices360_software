import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TOPUP_ORDER_STATUSES,
  type TopUpOrderStatus,
} from '@ms360/shared';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import {
  useListingQueryParam,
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
  TopUpOrderGridView,
  TopUpOrderListView,
} from '../components/order-views';
import { TopUpSectionNav } from '../components/topup-section-nav';
import { useSeedTopUpCatalog, useTopUpOrders } from '../hooks/use-topup-queries';

type StatusFilter = 'todos' | TopUpOrderStatus;

const VIEW_KEY = 'ms360-topup-orders-view';
const PAGE_SIZE = 12;

const LISTING_DEFAULTS = {
  page: '1',
  q: '',
  status: 'todos',
} as const;

const STATUS_OPTIONS = [
  { value: 'todos' as const, label: 'Todos' },
  { value: TOPUP_ORDER_STATUSES.DELIVERED, label: 'Entregado' },
  { value: TOPUP_ORDER_STATUSES.PENDING, label: 'Pendiente' },
  { value: TOPUP_ORDER_STATUSES.FAILED, label: 'Falló' },
];

function isStatusFilter(value: string): value is StatusFilter {
  return (
    value === 'todos' ||
    value === TOPUP_ORDER_STATUSES.DELIVERED ||
    value === TOPUP_ORDER_STATUSES.PENDING ||
    value === TOPUP_ORDER_STATUSES.FAILED
  );
}

export function TopUpOrdersPage() {
  const navigate = useNavigate();
  const { getParam, setParams } = useListingSearchParams({
    ...LISTING_DEFAULTS,
  });
  const page = Math.max(1, Number(getParam('page')) || 1);
  const statusRaw = getParam('status');
  const statusFilter: StatusFilter = isStatusFilter(statusRaw)
    ? statusRaw
    : 'todos';
  const listingQ = getParam('q');
  const setDebouncedQuery = useCallback(
    (q: string) => setParams({ q, page: '1' }),
    [setParams],
  );
  const { query, setQuery } = useListingQueryParam(listingQ, setDebouncedQuery);
  const [viewMode, setViewMode] = usePersistedViewMode(VIEW_KEY);
  const seedMutation = useSeedTopUpCatalog();

  const listQuery = {
    page,
    pageSize: PAGE_SIZE,
    ...(listingQ ? { q: listingQ } : {}),
    ...(statusFilter !== 'todos' ? { status: statusFilter } : {}),
  };

  const { data, isLoading, error: queryError } = useTopUpOrders(listQuery);
  const orders = data?.items ?? [];
  const total = data?.total ?? 0;
  const error = queryError
    ? getErrorMessage(queryError, 'No se pudieron cargar los pedidos')
    : null;

  return (
    <div className="w-full min-w-0 max-w-full space-y-5">
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-[24px] leading-none font-semibold tracking-tight text-fg sm:text-[28px]">
            Top-Ups Pokémon GO
          </h1>
          <p className="mt-1.5 text-sm text-fg-muted">
            Recargas a la cuenta del cliente. La clave PTC no se guarda.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            disabled={seedMutation.isPending}
            onClick={() => void seedMutation.mutateAsync()}
          >
            Catálogo sugerido
          </Button>
          <Button onClick={() => navigate('/app/topups/nueva')}>
            Nueva venta
          </Button>
        </div>
      </div>

      <TopUpSectionNav />

      {error ? <p className="text-sm text-brand">{error}</p> : null}
      {seedMutation.isSuccess ? (
        <p className="text-sm text-emerald-700 dark:text-emerald-400">
          Se crearon {seedMutation.data.suppliersCreated} proveedores y{' '}
          {seedMutation.data.skusCreated} SKUs (los que no existían).
        </p>
      ) : null}

      <PageToolbar
        searchValue={query}
        onSearchChange={setQuery}
        searchPlaceholder="WhatsApp, PTC, entrenador, SKU…"
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        filters={
          <SegmentedControl
            ariaLabel="Estado del pedido"
            value={statusFilter}
            onChange={(status) => setParams({ status, page: '1' })}
            options={STATUS_OPTIONS}
          />
        }
      />

      {isLoading ? (
        <p className="text-sm text-fg-muted">Cargando pedidos…</p>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface px-4 py-10 text-center">
          <p className="text-sm font-medium text-fg">No hay pedidos</p>
          <p className="mt-1 text-sm text-fg-muted">
            Cargá el catálogo sugerido, cargá costos por proveedor y registrá la
            primera venta.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <TopUpOrderGridView orders={orders} />
      ) : (
        <TopUpOrderListView orders={orders} />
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
