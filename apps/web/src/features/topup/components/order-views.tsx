import {
  TOPUP_ORDER_STATUS_LABELS,
  TOPUP_SKU_KIND_LABELS,
  type TopUpOrderStatus,
} from '@ms360/shared';

import { formatBs } from '../../dashboard/lib/dashboard-metrics';
import { EntityMetaRow } from '../../../shared/ui';
import type { TopUpOrder } from '../api/topup-api';

function formatUsd(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

function statusTone(status: TopUpOrderStatus): string {
  if (status === 'DELIVERED') {
    return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400';
  }
  if (status === 'FAILED') {
    return 'bg-brand/10 text-brand';
  }
  return 'bg-amber-500/10 text-amber-800 dark:text-amber-400';
}

export function TopUpOrderGridView({ orders }: { orders: TopUpOrder[] }) {
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {orders.map((order) => (
        <li
          key={order.id}
          className="min-w-0 rounded-2xl border border-border/80 bg-surface p-4 shadow-[0_8px_24px_rgba(40,10,10,0.04)]"
        >
          <div className="flex min-w-0 items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-medium text-fg">{order.skuName}</p>
              <p className="mt-0.5 truncate text-sm text-fg-muted">
                {order.supplierName}
              </p>
            </div>
            <span
              className={[
                'shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold',
                statusTone(order.status),
              ].join(' ')}
            >
              {TOPUP_ORDER_STATUS_LABELS[order.status]}
            </span>
          </div>
          <dl className="mt-3 space-y-1.5">
            <EntityMetaRow label="WhatsApp">{order.customerWhatsapp}</EntityMetaRow>
            <EntityMetaRow label="Entrenador">
              {order.trainerNickname ?? '—'}
            </EntityMetaRow>
            <EntityMetaRow label="PTC">{order.ptcUsername ?? '—'}</EntityMetaRow>
            <EntityMetaRow label="Costo">
              {formatUsd(order.costUsd)} · {formatBs(order.costBs)}
            </EntityMetaRow>
            <EntityMetaRow label="Venta">{formatBs(order.salePriceBs)}</EntityMetaRow>
            <EntityMetaRow label="Margen">{formatBs(order.profitBs)}</EntityMetaRow>
            <EntityMetaRow label="Reclamo">{order.claimId.slice(0, 8)}</EntityMetaRow>
          </dl>
        </li>
      ))}
    </ul>
  );
}

export function TopUpOrderListView({ orders }: { orders: TopUpOrder[] }) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
      {orders.map((order) => (
        <li key={order.id} className="min-w-0 px-3 py-3 sm:px-4">
          <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-fg">
                {order.skuName}
                <span className="text-fg-muted">
                  {' '}
                  · {TOPUP_SKU_KIND_LABELS[order.skuKind]}
                </span>
              </p>
              <p className="truncate text-[12px] text-fg-muted">
                {order.customerWhatsapp} · {order.supplierName}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3 text-sm">
              <span className="tabular-nums text-fg">
                {formatBs(order.salePriceBs)}
              </span>
              <span
                className={[
                  'rounded-full px-2 py-0.5 text-[11px] font-semibold',
                  statusTone(order.status),
                ].join(' ')}
              >
                {TOPUP_ORDER_STATUS_LABELS[order.status]}
              </span>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
