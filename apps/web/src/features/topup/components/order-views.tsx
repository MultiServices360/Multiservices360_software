import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TOPUP_ORDER_STATUSES,
  USER_ROLES,
  type TopUpOrderStatus,
} from '@ms360/shared';

import {
  ActionMenu,
  Button,
  ConfirmDangerDialog,
  EntityMetaRow,
  type ActionMenuItem,
} from '../../../shared/ui';
import { formatBs } from '../../dashboard/lib/dashboard-metrics';
import { useAuthStore } from '../../auth/store/auth-store';
import type { TopUpOrder } from '../api/topup-api';
import { useDeleteTopUpOrder } from '../hooks/use-topup-queries';
import { TopUpOrderDetailModal } from './topup-order-detail-modal';

function formatUsd(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

function CopyButton({ value, label }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      className="shrink-0 rounded px-1.5 py-0.5 text-[11px] font-medium text-brand hover:bg-brand-soft transition"
      title={label ?? 'Copiar'}
      onClick={() => {
        void navigator.clipboard.writeText(value).then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1200);
        });
      }}
    >
      {copied ? 'Copiado' : 'Copiar'}
    </button>
  );
}

function StatusChip({
  label,
  tone,
}: {
  label: string;
  tone: 'emerald' | 'amber' | 'sky' | 'red' | 'neutral';
}) {
  const config = {
    emerald: {
      tone: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
      dot: 'bg-emerald-500',
    },
    amber: {
      tone: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
      dot: 'bg-amber-500',
    },
    sky: {
      tone: 'bg-sky-500/15 text-sky-700 dark:text-sky-400',
      dot: 'bg-sky-500',
    },
    red: {
      tone: 'bg-red-500/15 text-red-600 dark:text-red-400',
      dot: 'bg-red-500',
    },
    neutral: {
      tone: 'bg-surface-2 text-fg-muted',
      dot: 'bg-fg-muted',
    },
  }[tone];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold ${config.tone}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} aria-hidden />
      {label}
    </span>
  );
}

export type TopUpOrderActions = {
  onCollect: (id: string) => void;
  onDeliver: (id: string) => void;
  onFail: (id: string) => void;
  pendingId: string | null;
};

function OrderStatusBadges({ order }: { order: TopUpOrder }) {
  const isFailed = order.status === TOPUP_ORDER_STATUSES.FAILED;
  const isDelivered = order.status === TOPUP_ORDER_STATUSES.DELIVERED;
  const isPending = order.status === TOPUP_ORDER_STATUSES.PENDING;
  const isPaid = Boolean(order.saleId);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {isFailed ? (
        <StatusChip label="No se hizo" tone="red" />
      ) : isPaid ? (
        <StatusChip label="En caja" tone="emerald" />
      ) : (
        <StatusChip label="Por cobrar" tone="amber" />
      )}

      {!isFailed ? (
        isDelivered ? (
          <StatusChip label="Monedas entregadas" tone="emerald" />
        ) : isPending ? (
          <StatusChip label="Monedas pendientes" tone="sky" />
        ) : null
      ) : null}
    </div>
  );
}

