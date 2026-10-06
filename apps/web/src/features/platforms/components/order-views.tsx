import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PLATFORM_FAMILY_LABELS,
  PLATFORM_ORDER_STATUS_LABELS,
  PLATFORM_TRANSACTION_SOURCES,
  endDateFromDuration,
} from '@ms360/shared';

import { Button, EntityMetaRow } from '../../../shared/ui';
import type { PlatformOrder } from '../api/platforms-api';
import {
  formatPlatformBs,
  formatPlatformDate,
  platformBase,
  type PlatformRouteMenu,
} from '../lib/platform-menu';

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const PERSONAL_CLAIM_CODE = /^MS-\d{8}-[A-Z0-9]+-[A-Z0-9]{4}$/;

function isPersonalClaimCode(value: string): boolean {
  return PERSONAL_CLAIM_CODE.test(value.trim().toUpperCase());
}

function claimCodeLabel(order: PlatformOrder): string {
  if (
    order.transactionSource === PLATFORM_TRANSACTION_SOURCES.PERSONAL ||
    isPersonalClaimCode(order.supplierTransactionRef)
  ) {
    return 'Código propio';
  }
  return 'Nro. transacción proveedor';
}

function orderEndDate(order: PlatformOrder): string {
  if (DATE_ONLY.test(order.endsAt)) return order.endsAt;
  if (DATE_ONLY.test(order.startsAt) && order.durationDays >= 1) {
    return endDateFromDuration(order.startsAt, order.durationDays);
  }
  return order.endsAt;
}

function DayBar({ ratio, label }: { ratio: number; label: string }) {
  const width = `${Math.max(0, Math.min(100, ratio * 100))}%`;
  return (
    <div className="min-w-0 space-y-1">
      <div className="flex items-center justify-between gap-2 text-[12px] text-fg-muted">
        <span>Días</span>
        <span className="font-mono tabular-nums text-fg">{label}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full bg-brand" style={{ width }} />
      </div>
    </div>
  );
}

function CopyTxn({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <span className="min-w-0 truncate font-mono text-[12px]">{value}</span>
      <button
        type="button"
        className="shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-brand hover:bg-brand-soft"
        onClick={() => {
          void navigator.clipboard.writeText(value).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1200);
          });
        }}
      >
        {copied ? 'Copiado' : 'Copiar'}
      </button>
    </span>
  );
}

export function PlatformOrderCard({
  order,
  menu,
}: {
  order: PlatformOrder;
  menu: PlatformRouteMenu;
}) {
  const navigate = useNavigate();
  const { progress } = order;
  return (
    <article className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-surface p-4">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-fg">{order.skuName}</h2>
          <p className="mt-0.5 truncate text-[12px] text-fg-muted">
            {PLATFORM_FAMILY_LABELS[order.family]} · {order.supplierName}
          </p>
        </div>
        <span className="shrink-0 rounded-md bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-fg">
          {PLATFORM_ORDER_STATUS_LABELS[order.status]}
        </span>
      </div>
      <dl className="space-y-2">
        <EntityMetaRow label={claimCodeLabel(order)}>
          <CopyTxn value={order.supplierTransactionRef} />
        </EntityMetaRow>
        <EntityMetaRow label="Inicio">
          {formatPlatformDate(order.startsAt)}
        </EntityMetaRow>
        <EntityMetaRow label="Final">
          {formatPlatformDate(orderEndDate(order))}
        </EntityMetaRow>
        <EntityMetaRow label="Cliente">
          {order.customerName ?? order.whatsapp ?? 'Sin contacto'}
        </EntityMetaRow>
        <EntityMetaRow label="Venta">
          <span className="font-mono tabular-nums">
            {formatPlatformBs(order.salePriceBs)}
          </span>
        </EntityMetaRow>
      </dl>
      <DayBar
        ratio={progress.ratio}
        label={`${progress.daysUsed}/${progress.durationDays}`}
      />
      <div className="flex items-center justify-between gap-2 text-[12px]">
        <span className="text-fg-muted">
          Consumido{' '}
          <span className="font-mono tabular-nums text-fg">
            {formatPlatformBs(progress.consumedBs)}
          </span>
        </span>
        <span className="text-fg-muted">
          A devolver{' '}
          <span className="font-mono tabular-nums text-fg">
            {formatPlatformBs(progress.refundBs)}
          </span>
        </span>
      </div>
      {order.status !== 'REFUNDED' ? (
        <Button
          variant="secondary"
          onClick={() =>
            navigate(`${platformBase(menu)}/pedidos/${order.id}/reembolso`)
          }
        >
          Registrar reembolso
        </Button>
      ) : null}
    </article>
  );
}

export function PlatformOrderGridView({
  orders,
  menu,
}: {
  orders: PlatformOrder[];
  menu: PlatformRouteMenu;
}) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-2">
      {orders.map((order) => (
        <PlatformOrderCard key={order.id} order={order} menu={menu} />
      ))}
    </div>
  );
}

export function PlatformOrderListView({
  orders,
  menu,
}: {
  orders: PlatformOrder[];
  menu: PlatformRouteMenu;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {orders.map((order) => (
        <PlatformOrderCard key={order.id} order={order} menu={menu} />
      ))}
    </div>
  );
}
