import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PLATFORM_FAMILY_LABELS,
  PLATFORM_SUPPLIER_KIND_LABELS,
} from '@ms360/shared';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button } from '../../../shared/ui';
import { PlatformSectionNav } from '../components/section-nav';
import {
  usePlatformOffers,
  usePlatformSkus,
  usePlatformSuppliers,
  useUpdatePlatformSku,
} from '../hooks/use-platform-queries';
import {
  formatPlatformBs,
  platformBase,
  routeMenuToApi,
  type PlatformRouteMenu,
} from '../lib/platform-menu';

export function PlatformCatalogPage({ menu }: { menu: PlatformRouteMenu }) {
  const navigate = useNavigate();
  const base = platformBase(menu);
  const apiMenu = routeMenuToApi(menu);
  const { data: skus = [], isLoading: skusLoading } = usePlatformSkus(apiMenu);
  const { data: suppliers = [], isLoading: suppliersLoading } =
    usePlatformSuppliers();
  const { data: offers = [] } = usePlatformOffers();
  const updateSku = useUpdatePlatformSku();
  const [actionError, setActionError] = useState<string | null>(null);
  const skuIds = new Set(skus.map((sku) => sku.id));
  const visibleOffers = offers.filter((offer) => skuIds.has(offer.skuId));

  async function toggleActive(id: string, isActive: boolean) {
    setActionError(null);
    try {
      await updateSku.mutateAsync({ id, dto: { isActive } });
    } catch (error) {
      setActionError(
        getErrorMessage(error, 'No se pudo actualizar el producto'),
      );
    }
  }

  return (
    <div className="w-full min-w-0 max-w-full space-y-5">
      <div>
        <h1 className="font-display text-[24px] font-semibold tracking-tight text-fg">
          Catálogo
        </h1>
        <p className="mt-1.5 text-sm text-fg-muted">
          Productos, proveedores y un costo de referencia. Cada venta usa el
          precio del comprobante.
        </p>
      </div>
      <PlatformSectionNav menu={menu} />
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-fg">Productos</h2>
          <Button onClick={() => navigate(`${base}/skus/nuevo`)}>
            Nuevo producto
          </Button>
        </div>
        {actionError ? (
          <p className="text-sm text-brand">{actionError}</p>
        ) : null}
        {skusLoading ? (
          <p className="text-sm text-fg-muted">Cargando…</p>
        ) : skus.length === 0 ? (
          <p className="text-sm text-fg-muted">Todavía no hay productos.</p>
        ) : (
          <ul className="grid min-w-0 grid-cols-1 gap-2 lg:grid-cols-2">
            {skus.map((sku) => {
              const pending =
                updateSku.isPending && updateSku.variables?.id === sku.id;
              return (
                <li
                  key={sku.id}
                  className="min-w-0 rounded-2xl border border-border bg-surface p-4"
                >
                  <p className="truncate text-sm font-semibold text-fg">
                    {sku.name}
                  </p>
                  <p className="mt-1 text-[12px] text-fg-muted">
                    {PLATFORM_FAMILY_LABELS[sku.family]}
                    {sku.screenCount ? ` · ${sku.screenCount} pantalla` : ''}
                    {` · ${sku.defaultDurationDays} días`}
                    {sku.isActive ? '' : ' · inactivo'}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      onClick={() => navigate(`${base}/skus/${sku.id}/editar`)}
                    >
                      Editar
                    </Button>
                    <Button
                      variant="ghost"
                      disabled={pending}
                      title={
                        sku.isActive
                          ? 'Se oculta en Nueva venta. Las ventas anteriores quedan.'
                          : 'Vuelve a aparecer en Nueva venta.'
                      }
                      onClick={() => void toggleActive(sku.id, !sku.isActive)}
                    >
                      {pending
                        ? 'Guardando…'
                        : sku.isActive
                          ? 'Desactivar'
                          : 'Activar'}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-fg">Proveedores</h2>
          <Button
            variant="secondary"
            onClick={() => navigate(`${base}/proveedores/nuevo`)}
          >
            Nuevo proveedor
          </Button>
        </div>
        {suppliersLoading ? (
          <p className="text-sm text-fg-muted">Cargando…</p>
        ) : (
          <ul className="grid min-w-0 grid-cols-1 gap-2 lg:grid-cols-2">
            {suppliers.map((supplier) => (
              <li key={supplier.id}>
                <button
                  type="button"
                  className="w-full min-w-0 rounded-2xl border border-border bg-surface p-4 text-left transition-colors hover:bg-surface-2"
                  onClick={() =>
                    navigate(`${base}/proveedores/${supplier.id}/editar`)
                  }
                >
                  <p className="truncate text-sm font-semibold text-fg">
                    {supplier.name}
                  </p>
                  <p className="mt-1 text-[12px] text-fg-muted">
                    {PLATFORM_SUPPLIER_KIND_LABELS[supplier.kind]}
                    {supplier.isActive ? '' : ' · inactivo'}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-fg">Costo de referencia</h2>
          <Button
            variant="secondary"
            onClick={() => navigate(`${base}/ofertas/nueva`)}
          >
            Nueva referencia
          </Button>
        </div>
        {visibleOffers.length === 0 ? (
          <p className="text-sm text-fg-muted">
            Sin referencia. La venta igual se puede cargar con el comprobante.
          </p>
        ) : (
          <ul className="space-y-2">
            {visibleOffers.map((offer) => (
              <li
                key={offer.id}
                className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-border bg-surface px-3 py-2"
              >
                <p className="min-w-0 truncate text-sm text-fg">
                  {offer.skuName} · {offer.supplierName}
                </p>
                <span className="shrink-0 font-mono text-sm tabular-nums">
                  {formatPlatformBs(offer.referenceCostBs)}
                </span>
              </li>
            ))}
          </ul>
        )}
        <Link to={base} className="inline-block text-sm text-fg-muted hover:text-fg">
          ← Volver a pedidos
        </Link>
      </section>
    </div>
  );
}
