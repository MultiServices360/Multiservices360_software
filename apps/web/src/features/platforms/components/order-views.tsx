import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PLATFORM_FAMILY_LABELS,
  PLATFORM_ORDER_STATUS_LABELS,
  PLATFORM_TRANSACTION_SOURCES,
  USER_ROLES,
  endDateFromDuration,
} from '@ms360/shared';

import {
  ActionMenu,
  Button,
  ConfirmDangerDialog,
  EntityMetaRow,
  type ActionMenuItem,
} from '../../../shared/ui';
import { useAuthStore } from '../../auth/store/auth-store';
import type { PlatformOrder } from '../api/platforms-api';
import { useDeletePlatformOrder } from '../hooks/use-platform-queries';
import {
  formatPlatformBs,
  formatPlatformDate,
  platformBase,
  type PlatformRouteMenu,
} from '../lib/platform-menu';
import { PlatformOrderDetailModal } from './platform-order-detail-modal';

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

function DayBar({
  ratio,
  label,
  endDate,
}: {
  ratio: number;
  label: string;
  endDate: string;
}) {
  const width = `${Math.max(0, Math.min(100, ratio * 100))}%`;
  return (
    <div className="min-w-0 space-y-1.5 rounded-xl bg-surface-2/40 p-2.5 border border-border/50">
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span className="text-fg-muted font-medium">
          Vigencia: <span className="font-mono tabular-nums text-fg">{label} días</span>
        </span>
        <span className="text-fg-muted">
          Vence: <span className="font-mono tabular-nums text-fg font-medium">{formatPlatformDate(endDate)}</span>
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
        <div
          className="h-full rounded-full bg-brand transition-all duration-300"
          style={{ width }}
        />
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
        className="shrink-0 rounded px-1.5 py-0.5 text-[11px] font-medium text-brand hover:bg-brand-soft transition"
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

function StatusChip({ status }: { status: PlatformOrder['status'] }) {
  const label = PLATFORM_ORDER_STATUS_LABELS[status] ?? status;
  const isRefunded = status === 'REFUNDED';
  const isFailed = status === 'FAILED';
  const isActive = status === 'ACTIVE';

  const config = isRefunded
    ? { tone: 'bg-amber-500/15 text-amber-700 dark:text-amber-400', dot: 'bg-amber-500' }
    : isFailed
      ? { tone: 'bg-red-500/15 text-red-600 dark:text-red-400', dot: 'bg-red-500' }
      : isActive
        ? { tone: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400', dot: 'bg-emerald-500' }
        : { tone: 'bg-surface-2 text-fg', dot: 'bg-fg-muted' };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold ${config.tone}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} aria-hidden />
      {label}
    </span>
  );
}

function buildPlatformOrderMenuItems({
  order,
  menu,
  isAdmin,
  onViewDetail,
  onEdit,
  onRefund,
  onDelete,
}: {
  order: PlatformOrder;
  menu: PlatformRouteMenu;
  isAdmin: boolean;
  onViewDetail: () => void;
  onEdit: () => void;
  onRefund: () => void;
  onDelete: () => void;
}): ActionMenuItem[] {
  const items: ActionMenuItem[] = [
    {
      id: 'view',
      label: 'Ver detalle',
      onSelect: onViewDetail,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
      ),
    },
  ];

  if (order.status !== 'REFUNDED') {
    items.push({
      id: 'refund',
      label: 'Registrar reembolso',
      onSelect: onRefund,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
        </svg>
      ),
    });
  }

  if (isAdmin) {
    items.push({
      id: 'edit',
      label: 'Editar pedido',
      onSelect: onEdit,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5m-1.414-9.414a2 2 0 1 1 2.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      ),
    });

    items.push({
      id: 'delete',
      label: 'Eliminar pedido',
      tone: 'danger',
      onSelect: onDelete,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0 1 16.138 21H7.862a2 2 0 0 1-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v3M4 7h16" />
        </svg>
      ),
    });
  }

  return items;
}

