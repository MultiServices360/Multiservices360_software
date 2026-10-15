import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TOPUP_SKU_KIND_LABELS,
  TOPUP_SUPPLIER_KIND_LABELS,
} from '@ms360/shared';

import { formatBs } from '../../dashboard/lib/dashboard-metrics';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import {
  TopUpBackToOrders,
  TopUpPricesNote,
  TopUpSectionNav,
} from '../components/topup-section-nav';
import { useTopUpComparison, useTopUpSkus } from '../hooks/use-topup-queries';

function formatUsd(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

export function TopUpComparePage() {
  const [skuId, setSkuId] = useState('');
  const { data: skus = [] } = useTopUpSkus();
  const { data, isLoading, error: queryError } = useTopUpComparison(
    skuId || undefined,
  );
  const error = queryError
    ? getErrorMessage(queryError, 'No se pudo cargar la comparación')
    : null;

  const rows = data?.rows ?? [];
  const fx = data?.fxRateBs ?? 0;
  const activeSkus = useMemo(
    () => skus.filter((sku) => sku.isActive),
    [skus],
  );

  return (
    <div className="w-full min-w-0 max-w-full space-y-5">
      <div>
        <TopUpBackToOrders />
        <h1 className="mt-2 font-display text-[24px] leading-none font-semibold tracking-tight text-fg sm:text-[28px]">
          Comparar proveedores
        </h1>
        <p className="mt-1.5 text-sm text-fg-muted">
          Costo por unidad según ofertas activas. Tipo de cambio actual:{' '}
          {fx > 0 ? `${fx} Bs/USD` : 'configurá el dólar en Ajustes'}.
        </p>
      </div>

      <TopUpPricesNote />
      <TopUpSectionNav mode="prices" />

      <label className="block max-w-md space-y-1">
        <span className="text-sm font-medium text-fg">SKU</span>
        <select
          className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm text-fg"
          value={skuId}
          onChange={(e) => setSkuId(e.target.value)}
        >
          <option value="">Todos</option>
          {activeSkus.map((sku) => (
            <option key={sku.id} value={sku.id}>
              {sku.name}
            </option>
          ))}
        </select>
      </label>

      {error ? <p className="text-sm text-brand">{error}</p> : null}
      {isLoading ? (
        <p className="text-sm text-fg-muted">Comparando…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-fg-muted">
          No hay SKUs activos. Cargá el catálogo y las ofertas.
        </p>
      ) : (
        <ul className="space-y-3">
          {rows.map((row) => (
            <li
              key={row.skuId}
              className="min-w-0 rounded-2xl border border-border bg-surface p-4"
            >
              <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <div className="min-w-0">
                  <p className="font-medium text-fg">{row.skuName}</p>
                  <p className="text-sm text-fg-muted">
                    {TOPUP_SKU_KIND_LABELS[row.skuKind]} · {row.baseUnits}
                    {row.bonusUnits > 0 ? ` + ${row.bonusUnits} bonus` : ''}{' '}
                    unidades
                    {row.officialUsdHint != null
                      ? ` · shop ref. ${formatUsd(row.officialUsdHint)}`
                      : ''}
                  </p>
                </div>
                <Link
                  to="/app/topups/nueva"
                  className="text-sm font-medium text-brand"
                >
                  Vender este
                </Link>
              </div>
              {row.offers.length === 0 ? (
                <p className="mt-3 text-sm text-fg-muted">Sin ofertas activas.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {row.offers.map((offer) => (
                    <li
                      key={offer.offerId}
                      className="flex min-w-0 flex-col gap-0.5 rounded-xl border border-border/70 px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <p className="min-w-0 truncate text-sm text-fg">
                        {offer.supplierName}
                        <span className="text-fg-muted">
                          {' '}
                          · {TOPUP_SUPPLIER_KIND_LABELS[offer.supplierKind]}
                          {offer.regionCode ? ` · ${offer.regionCode}` : ''}
                        </span>
                        {offer.isCheapest ? (
                          <span className="ml-2 text-[11px] font-semibold text-brand">
                            más barato
                          </span>
                        ) : null}
                      </p>
                      <p className="shrink-0 text-sm tabular-nums text-fg">
                        {formatUsd(offer.costUsd)}
                        {fx > 0 ? ` · ${formatBs(offer.costBs)}` : ''}
                        {offer.costPerUnitUsd != null
                          ? ` · ${formatUsd(offer.costPerUnitUsd)}/u`
                          : ''}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
