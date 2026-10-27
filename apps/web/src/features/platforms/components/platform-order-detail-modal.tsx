import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PLATFORM_FAMILY_LABELS,
  PLATFORM_ORDER_STATUS_LABELS,
  PLATFORM_TRANSACTION_SOURCES,
  USER_ROLES,
  endDateFromDuration,
} from '@ms360/shared';

import { Button, EntityMetaRow } from '../../../shared/ui';
import { useAuthStore } from '../../auth/store/auth-store';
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

export interface PlatformOrderDetailModalProps {
  order: PlatformOrder | null;
  menu: PlatformRouteMenu;
  onClose: () => void;
}

export function PlatformOrderDetailModal({
  order,
  menu,
  onClose,
}: PlatformOrderDetailModalProps) {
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

  const { progress } = order;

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
                {PLATFORM_FAMILY_LABELS[order.family]}
              </span>
              <span className="rounded-md bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-fg">
                {PLATFORM_ORDER_STATUS_LABELS[order.status]}
              </span>
            </div>
            <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-fg truncate">
              {order.skuName}
            </h2>
            <p className="text-xs text-fg-muted mt-0.5">
              Proveedor: <span className="text-fg font-medium">{order.supplierName}</span>
            </p>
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
          {/* Validity & Progress card */}
          <div className="rounded-xl border border-border/70 bg-surface-2/40 p-3.5 space-y-2.5">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-medium text-fg-muted">Días utilizados</span>
              <span className="font-mono text-sm font-semibold tabular-nums text-fg">
                {progress.daysUsed} / {progress.durationDays} días
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-surface-2">
              <div
                className="h-full rounded-full bg-brand transition-all duration-300"
                style={{ width: `${Math.max(0, Math.min(100, progress.ratio * 100))}%` }}
              />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-border/50">
              <div>
                <span className="text-fg-muted block text-[11px]">Inicio:</span>
                <span className="font-medium text-fg">{formatPlatformDate(order.startsAt)}</span>
              </div>
              <div>
                <span className="text-fg-muted block text-[11px]">Vence:</span>
                <span className="font-medium text-fg">{formatPlatformDate(orderEndDate(order))}</span>
              </div>
            </div>
          </div>

          {/* Pricing breakdown */}
          <div className="rounded-xl border border-border/70 bg-surface-2/40 p-3.5 space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-fg-muted">Precio de venta:</span>
              <span className="font-display text-base font-semibold tabular-nums text-fg">
                {formatPlatformBs(order.salePriceBs)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-fg-muted">Costo registrado:</span>
              <span className="font-mono tabular-nums text-fg">
                {formatPlatformBs(order.costBs)}
              </span>
            </div>
            <div className="flex items-center justify-between font-medium">
              <span className="text-fg-muted">Margen de ganancia:</span>
              <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                +{formatPlatformBs(order.profitBs)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-border/50 pt-1.5">
              <span className="text-fg-muted">Consumido a la fecha:</span>
              <span className="font-mono tabular-nums text-fg">
                {formatPlatformBs(progress.consumedBs)}
              </span>
            </div>
            <div className="flex items-center justify-between font-medium">
              <span className="text-fg-muted">Monto a devolver (proporcional):</span>
              <span className="font-mono tabular-nums text-brand">
                {formatPlatformBs(progress.refundBs)}
              </span>
            </div>
          </div>

          {/* Details list */}
          <dl className="space-y-2.5 text-xs">
            <EntityMetaRow label={claimCodeLabel(order)}>
              <CopyInlineButton
                value={order.supplierTransactionRef}
                label="Copiar número de transacción"
              />
            </EntityMetaRow>

            <EntityMetaRow label="Cliente">
              <div className="space-y-0.5">
                {order.customerName ? (
                  <p className="font-medium text-fg">{order.customerName}</p>
                ) : null}
                {order.whatsapp ? (
                  <div className="flex items-center gap-2">
                    <a
                      href={`https://wa.me/${order.whatsapp.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-brand hover:underline"
                    >
                      {order.whatsapp}
                    </a>
                    <CopyInlineButton value={order.whatsapp} />
                  </div>
                ) : !order.customerName ? (
                  <span className="text-fg-muted">Sin contacto</span>
                ) : null}
              </div>
            </EntityMetaRow>

            {order.claimId ? (
              <EntityMetaRow label="Código de reclamo">
                <CopyInlineButton value={order.claimId} label="Copiar código de reclamo" />
              </EntityMetaRow>
            ) : null}

            {order.screenCount ? (
              <EntityMetaRow label="Pantallas">
                <span className="font-mono text-fg">{order.screenCount}</span>
              </EntityMetaRow>
            ) : null}

            {order.saleId ? (
              <EntityMetaRow label="ID Venta (Caja)">
                <span className="font-mono text-fg-muted">{order.saleId.slice(0, 8)}…</span>
              </EntityMetaRow>
            ) : null}

            {order.notes ? (
              <EntityMetaRow label="Notas">
                <span className="text-fg whitespace-pre-wrap">{order.notes}</span>
              </EntityMetaRow>
            ) : null}

            <EntityMetaRow label="ID Pedido">
              <span className="font-mono text-[11px] text-fg-muted select-all">
                {order.id}
              </span>
            </EntityMetaRow>
          </dl>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-border pt-4">
          {order.status !== 'REFUNDED' ? (
            <Button
              variant="outlineBrand"
              onClick={() => {
                onClose();
                navigate(`${platformBase(menu)}/pedidos/${order.id}/reembolso`);
              }}
            >
              Registrar reembolso
            </Button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={onClose}>
              Cerrar
            </Button>
            {isAdmin ? (
              <Button
                onClick={() => {
                  onClose();
                  navigate(`${platformBase(menu)}/pedidos/${order.id}/editar`);
                }}
              >
                Editar pedido
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