export function PlatformOrderCard({
  order,
  menu,
  onViewDetail,
  onEdit,
  onRefund,
  onDelete,
}: {
  order: PlatformOrder;
  menu: PlatformRouteMenu;
  onViewDetail: () => void;
  onEdit: () => void;
  onRefund: () => void;
  onDelete: () => void;
}) {
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === USER_ROLES.ADMIN;
  const { progress } = order;

  const menuItems = buildPlatformOrderMenuItems({
    order,
    menu,
    isAdmin,
    onViewDetail,
    onEdit,
    onRefund,
    onDelete,
  });

  return (
    <article className="group flex min-w-0 flex-col gap-3 rounded-2xl border border-border/80 bg-surface p-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:border-brand/40 hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition-all duration-200">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="rounded-md bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
              {PLATFORM_FAMILY_LABELS[order.family]}
            </span>
            <StatusChip status={order.status} />
          </div>
          <h3 className="mt-1.5 font-display font-semibold text-fg tracking-tight text-base truncate">
            {order.skuName}
          </h3>
          <p className="truncate text-xs text-fg-muted mt-0.5">
            {order.supplierName}
          </p>
        </div>
        <ActionMenu items={menuItems} label={`Acciones para ${order.skuName}`} />
      </div>

      {/* Price & Margins Row */}
      <div className="flex items-baseline justify-between border-y border-border/60 py-2.5">
        <div>
          <span className="text-[11px] font-medium text-fg-muted uppercase tracking-wider block">
            Precio venta
          </span>
          <span className="font-display text-2xl font-bold tabular-nums tracking-tight text-fg">
            {formatPlatformBs(order.salePriceBs)}
          </span>
        </div>
        <div className="text-right">
          <span className="text-[11px] font-medium text-fg-muted uppercase tracking-wider block">
            Margen
          </span>
          <span className="font-mono text-sm font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
            +{formatPlatformBs(order.profitBs)}
          </span>
        </div>
      </div>

      {/* Progress Bar & Expiration */}
      <DayBar
        ratio={progress.ratio}
        label={`${progress.daysUsed}/${progress.durationDays}`}
        endDate={orderEndDate(order)}
      />

      {/* Metadata */}
      <dl className="space-y-2 text-xs flex-1">
        <EntityMetaRow label={claimCodeLabel(order)}>
          <CopyTxn value={order.supplierTransactionRef} />
        </EntityMetaRow>

        <EntityMetaRow label="Cliente">
          <div className="truncate">
            {order.customerName ? (
              <span className="font-medium text-fg">{order.customerName}</span>
            ) : null}
            {order.whatsapp ? (
              <a
                href={`https://wa.me/${order.whatsapp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="ml-1.5 font-medium text-brand hover:underline"
              >
                {order.whatsapp}
              </a>
            ) : !order.customerName ? (
              <span className="text-fg-muted">Sin contacto</span>
            ) : null}
          </div>
        </EntityMetaRow>

        {order.claimId ? (
          <EntityMetaRow label="Reclamo">
            <span className="font-mono text-[11px] text-fg truncate block">
              {order.claimId}
            </span>
          </EntityMetaRow>
        ) : null}

        {order.notes ? (
          <EntityMetaRow label="Notas">
            <span className="text-[11px] text-fg truncate block">
              {order.notes}
            </span>
          </EntityMetaRow>
        ) : null}
      </dl>

      {/* Financial stats */}
      <div className="flex items-center justify-between gap-2 rounded-xl bg-surface-2/50 px-3 py-2 text-[11px]">
        <span className="text-fg-muted">
          Consumido{' '}
          <span className="font-mono font-medium tabular-nums text-fg">
            {formatPlatformBs(progress.consumedBs)}
          </span>
        </span>
        <span className="text-fg-muted">
          A devolver{' '}
          <span className="font-mono font-medium tabular-nums text-brand">
            {formatPlatformBs(progress.refundBs)}
          </span>
        </span>
      </div>

      {/* Footer buttons */}
      <div className="flex items-center gap-2 pt-2 border-t border-border/60">
        <Button
          variant="secondary"
          className="text-xs flex-1"
          onClick={onViewDetail}
        >
          Ver detalle
        </Button>

        {order.status !== 'REFUNDED' ? (
          <Button
            variant="outlineBrand"
            className="text-xs flex-1"
            onClick={onRefund}
          >
            Reembolso
          </Button>
        ) : null}
      </div>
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
  const navigate = useNavigate();
  const [detailOrder, setDetailOrder] = useState<PlatformOrder | null>(null);
  const [orderToDelete, setOrderToDelete] = useState<PlatformOrder | null>(null);
  const deleteMutation = useDeletePlatformOrder();

  const handleDelete = async () => {
    if (!orderToDelete) return;
    try {
      await deleteMutation.mutateAsync(orderToDelete.id);
      setOrderToDelete(null);
    } catch {
      // Handled by react-query
    }
  };

  return (
    <>
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {orders.map((order) => (
          <PlatformOrderCard
            key={order.id}
            order={order}
            menu={menu}
            onViewDetail={() => setDetailOrder(order)}
            onEdit={() => navigate(`${platformBase(menu)}/pedidos/${order.id}/editar`)}
            onRefund={() => navigate(`${platformBase(menu)}/pedidos/${order.id}/reembolso`)}
            onDelete={() => setOrderToDelete(order)}
          />
        ))}
      </div>

      <PlatformOrderDetailModal
        order={detailOrder}
        menu={menu}
        onClose={() => setDetailOrder(null)}
      />

      <ConfirmDangerDialog
        open={Boolean(orderToDelete)}
        title="¿Eliminar pedido de plataforma?"
        description={
          orderToDelete ? (
            <span>
              Esta acción eliminará el pedido <strong>{orderToDelete.skuName}</strong> ({orderToDelete.supplierTransactionRef}).
              Se sincronizarán atómicamente la caja y los reportes financieros.
            </span>
          ) : null
        }
        confirmLabel="Sí, eliminar pedido"
        isConfirming={deleteMutation.isPending}
        onConfirm={handleDelete}
        onClose={() => setOrderToDelete(null)}
      />
    </>
  );
}

export function PlatformOrderListView({
  orders,
  menu,
}: {
  orders: PlatformOrder[];
  menu: PlatformRouteMenu;
}) {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === USER_ROLES.ADMIN;

  const [detailOrder, setDetailOrder] = useState<PlatformOrder | null>(null);
  const [orderToDelete, setOrderToDelete] = useState<PlatformOrder | null>(null);
  const deleteMutation = useDeletePlatformOrder();

  const handleDelete = async () => {
    if (!orderToDelete) return;
    try {
      await deleteMutation.mutateAsync(orderToDelete.id);
      setOrderToDelete(null);
    } catch {
      // Handled by react-query
    }
  };

  return (
    <>
      <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
        {orders.map((order) => {
          const menuItems = buildPlatformOrderMenuItems({
            order,
            menu,
            isAdmin,
            onViewDetail: () => setDetailOrder(order),
            onEdit: () => navigate(`${platformBase(menu)}/pedidos/${order.id}/editar`),
            onRefund: () => navigate(`${platformBase(menu)}/pedidos/${order.id}/reembolso`),
            onDelete: () => setOrderToDelete(order),
          });

          return (
            <li
              key={order.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between hover:bg-surface-2/40 transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
                    {PLATFORM_FAMILY_LABELS[order.family]}
                  </span>
                  <p className="truncate text-sm font-semibold text-fg">
                    {order.skuName}
                  </p>
                  <StatusChip status={order.status} />
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fg-muted">
                  <span>{order.supplierName}</span>
                  <span>·</span>
                  <span className="font-mono">Ref: {order.supplierTransactionRef}</span>
                  {order.whatsapp ? (
                    <>
                      <span>·</span>
                      <span>
                        WhatsApp:{' '}
                        <a
                          href={`https://wa.me/${order.whatsapp.replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium text-brand hover:underline"
                        >
                          {order.whatsapp}
                        </a>
                      </span>
                    </>
                  ) : null}
                  <span>·</span>
                  <span>Vence: {formatPlatformDate(orderEndDate(order))}</span>
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                <div className="text-right">
                  <p className="font-display text-lg font-bold tabular-nums text-fg">
                    {formatPlatformBs(order.salePriceBs)}
                  </p>
                  <p className="font-mono text-[11px] font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                    +{formatPlatformBs(order.profitBs)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    className="text-xs"
                    onClick={() => setDetailOrder(order)}
                  >
                    Detalle
                  </Button>

                  {order.status !== 'REFUNDED' ? (
                    <Button
                      variant="outlineBrand"
                      className="text-xs"
                      onClick={() => navigate(`${platformBase(menu)}/pedidos/${order.id}/reembolso`)}
                    >
                      Reembolso
                    </Button>
                  ) : null}

                  <ActionMenu items={menuItems} label={`Acciones para ${order.skuName}`} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <PlatformOrderDetailModal
        order={detailOrder}
        menu={menu}
        onClose={() => setDetailOrder(null)}
      />

      <ConfirmDangerDialog
        open={Boolean(orderToDelete)}
        title="¿Eliminar pedido de plataforma?"
        description={
          orderToDelete ? (
            <span>
              Esta acción eliminará el pedido <strong>{orderToDelete.skuName}</strong> ({orderToDelete.supplierTransactionRef}).
              Se sincronizarán atómicamente la caja y los reportes financieros.
            </span>
          ) : null
        }
        confirmLabel="Sí, eliminar pedido"
        isConfirming={deleteMutation.isPending}
        onConfirm={handleDelete}
        onClose={() => setOrderToDelete(null)}
      />
    </>
  );
}
