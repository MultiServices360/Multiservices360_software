import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { TOPUP_ORDER_STATUSES, USER_ROLES } from '@ms360/shared';

import { Button, EntityMetaRow } from '../../../shared/ui';
import { formatBs } from '../../dashboard/lib/dashboard-metrics';
import { useAuthStore } from '../../auth/store/auth-store';
import { formatDate } from '../../../shared/lib/format-date';
import type { TopUpOrder } from '../api/topup-api';

function formatUsd(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

function formatFullDate(isoString: string): string {
  return formatDate(isoString, 'full');
}

function CopyInlineButton({ value, label }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    void navigator.clipboard.writeText(value).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="font-mono text-xs text-fg select-all">{value}</span>
      <button
        type="button"
        onClick={handleCopy}
        className="rounded px-1.5 py-0.5 text-[11px] font-medium text-brand hover:bg-brand-soft transition"
        title={label ?? 'Copiar al portapapeles'}
      >
        {copied ? 'Copiado' : 'Copiar'}
      </button>
    </span>
  );
}

export interface TopUpOrderDetailModalProps {
  order: TopUpOrder | null;
  onClose: () => void;
}

export function TopUpOrderDetailModal({
  order,
  onClose,
}: TopUpOrderDetailModalProps) {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === USER_ROLES.ADMIN;

  useEffect(() => {
    if (!order) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [order, onClose]);

  if (!order) return null;

  const isUnpaid =
    order.saleId == null && order.status !== TOPUP_ORDER_STATUSES.FAILED;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-[0_20px_50px_rgba(0,0,0,0.25)] flex flex-col max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
                PokéMonedas
              </span>
              {order.status === TOPUP_ORDER_STATUSES.FAILED ? (
                <span className="rounded-md bg-red-500/10 px-2 py-0.5 text-[11px] font-semibold text-red-600 dark:text-red-400">
                  No se hizo
                </span>
              ) : isUnpaid ? (
                <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                  Por cobrar
                </span>
              ) : (
                <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  En caja
                </span>
              )}
              {order.status === TOPUP_ORDER_STATUSES.DELIVERED ? (
                <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  Entregadas
                </span>
              ) : order.status === TOPUP_ORDER_STATUSES.PENDING ? (
                <span className="rounded-md bg-sky-500/15 px-2 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                  Pendientes
                </span>
              ) : null}
            </div>
            <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-fg truncate">
              {order.skuName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-fg-muted hover:bg-surface-2 hover:text-fg transition"
            aria-label="Cerrar modal"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4">
          {/* Financial Breakdown card */}
          <div className="rounded-xl border border-border/70 bg-surface-2/40 p-3.5 space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-medium text-fg-muted">Precio de venta</span>
              <span className="font-display text-xl font-semibold tabular-nums text-fg">
                {formatBs(order.salePriceBs)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-fg-muted pt-1 border-t border-border/50">
              <span>Costo proveedor:</span>
              <span className="font-mono tabular-nums text-fg">
                {formatUsd(order.costUsd)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs font-medium pt-1 border-t border-border/50">
              <span className="text-fg-muted">Margen de ganancia:</span>
              <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                +{formatBs(order.profitBs)}
              </span>
            </div>
          </div>

          {/* Details list */}
          <dl className="space-y-2.5 text-xs">
            <EntityMetaRow label="Cliente (WhatsApp)">
              <div className="flex items-center gap-2">
                <a
                  href={`https://wa.me/${order.customerWhatsapp.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-brand hover:underline"
                >
                  {order.customerWhatsapp}
                </a>
                <CopyInlineButton value={order.customerWhatsapp} />
              </div>
            </EntityMetaRow>

            <EntityMetaRow label="Proveedor">
              <span className="font-medium text-fg">{order.supplierName}</span>
            </EntityMetaRow>

            <EntityMetaRow label="Entrenador">
              <span className="text-fg">
                {order.trainerNickname || <em className="text-fg-muted">No especificado</em>}
              </span>
            </EntityMetaRow>

            <EntityMetaRow label="Usuario PTC">
              {order.ptcUsername ? (
                <CopyInlineButton value={order.ptcUsername} label="Copiar usuario PTC" />
              ) : (
                <span className="text-fg-muted">Sin usuario PTC</span>
              )}
            </EntityMetaRow>

            {order.claimId ? (
              <EntityMetaRow label="Nro. Reclamo">
                <CopyInlineButton value={order.claimId} label="Copiar código de reclamo" />
              </EntityMetaRow>
            ) : null}

            {order.saleId ? (
              <EntityMetaRow label="ID Venta (Caja)">
                <span className="font-mono text-fg-muted">{order.saleId.slice(0, 8)}…</span>
              </EntityMetaRow>
            ) : null}

            <EntityMetaRow label="Fecha de registro">
              <span className="text-fg-muted">{formatFullDate(order.createdAt)}</span>
            </EntityMetaRow>

            <EntityMetaRow label="ID Pedido">
              <span className="font-mono text-[11px] text-fg-muted select-all">
                {order.id}
              </span>
            </EntityMetaRow>
          </dl>

          <p className="rounded-lg bg-surface-2/60 p-2.5 text-[11px] text-fg-muted leading-relaxed">
            🛡️ <strong>Seguridad:</strong> Por privacidad del cliente, la clave PTC nunca se guarda en la base de datos.
          </p>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
          {isAdmin ? (
            <Button
              onClick={() => {
                onClose();
                navigate(`/app/topups/pedidos/${order.id}/editar`);
              }}
            >
              Editar pedido
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
