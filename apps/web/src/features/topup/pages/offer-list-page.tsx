import { useNavigate } from 'react-router-dom';
import { TOPUP_SUPPLIER_KIND_LABELS } from '@ms360/shared';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { usePersistedViewMode } from '../../../shared/hooks/use-persisted-view-mode';
import { Button, EntityMetaRow, PageToolbar } from '../../../shared/ui';
import {
  TopUpBackToOrders,
  TopUpPricesNote,
  TopUpSectionNav,
} from '../components/topup-section-nav';
import {
  useTopUpOffers,
  useUpdateTopUpOffer,
} from '../hooks/use-topup-queries';

const VIEW_KEY = 'ms360-topup-offers-view';

function formatUsd(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

export function TopUpOfferListPage() {
  const navigate = useNavigate();
  const { data: offers = [], isLoading, error: queryError } = useTopUpOffers();
  const updateMutation = useUpdateTopUpOffer();
  const [viewMode, setViewMode] = usePersistedViewMode(VIEW_KEY);
  const error = queryError
    ? getErrorMessage(queryError, 'No se pudieron cargar las ofertas')
    : null;

  return (
    <div className="w-full min-w-0 max-w-full space-y-5">
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <TopUpBackToOrders />
          <h1 className="mt-2 font-display text-[24px] font-semibold tracking-tight text-fg">
            Ofertas (costo USD)
          </h1>
          <p className="mt-1.5 text-sm text-fg-muted">
            Un costo por proveedor y SKU. Acá cargás lo que te cobra LootBar o tu
            compra propia.
          </p>
        </div>
        <Button onClick={() => navigate('/app/topups/ofertas/nueva')}>
          Nueva oferta
        </Button>
      </div>
      <TopUpPricesNote />
      <TopUpSectionNav mode="prices" />
      {error ? <p className="text-sm text-brand">{error}</p> : null}
      <PageToolbar
        searchValue=""
        onSearchChange={() => undefined}
        searchPlaceholder="Ofertas"
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />
      {isLoading ? (
        <p className="text-sm text-fg-muted">Cargando…</p>
      ) : offers.length === 0 ? (
        <p className="text-sm text-fg-muted">Todavía no hay costos cargados.</p>
      ) : viewMode === 'grid' ? (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {offers.map((offer) => (
            <li
              key={offer.id}
              className="min-w-0 rounded-2xl border border-border bg-surface p-4"
            >
              <p className="font-medium text-fg">{offer.skuName}</p>
              <dl className="mt-2 space-y-1">
                <EntityMetaRow label="Proveedor">
                  {offer.supplierName} ·{' '}
                  {TOPUP_SUPPLIER_KIND_LABELS[offer.supplierKind]}
                </EntityMetaRow>
                <EntityMetaRow label="Costo">{formatUsd(offer.costUsd)}</EntityMetaRow>
                <EntityMetaRow label="Por unidad">
                  {offer.costPerUnitUsd != null
                    ? formatUsd(offer.costPerUnitUsd)
                    : '—'}
                </EntityMetaRow>
                <EntityMetaRow label="Estado">
                  {offer.isActive ? 'Activa' : 'Inactiva'}
                </EntityMetaRow>
              </dl>
              <div className="mt-3 flex gap-2">
                <Button
                  variant="secondary"
                  className="text-xs"
                  onClick={() =>
                    navigate(`/app/topups/ofertas/${offer.id}/editar`)
                  }
                >
                  Editar
                </Button>
                <Button
                  variant="ghost"
                  className="text-xs"
                  onClick={() =>
                    void updateMutation.mutateAsync({
                      id: offer.id,
                      dto: { isActive: !offer.isActive },
                    })
                  }
                >
                  {offer.isActive ? 'Desactivar' : 'Activar'}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
          {offers.map((offer) => (
            <li
              key={offer.id}
              className="flex min-w-0 items-center justify-between gap-2 px-3 py-3"
            >
              <p className="min-w-0 truncate text-sm text-fg">
                {offer.skuName}
                <span className="text-fg-muted">
                  {' '}
                  · {offer.supplierName} · {formatUsd(offer.costUsd)}
                </span>
              </p>
              <Button
                variant="ghost"
                className="text-xs"
                onClick={() =>
                  navigate(`/app/topups/ofertas/${offer.id}/editar`)
                }
              >
                Editar
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
