import { TOPUP_ORDER_STATUSES, type TopUpOrderStatus } from '@ms360/shared';

import { formatBs } from '../../dashboard/lib/dashboard-metrics';
import { Button } from '../../../shared/ui';
import type { TopUpOrder } from '../api/topup-api';

function formatUsd(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

function Chip({
  children,
  tone,
}: {
  children: string;
  tone: 'quiet' | 'attention';
}) {
  return (
    <span
      className={[
        'shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold',
        tone === 'attention'
          ? 'bg-brand-soft text-brand'
          : 'bg-surface-2 text-fg-muted',
      ].join(' ')}
    >
      {children}
    </span>
  );
}

function paymentLabel(order: TopUpOrder): string {
  if (order.status === TOPUP_ORDER_STATUSES.FAILED) return 'No se hizo';
  return order.saleId ? 'En caja' : 'Por cobrar';
}

function deliveryLabel(status: TopUpOrderStatus): string | null {
  if (status === TOPUP_ORDER_STATUSES.FAILED) return null;
  return status === TOPUP_ORDER_STATUSES.DELIVERED
    ? 'Monedas entregadas'
    : 'Monedas pendientes';
}

export type TopUpOrderActions = {
  onCollect: (id: string) => void;
  onDeliver: (id: string) => void;
  onFail: (id: string) => void;
  pendingId: string | null;
};

function OrderActions({
  order,
  actions,
}: {
  order: TopUpOrder;
  actions: TopUpOrderActions;
}) {
  const unpaid =
    order.saleId == null && order.status !== TOPUP_ORDER_STATUSES.FAILED;
  const busy = actions.pendingId === order.id;
  if (!unpaid && order.status !== TOPUP_ORDER_STATUSES.PENDING) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {unpaid ? (
        <Button
          className="text-xs"
          disabled={busy}
          onClick={() => actions.onCollect(order.id)}
        >
          Confirmar cobro
        </Button>
      ) : null}
      {order.status === TOPUP_ORDER_STATUSES.PENDING ? (
        <Button
          variant="secondary"
          className="text-xs"
          disabled={busy}
          onClick={() => actions.onDeliver(order.id)}
        >
          Marcar entregadas
        </Button>
      ) : null}
      {unpaid ? (
        <Button
          variant="ghost"
          className="text-xs"
          disabled={busy}
          onClick={() => actions.onFail(order.id)}
        >
          No se hizo
        </Button>
      ) : null}
    </div>
  );
}

function OrderFacts({ order }: { order: TopUpOrder }) {
  const delivery = deliveryLabel(order.status);
  const attention = order.saleId == null && order.status !== 'FAILED';
  return (
    <div className="flex flex-wrap gap-1.5">
      <Chip tone={attention ? 'attention' : 'quiet'}>{paymentLabel(order)}</Chip>
      {delivery ? <Chip tone="quiet">{delivery}</Chip> : null}
    </div>
  );
}

export function TopUpOrderGridView({
  orders,
  actions,
}: {
  orders: TopUpOrder[];
  actions: TopUpOrderActions;
}) {
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {orders.map((order) => (
        <li
          key={order.id}
          className="flex min-w-0 flex-col rounded-2xl border border-border/80 bg-surface p-4 shadow-[0_8px_24px_rgba(40,10,10,0.04)]"
        >
          <div className="flex min-w-0 items-start justify-between gap-3">
            <p className="min-w-0 truncate font-medium text-fg">{order.skuName}</p>
            <p className="shrink-0 font-display text-xl font-semibold tabular-nums tracking-tight text-fg">
              {formatBs(order.salePriceBs)}
            </p>
          </div>
          <p className="mt-1 truncate text-sm text-fg-muted">
            {order.customerWhatsapp}
          </p>
          <div className="mt-3">
            <OrderFacts order={order} />
          </div>
          <p className="mt-3 text-[12px] text-fg-muted">
            {order.supplierName} · {formatUsd(order.costUsd)} · margen{' '}
            {formatBs(order.profitBs)}
          </p>
          <p className="truncate text-[12px] text-fg-muted">
            {order.trainerNickname ?? 'Sin entrenador'}
            {order.ptcUsername ? ` · ${order.ptcUsername}` : ''}
          </p>
          {order.claimId ? (
            <p className="mt-1 font-mono text-[11px] text-fg-muted">
              Reclamo {order.claimId.slice(0, 8)}
            </p>
          ) : null}
          <OrderActions order={order} actions={actions} />
        </li>
      ))}
    </ul>
  );
}

export function TopUpOrderListView({
  orders,
  actions,
}: {
  orders: TopUpOrder[];
  actions: TopUpOrderActions;
}) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
      {orders.map((order) => (
        <li key={order.id} className="min-w-0 px-3 py-3 sm:px-4">
          <div className="flex min-w-0 items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-fg">{order.skuName}</p>
              <p className="truncate text-[12px] text-fg-muted">
                {order.customerWhatsapp}
              </p>
            </div>
            <p className="shrink-0 font-display text-lg font-semibold tabular-nums text-fg">
              {formatBs(order.salePriceBs)}
            </p>
          </div>
          <div className="mt-2">
            <OrderFacts order={order} />
          </div>
          <OrderActions order={order} actions={actions} />
        </li>
      ))}
    </ul>
  );
}
