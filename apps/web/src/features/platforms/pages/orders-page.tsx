import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PLATFORM_MENU_LABELS,
  PLATFORM_ORDER_STATUSES,
  type PlatformOrderStatus,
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
  PlatformOrderGridView,
  PlatformOrderListView,
} from '../components/order-views';
import { PlatformSectionNav } from '../components/section-nav';
import { usePlatformOrders } from '../hooks/use-platform-queries';
import {
  platformBase,
  routeMenuToApi,
  type PlatformRouteMenu,
} from '../lib/platform-menu';

type StatusFilter = 'todos' | PlatformOrderStatus;

const PAGE_SIZE = 12;

const LISTING_DEFAULTS = {
  page: '1',
  q: '',
  status: 'todos',
} as const;

const STATUS_OPTIONS = [
  { value: 'todos' as const, label: 'Todos' },
  { value: PLATFORM_ORDER_STATUSES.ACTIVE, label: 'Activo' },
  { value: PLATFORM_ORDER_STATUSES.FAILED, label: 'Falló' },
  { value: PLATFORM_ORDER_STATUSES.REFUNDED, label: 'Reembolsado' },
];

function isStatusFilter(value: string): value is StatusFilter {
  return (
    value === 'todos' ||
    value === PLATFORM_ORDER_STATUSES.ACTIVE ||
    value === PLATFORM_ORDER_STATUSES.FAILED ||
    value === PLATFORM_ORDER_STATUSES.REFUNDED
  );
}

export function PlatformOrdersPage({ menu }: { menu: PlatformRouteMenu }) {
  const navigate = useNavigate();
  const apiMenu = routeMenuToApi(menu);
  const title =
    menu === 'streaming'
      ? PLATFORM_MENU_LABELS.streaming
      : PLATFORM_MENU_LABELS.tools;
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
  const [viewMode, setViewMode] = usePersistedViewMode(
    `ms360-platforms-${menu}-view`,
  );

  const { data, isLoading, error: queryError } = usePlatformOrders({
    menu: apiMenu,
    page,
    pageSize: PAGE_SIZE,
    ...(listingQ ? { q: listingQ } : {}),
    ...(statusFilter !== 'todos' ? { status: statusFilter } : {}),
  });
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
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-fg-muted">
            El número del proveedor es el dato para reclamar. Cobros QR sube al
            guardar la venta.
          </p>
        </div>
        <Button onClick={() => navigate(`${platformBase(menu)}/nueva`)}>
          Nueva venta
        </Button>
      </div>
      <PlatformSectionNav menu={menu} />
      <PageToolbar
        searchValue={query}
        onSearchChange={setQuery}
        searchPlaceholder="Transacción, cliente, producto o proveedor"
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        filters={
          <SegmentedControl
            ariaLabel="Estado del pedido"
            value={statusFilter}
            onChange={(value) => setParams({ status: value, page: '1' })}
            options={STATUS_OPTIONS}
          />
        }
      />
      {error ? <p className="text-sm text-brand">{error}</p> : null}
      {isLoading ? (
        <p className="text-sm text-fg-muted">Cargando pedidos…</p>
      ) : orders.length === 0 ? (
        <p className="rounded-2xl border border-border bg-surface px-4 py-8 text-center text-sm text-fg-muted">
          Todavía no hay pedidos en {title}.
        </p>
      ) : viewMode === 'grid' ? (
        <PlatformOrderGridView orders={orders} menu={menu} />
      ) : (
        <PlatformOrderListView orders={orders} menu={menu} />
      )}
      <Pagination
        page={page}
        pageSize={PAGE_SIZE}
        total={total}
        onPageChange={(next) => setParams({ page: String(next) })}
      />
    </div>
  );
}