function buildOrderMenuItems({
  order,
  isAdmin,
  onViewDetail,
  onEdit,
  onDelete,
}: {
  order: TopUpOrder;
  isAdmin: boolean;
  onViewDetail: () => void;
  onEdit: () => void;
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

export function TopUpOrderGridView({
  orders,
  actions,
}: {
  orders: TopUpOrder[];
  actions: TopUpOrderActions;
}) {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === USER_ROLES.ADMIN;

  const [detailOrder, setDetailOrder] = useState<TopUpOrder | null>(null);
  const [orderToDelete, setOrderToDelete] = useState<TopUpOrder | null>(null);
  const deleteMutation = useDeleteTopUpOrder();

  const handleDelete = async () => {
    if (!orderToDelete) return;
    try {
      await deleteMutation.mutateAsync(orderToDelete.id);
      setOrderToDelete(null);
    } catch {
      // Handled by react-query / notification
    }
  };

  return (
    <>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {orders.map((order) => {
          const unpaid =
            order.saleId == null && order.status !== TOPUP_ORDER_STATUSES.FAILED;
          const isPendingDelivery = order.status === TOPUP_ORDER_STATUSES.PENDING;
          const busy = actions.pendingId === order.id;

          const menuItems = buildOrderMenuItems({
            order,
            isAdmin,
            onViewDetail: () => setDetailOrder(order),
            onEdit: () => navigate(`/app/topups/pedidos/${order.id}/editar`),
            onDelete: () => setOrderToDelete(order),
          });

          return (
            <li
              key={order.id}
              className="group flex min-w-0 flex-col rounded-2xl border border-border/80 bg-surface p-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:border-brand/40 hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition-all duration-200"
            >
              {/* Header: Sku & Actions Menu */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <h3 className="font-display font-semibold text-fg tracking-tight text-base truncate">
                    {order.skuName}
                  </h3>
                  <div className="mt-1.5">
                    <OrderStatusBadges order={order} />
                  </div>
                </div>
                <ActionMenu items={menuItems} label={`Acciones para ${order.skuName}`} />
              </div>

              {/* Price & Margins Row */}
              <div className="mt-3.5 flex items-baseline justify-between border-y border-border/60 py-2.5">
                <div>
                  <span className="text-[11px] font-medium text-fg-muted uppercase tracking-wider block">
                    Precio venta
                  </span>
                  <span className="font-display text-2xl font-bold tabular-nums tracking-tight text-fg">
                    {formatBs(order.salePriceBs)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-medium text-fg-muted uppercase tracking-wider block">
                    Margen
                  </span>
                  <span className="font-mono text-sm font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                    +{formatBs(order.profitBs)}
                  </span>
                </div>
              </div>

              {/* Metadata details */}
              <dl className="mt-3 space-y-2 flex-1 text-xs">
                <EntityMetaRow label="Cliente">
                  <div className="flex items-center gap-1.5 truncate">
                    <a
                      href={`https://wa.me/${order.customerWhatsapp.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-brand hover:underline truncate"
                    >
                      {order.customerWhatsapp}
                    </a>
                    <CopyButton value={order.customerWhatsapp} label="Copiar WhatsApp" />
                  </div>
                </EntityMetaRow>

                <EntityMetaRow label="Proveedor">
                  <span className="truncate text-fg">
                    {order.supplierName} <span className="text-fg-muted font-mono">({formatUsd(order.costUsd)})</span>
                  </span>
                </EntityMetaRow>

                <EntityMetaRow label="Entrenador">
                  <span className="truncate text-fg">
                    {order.trainerNickname || <span className="text-fg-muted">Sin nombre</span>}
                  </span>
                </EntityMetaRow>

                {order.ptcUsername ? (
                  <EntityMetaRow label="Usuario PTC">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="truncate font-mono text-fg">{order.ptcUsername}</span>
                      <CopyButton value={order.ptcUsername} label="Copiar usuario PTC" />
                    </div>
                  </EntityMetaRow>
                ) : null}

                {order.claimId ? (
                  <EntityMetaRow label="Nro. Reclamo">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="truncate font-mono text-[11px] text-fg">{order.claimId}</span>
                      <CopyButton value={order.claimId} label="Copiar código de reclamo" />
                    </div>
                  </EntityMetaRow>
                ) : null}
              </dl>

              {/* Footer: Operational workflow buttons & Quick detail */}
              <div className="mt-4 pt-3 border-t border-border/60 flex flex-wrap items-center gap-2">
                {unpaid ? (
                  <Button
                    className="text-xs flex-1"
                    disabled={busy}
                    onClick={() => actions.onCollect(order.id)}
                  >
                    Confirmar cobro
                  </Button>
                ) : null}

                {isPendingDelivery ? (
                  <Button
                    variant="secondary"
                    className="text-xs flex-1"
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

                <Button
                  variant="secondary"
                  className="text-xs"
                  onClick={() => setDetailOrder(order)}
                >
                  Ver detalle
                </Button>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Modals */}
      <TopUpOrderDetailModal
        order={detailOrder}
        onClose={() => setDetailOrder(null)}
      />

      <ConfirmDangerDialog
        open={Boolean(orderToDelete)}
        title="¿Eliminar pedido de PokéMonedas?"
        description={
          orderToDelete ? (
            <span>
              Esta acción eliminará el pedido <strong>{orderToDelete.skuName}</strong> ({orderToDelete.customerWhatsapp}).
              Si este pedido ya fue cobrado, la venta en caja se cancelará automáticamente.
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

export function TopUpOrderListView({
  orders,
  actions,
}: {
  orders: TopUpOrder[];
  actions: TopUpOrderActions;
}) {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === USER_ROLES.ADMIN;

  const [detailOrder, setDetailOrder] = useState<TopUpOrder | null>(null);
  const [orderToDelete, setOrderToDelete] = useState<TopUpOrder | null>(null);
  const deleteMutation = useDeleteTopUpOrder();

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
          const unpaid =
            order.saleId == null && order.status !== TOPUP_ORDER_STATUSES.FAILED;
          const isPendingDelivery = order.status === TOPUP_ORDER_STATUSES.PENDING;
          const busy = actions.pendingId === order.id;

          const menuItems = buildOrderMenuItems({
            order,
            isAdmin,
            onViewDetail: () => setDetailOrder(order),
            onEdit: () => navigate(`/app/topups/pedidos/${order.id}/editar`),
            onDelete: () => setOrderToDelete(order),
          });

          return (
            <li
              key={order.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between hover:bg-surface-2/40 transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold text-fg">
                    {order.skuName}
                  </p>
                  <OrderStatusBadges order={order} />
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fg-muted">
                  <span>
                    WhatsApp:{' '}
                    <a
                      href={`https://wa.me/${order.customerWhatsapp.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-brand hover:underline"
                    >
                      {order.customerWhatsapp}
                    </a>
                  </span>
                  <span>·</span>
                  <span>{order.supplierName}</span>
                  {order.trainerNickname ? (
                    <>
                      <span>·</span>
                      <span>Entrenador: {order.trainerNickname}</span>
                    </>
                  ) : null}
                  {order.claimId ? (
                    <>
                      <span>·</span>
                      <span className="font-mono">Reclamo: {order.claimId.slice(0, 10)}</span>
                    </>
                  ) : null}
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                <div className="text-right">
                  <p className="font-display text-lg font-bold tabular-nums text-fg">
                    {formatBs(order.salePriceBs)}
                  </p>
                  <p className="font-mono text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    +{formatBs(order.profitBs)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {unpaid ? (
                    <Button
                      className="text-xs"
                      disabled={busy}
                      onClick={() => actions.onCollect(order.id)}
                    >
                      Cobrar
                    </Button>
                  ) : null}

                  {isPendingDelivery ? (
                    <Button
                      variant="secondary"
                      className="text-xs"
                      disabled={busy}
                      onClick={() => actions.onDeliver(order.id)}
                    >
                      Entregar
                    </Button>
                  ) : null}

                  <Button
                    variant="secondary"
                    className="text-xs"
                    onClick={() => setDetailOrder(order)}
                  >
                    Detalle
                  </Button>

                  <ActionMenu items={menuItems} label={`Acciones para ${order.skuName}`} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Modals */}
      <TopUpOrderDetailModal
        order={detailOrder}
        onClose={() => setDetailOrder(null)}
      />

      <ConfirmDangerDialog
        open={Boolean(orderToDelete)}
        title="¿Eliminar pedido de PokéMonedas?"
        description={
          orderToDelete ? (
            <span>
              Esta acción eliminará el pedido <strong>{orderToDelete.skuName}</strong> ({orderToDelete.customerWhatsapp}).
              Si este pedido ya fue cobrado, la venta en caja se cancelará automáticamente.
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
