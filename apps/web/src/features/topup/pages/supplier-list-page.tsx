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
  useTopUpSuppliers,
  useUpdateTopUpSupplier,
} from '../hooks/use-topup-queries';

const VIEW_KEY = 'ms360-topup-suppliers-view';

export function TopUpSupplierListPage() {
  const navigate = useNavigate();
  const { data: suppliers = [], isLoading, error: queryError } =
    useTopUpSuppliers();
  const updateMutation = useUpdateTopUpSupplier();
  const [viewMode, setViewMode] = usePersistedViewMode(VIEW_KEY);
  const error = queryError
    ? getErrorMessage(queryError, 'No se pudieron cargar proveedores')
    : null;

  return (
    <div className="w-full min-w-0 max-w-full space-y-5">
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <TopUpBackToOrders />
          <h1 className="mt-2 font-display text-[24px] font-semibold tracking-tight text-fg">
            Proveedores
          </h1>
          <p className="mt-1.5 text-sm text-fg-muted">
            Marketplaces (LootBar, GamesGo…) y compra propia cuando operes sin
            intermediario.
          </p>
        </div>
        <Button onClick={() => navigate('/app/topups/proveedores/nuevo')}>
          Nuevo proveedor
        </Button>
      </div>
      <TopUpPricesNote />
      <TopUpSectionNav mode="prices" />
      {error ? <p className="text-sm text-brand">{error}</p> : null}
      <PageToolbar
        searchValue=""
        onSearchChange={() => undefined}
        searchPlaceholder="Proveedores"
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />
      {isLoading ? (
        <p className="text-sm text-fg-muted">Cargando…</p>
      ) : suppliers.length === 0 ? (
        <p className="text-sm text-fg-muted">No hay proveedores.</p>
      ) : viewMode === 'grid' ? (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {suppliers.map((supplier) => (
            <li
              key={supplier.id}
              className="min-w-0 rounded-2xl border border-border bg-surface p-4"
            >
              <p className="font-medium text-fg">{supplier.name}</p>
              <dl className="mt-2 space-y-1">
                <EntityMetaRow label="Tipo">
                  {TOPUP_SUPPLIER_KIND_LABELS[supplier.kind]}
                </EntityMetaRow>
                <EntityMetaRow label="Región">
                  {supplier.regionCode ?? '—'}
                </EntityMetaRow>
                <EntityMetaRow label="Estado">
                  {supplier.isActive ? 'Activo' : 'Inactivo'}
                </EntityMetaRow>
              </dl>
              <div className="mt-3 flex gap-2">
                <Button
                  variant="secondary"
                  className="text-xs"
                  onClick={() =>
                    navigate(`/app/topups/proveedores/${supplier.id}/editar`)
                  }
                >
                  Editar
                </Button>
                <Button
                  variant="ghost"
                  className="text-xs"
                  onClick={() =>
                    void updateMutation.mutateAsync({
                      id: supplier.id,
                      dto: { isActive: !supplier.isActive },
                    })
                  }
                >
                  {supplier.isActive ? 'Desactivar' : 'Activar'}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
          {suppliers.map((supplier) => (
            <li
              key={supplier.id}
              className="flex min-w-0 items-center justify-between gap-2 px-3 py-3"
            >
              <p className="min-w-0 truncate text-sm text-fg">
                {supplier.name}
                <span className="text-fg-muted">
                  {' '}
                  · {TOPUP_SUPPLIER_KIND_LABELS[supplier.kind]}
                </span>
              </p>
              <Button
                variant="ghost"
                className="text-xs"
                onClick={() =>
                  navigate(`/app/topups/proveedores/${supplier.id}/editar`)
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
