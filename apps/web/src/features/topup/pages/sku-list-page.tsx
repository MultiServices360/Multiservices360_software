import { useCallback, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TOPUP_SKU_KIND_LABELS } from '@ms360/shared';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import {
  useListingQueryParam,
  useListingSearchParams,
} from '../../../shared/hooks/use-listing-search-params';
import { usePersistedViewMode } from '../../../shared/hooks/use-persisted-view-mode';
import { Button, EntityMetaRow, PageToolbar } from '../../../shared/ui';
import {
  TopUpBackToOrders,
  TopUpPricesNote,
  TopUpSectionNav,
} from '../components/topup-section-nav';
import { useTopUpSkus, useUpdateTopUpSku } from '../hooks/use-topup-queries';

const VIEW_KEY = 'ms360-topup-skus-view';
const LISTING_DEFAULTS = { q: '' } as const;

export function TopUpSkuListPage() {
  const navigate = useNavigate();
  const { data: skus = [], isLoading, error: queryError } = useTopUpSkus();
  const updateMutation = useUpdateTopUpSku();
  const [viewMode, setViewMode] = usePersistedViewMode(VIEW_KEY);
  const { getParam, setParams } = useListingSearchParams({
    ...LISTING_DEFAULTS,
  });
  const listingQ = getParam('q');
  const setDebouncedQuery = useCallback(
    (q: string) => setParams({ q }),
    [setParams],
  );
  const { query, setQuery } = useListingQueryParam(listingQ, setDebouncedQuery);
  const visible = useMemo(() => {
    const q = listingQ.trim().toLowerCase();
    if (!q) return skus;
    return skus.filter(
      (sku) =>
        sku.name.toLowerCase().includes(q) ||
        TOPUP_SKU_KIND_LABELS[sku.kind].toLowerCase().includes(q),
    );
  }, [skus, listingQ]);
  const error = queryError
    ? getErrorMessage(queryError, 'No se pudo cargar el catálogo')
    : null;

  return (
    <div className="w-full min-w-0 max-w-full space-y-5">
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <TopUpBackToOrders />
          <h1 className="mt-2 font-display text-[24px] font-semibold tracking-tight text-fg">
            Catálogo SKU
          </h1>
          <p className="mt-1.5 text-sm text-fg-muted">
            Packs, pases, tickets y storage. Agregá 5400 + bonus si el marketplace lo vende así.
          </p>
        </div>
        <Button onClick={() => navigate('/app/topups/skus/nuevo')}>
          Nuevo SKU
        </Button>
      </div>
      <TopUpPricesNote />
      <TopUpSectionNav mode="prices" />
      {error ? <p className="text-sm text-brand">{error}</p> : null}
      <PageToolbar
        searchValue={query}
        onSearchChange={setQuery}
        searchPlaceholder="Buscar SKU…"
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />
      {isLoading ? (
        <p className="text-sm text-fg-muted">Cargando…</p>
      ) : visible.length === 0 ? (
        <p className="text-sm text-fg-muted">
          Vacío.{' '}
          <Link to="/app/topups" className="text-brand">
            Cargá el catálogo sugerido
          </Link>
          .
        </p>
      ) : viewMode === 'grid' ? (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((sku) => (
            <li
              key={sku.id}
              className="min-w-0 rounded-2xl border border-border bg-surface p-4"
            >
              <p className="font-medium text-fg">{sku.name}</p>
              <dl className="mt-2 space-y-1">
                <EntityMetaRow label="Tipo">
                  {TOPUP_SKU_KIND_LABELS[sku.kind]}
                </EntityMetaRow>
                <EntityMetaRow label="Unidades">
                  {sku.baseUnits}
                  {sku.bonusUnits > 0 ? ` + ${sku.bonusUnits}` : ''}
                </EntityMetaRow>
                <EntityMetaRow label="Estado">
                  {sku.isActive ? 'Activo' : 'Inactivo'}
                </EntityMetaRow>
              </dl>
              <div className="mt-3 flex gap-2">
                <Button
                  variant="secondary"
                  className="text-xs"
                  onClick={() => navigate(`/app/topups/skus/${sku.id}/editar`)}
                >
                  Editar
                </Button>
                <Button
                  variant="ghost"
                  className="text-xs"
                  onClick={() =>
                    void updateMutation.mutateAsync({
                      id: sku.id,
                      dto: { isActive: !sku.isActive },
                    })
                  }
                >
                  {sku.isActive ? 'Desactivar' : 'Activar'}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
          {visible.map((sku) => (
            <li
              key={sku.id}
              className="flex min-w-0 flex-col gap-1 px-3 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="min-w-0 truncate text-sm text-fg">
                {sku.name}
                <span className="text-fg-muted">
                  {' '}
                  · {TOPUP_SKU_KIND_LABELS[sku.kind]}
                </span>
              </p>
              <Button
                variant="ghost"
                className="text-xs"
                onClick={() => navigate(`/app/topups/skus/${sku.id}/editar`)}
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
