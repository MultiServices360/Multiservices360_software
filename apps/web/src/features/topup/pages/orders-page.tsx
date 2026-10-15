import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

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
import {
  useCollectTopUpOrder,
  useDeliverTopUpOrder,
  useFailTopUpOrder,
  useSeedTopUpCatalog,
  useTopUpOrders,
} from '../hooks/use-topup-queries';

type PaymentFilter = 'todos' | 'unpaid' | 'paid' | 'failed';

const VIEW_KEY = 'ms360-topup-orders-view';
const PAGE_SIZE = 12;

const LISTING_DEFAULTS = {
  page: '1',
  q: '',
  payment: 'todos',
} as const;

const PAYMENT_OPTIONS = [
  { value: 'todos' as const, label: 'Todos' },
  { value: 'unpaid' as const, label: 'Por cobrar' },
  { value: 'paid' as const, label: 'En caja' },
  { value: 'failed' as const, label: 'No se hizo' },
];

function isPaymentFilter(value: string): value is PaymentFilter {
  return (
    value === 'todos' ||
    value === 'unpaid' ||
    value === 'paid' ||
    value === 'failed'
  );
}

export function TopUpOrdersPage() {
  const navigate = useNavigate();
  const { getParam, setParams } = useListingSearchParams({
    ...LISTING_DEFAULTS,
  });
  const page = Math.max(1, Number(getParam('page')) || 1);
  const paymentRaw = getParam('payment');
  const paymentFilter: PaymentFilter = isPaymentFilter(paymentRaw)
    ? paymentRaw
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
    ...(paymentFilter !== 'todos' ? { payment: paymentFilter } : {}),
  };

  const { data, isLoading, error: queryError } = useTopUpOrders(listQuery);
  const collectOrder = useCollectTopUpOrder();
  const deliverOrder = useDeliverTopUpOrder();
  const failOrder = useFailTopUpOrder();
  const orders = data?.items ?? [];
  const total = data?.total ?? 0;
  const error = queryError
    ? getErrorMessage(queryError, 'No se pudieron cargar los pedidos')
    : null;
  const pendingId =
    (collectOrder.isPending ? collectOrder.variables : null) ??
    (deliverOrder.isPending ? deliverOrder.variables : null) ??
    (failOrder.isPending ? failOrder.variables : null);
  const actions = {
    onCollect: (id: string) => {
      collectOrder.mutate(id);
    },
    onDeliver: (id: string) => {
      deliverOrder.mutate(id);
    },
    onFail: (id: string) => {
      failOrder.mutate(id);
    },
    pendingId,
  };
  const actionError =
    collectOrder.error ?? deliverOrder.error ?? failOrder.error;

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
          <Button
            variant="secondary"
            onClick={() => navigate('/app/topups/skus')}
          >
            Precios
          </Button>
          <Button onClick={() => navigate('/app/topups/nueva')}>
            Nueva venta
          </Button>
        </div>
      </div>

      <TopUpSectionNav mode="sales" />

      {error ? <p className="text-sm text-brand">{error}</p> : null}
      {actionError ? (
        <p className="text-sm text-brand">
          {getErrorMessage(actionError, 'No se pudo actualizar el pedido')}
        </p>
      ) : null}
      {seedMutation.isSuccess ? (
        <p className="text-sm text-fg-muted">
          Se crearon {seedMutation.data.suppliersCreated} proveedores y{' '}
          {seedMutation.data.skusCreated} productos (los que no existían).
        </p>
      ) : null}

      <PageToolbar
        searchValue={query}
        onSearchChange={setQuery}
        searchPlaceholder="WhatsApp, PTC, entrenador, producto…"
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        filters={
          <SegmentedControl
            ariaLabel="Cobro del pedido"
            value={paymentFilter}
            onChange={(payment) => setParams({ payment, page: '1' })}
            options={PAYMENT_OPTIONS}
          />
        }
      />

      {isLoading ? (
        <p className="text-sm text-fg-muted">Cargando pedidos…</p>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface px-4 py-10 text-center">
          <p className="text-sm font-medium text-fg">No hay pedidos</p>
          <p className="mt-1 text-sm text-fg-muted">
            Cargá el catálogo sugerido y anotá la primera venta. El precio de
            la tienda podés cargarlo después, en Precios.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <TopUpOrderGridView orders={orders} actions={actions} />
      ) : (
        <TopUpOrderListView orders={orders} actions={actions} />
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
