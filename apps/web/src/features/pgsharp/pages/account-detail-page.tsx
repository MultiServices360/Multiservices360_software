import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { addCalendarMonths, PGSHARP_RENEW_MONTHS } from '@ms360/shared';

import {
  accountHealth,
  formatRenewalDate,
} from '../../dashboard/lib/dashboard-metrics';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import { AccountDevicesTable } from '../components/account-devices-table';
import { AccountStatusBadge } from '../components/account-status-badge';
import { DeleteAccountDialog } from '../components/delete-account-dialog';
import { EditAccountDialog } from '../components/edit-account-dialog';
import { RenewalDate } from '../components/renewal-date';
import {
  DeleteSlotDialog,
  DeliveryMessageDialog,
  PrepaidRenewalDialog,
  ReleaseSlotDialog,
  ReportPriceDialog,
} from '../components/slot-action-dialogs';
import type { GamingDevice } from '../api/pgsharp-api';
import {
  useGamingAccount,
  useRenewGamingKey,
  useUnsetPrepaidRenewal,
} from '../hooks/use-pgsharp-queries';

type SlotDialog =
  | { kind: 'prepaid'; device: GamingDevice }
  | { kind: 'release'; device: GamingDevice }
  | { kind: 'delete'; device: GamingDevice }
  | { kind: 'delivery'; device: GamingDevice }
  | { kind: 'report-price'; device: GamingDevice }
  | null;

function formatMarginBs(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return new Intl.NumberFormat('es-BO', {
    style: 'currency',
    currency: 'BOB',
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(rounded);
}

function IconCopy({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect
        x="8"
        y="8"
        width="11"
        height="11"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M6.5 15H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MarginStat({
  label,
  value,
  tone = 'default',
}: {
  label: string;
  value: string;
  tone?: 'default' | 'success' | 'warning' | 'danger';
}) {
  const valueClass =
    tone === 'success'
      ? 'text-emerald-600 dark:text-emerald-400'
      : tone === 'warning'
        ? 'text-amber-600 dark:text-amber-400'
        : tone === 'danger'
          ? 'text-brand'
          : 'text-fg';

  return (
    <div className="min-w-0 rounded-xl border border-border/70 bg-[color-mix(in_srgb,var(--brand)_4%,var(--surface))] px-3 py-3 sm:px-4">
      <p className="text-[10px] font-medium tracking-wider text-fg-muted uppercase sm:text-[11px]">
        {label}
      </p>
      <p
        className={[
          'mt-1.5 font-display text-lg font-semibold tabular-nums sm:text-xl',
          valueClass,
        ].join(' ')}
      >
        {value}
      </p>
    </div>
  );
}

export function AccountDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    data: account,
    error: accountError,
    isLoading: accountLoading,
  } = useGamingAccount(id);

  const renewMutation = useRenewGamingKey();
  const unsetPrepaid = useUnsetPrepaidRenewal();

  const [actionError, setActionError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [slotDialog, setSlotDialog] = useState<SlotDialog>(null);

  const saving = renewMutation.isPending;

  const occupied =
    account?.devices.filter((d) => d.status === 'OCCUPIED') ?? [];
  const allOccupiedSelected =
    occupied.length > 0 &&
    occupied.every((d) => selected.includes(d.id)) &&
    selected.length === occupied.length;

  const canRenew = !saving && allOccupiedSelected;
  const canMigrate =
    !saving &&
    selected.length > 0 &&
    !allOccupiedSelected &&
    occupied.length > 0;

  function toggleDevice(devId: string) {
    setSelected((prev) =>
      prev.includes(devId) ? prev.filter((x) => x !== devId) : [...prev, devId],
    );
  }

  async function onRenew() {
    if (!account || !id) return;
    setActionError(null);
    try {
      const result = await renewMutation.mutateAsync({
        id,
        dto: {
          renewingDeviceIds: selected,
          redeliver: false,
        },
      });
      setMessage(
        `KEY renovada hasta ${formatRenewalDate(result.account.accountEndDate).label}`,
      );
      setSelected([]);
    } catch (err) {
      setActionError(getErrorMessage(err, 'No se pudo renovar'));
    }
  }

  function openMigrate() {
    if (!id || selected.length === 0) return;
    navigate(`/app/pgsharp/${id}/migrar?slots=${selected.join(',')}`);
  }

  async function copyKey() {
    if (!account) return;
    await navigator.clipboard.writeText(account.pgsharpKey);
    setCopiedKey(true);
    window.setTimeout(() => setCopiedKey(false), 1600);
  }

  async function onUnsetPrepaid(deviceId: string) {
    setActionError(null);
    try {
      await unsetPrepaid.mutateAsync(deviceId);
    } catch (err) {
      setActionError(getErrorMessage(err, 'No se pudo quitar el adelanto'));
    }
  }

  const loadError = accountError
    ? getErrorMessage(accountError, 'No se pudo cargar la cuenta')
    : null;
  const error = actionError ?? loadError;

  if (accountLoading && !account) {
    return (
      <p className="px-1 text-sm text-fg-muted">Cargando detalle de KEY…</p>
    );
  }

  if (!account) {
    return (
      <p className="text-sm text-brand">{error ?? 'Cuenta no encontrada'}</p>
    );
  }

  const renewMonths = PGSHARP_RENEW_MONTHS[account.billingCycle] ?? 1;
  const suggestedEnd = addCalendarMonths(
    new Date(account.accountEndDate),
    renewMonths,
  );
  const health = accountHealth(account);
  const planLabel =
    account.billingCycle === 'QUARTERLY' ? 'Trimestral' : 'Mensual';
  const backHref =
    account.billingCycle === 'QUARTERLY'
      ? '/app/pgsharp/trimestral'
      : '/app/pgsharp/mensual';

  const renewHint = canRenew
    ? `Extiende esta KEY hasta ~${formatRenewalDate(suggestedEnd.toISOString()).label}`
    : occupied.length === 0
      ? 'No hay slots ocupados para renovar'
      : 'Seleccioná TODOS los slots ocupados';

  const migrateHint = canMigrate
    ? `Migrar ${selected.length} slot(s) a una KEY nueva`
    : allOccupiedSelected
      ? 'Si todos pagan, usá Renovar KEY (todos)'
      : selected.length === 0
        ? 'Seleccioná solo los slots que pagan'
        : 'No hay slots ocupados';

  return (
    <div className="w-full min-w-0 max-w-full space-y-5">
      <div className="min-w-0">
        <Link
          to={backHref}
          className="text-sm font-medium text-brand hover:opacity-80"
        >
          ← {planLabel}
        </Link>
        <div className="mt-2 flex min-w-0 flex-wrap items-start gap-2">
          <h1
            className="min-w-0 flex-1 font-mono text-[15px] leading-snug font-semibold tracking-tight break-all text-fg sm:text-xl"
            title={account.pgsharpKey}
          >
            {account.pgsharpKey}
          </h1>
          <button
            type="button"
            onClick={() => void copyKey()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-[12px] font-medium text-fg-muted transition hover:bg-brand-soft hover:text-brand"
          >
            <IconCopy className="h-3.5 w-3.5" />
            {copiedKey ? 'Copiada' : 'Copiar'}
          </button>
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[12px] font-medium text-fg-muted transition hover:bg-surface-muted hover:text-fg"
          >
            Editar KEY
          </button>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-red-200 dark:border-red-950 px-2.5 py-1.5 text-[12px] font-medium text-brand transition hover:bg-red-50 dark:hover:bg-red-950/40"
          >
            Eliminar
          </button>
        </div>
        <div className="mt-2 flex min-w-0 flex-wrap items-center gap-2 text-sm text-fg-muted">
          <span className="truncate font-medium text-fg">{account.email}</span>
          <span aria-hidden>·</span>
          <span className="text-[#9a4a4a] dark:text-[#e0a8a8]">
            {planLabel}
          </span>
          <AccountStatusBadge estado={health} />
        </div>
        <p className="mt-1.5 text-sm text-fg-muted">
          Vence{' '}
          <span className="font-semibold text-fg">
            <RenewalDate iso={account.accountEndDate} />
          </span>
          {account.groupLabel ? (
            <>
              {' '}
              · Grupo <span className="text-fg">{account.groupLabel}</span>
            </>
          ) : null}
        </p>
      </div>

      {account.hasEmptySlots ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100">
          Te queda {account.availableSlots} slot
          {account.availableSlots === 1 ? '' : 's'} pendiente
          {account.availableSlots === 1 ? '' : 's'} de vender.
        </div>
      ) : null}

      <div className="rounded-2xl border border-border/80 bg-surface p-3.5 shadow-[0_8px_24px_rgba(40,10,10,0.04)] sm:p-4">
        <h2 className="font-display text-sm font-semibold text-fg">
          Cómo renovar
        </h2>
        <ul className="mt-2 space-y-1.5 text-[13px] text-fg-muted">
          <li>
            <span className="font-semibold text-fg">Todos pagan:</span> marcá
            todos los ocupados → <span className="text-fg">Renovar KEY</span>{' '}
            (misma KEY, +{renewMonths} mes
            {renewMonths > 1 ? 'es' : ''}).
          </li>
          <li>
            <span className="font-semibold text-fg">Solo algunos pagan:</span>{' '}
            marcá esos → <span className="text-fg">Nueva KEY (migrar)</span>. La
            KEY vieja no se alarga; los que no pagan se quedan hasta el
            vencimiento actual.
          </li>
        </ul>
      </div>

      {account.margin ? (
        <section className="w-full min-w-0 space-y-3 rounded-2xl border border-border/80 bg-surface p-3.5 shadow-[0_8px_24px_rgba(40,10,10,0.04)] sm:p-4">
          {account.costUsd != null && account.exchangeRateBs != null ? (
            <p className="text-[13px] text-fg-muted">
              Comprada a ${account.costUsd} · tasa {account.exchangeRateBs} ={' '}
              {formatMarginBs(account.costPrice)}
            </p>
          ) : (
            <p className="text-[13px] text-fg-muted">
              Costo histórico: {formatMarginBs(account.costPrice)} (sin snapshot
              USD/tasa)
            </p>
          )}
          <div className="grid min-w-0 grid-cols-2 gap-2.5 lg:grid-cols-4">
            <MarginStat
              label="Costo"
              value={formatMarginBs(account.margin.costPrice)}
            />
            <MarginStat
              label="Cobrado"
              value={formatMarginBs(account.margin.revenue)}
            />
            <MarginStat
              label="Ganancia"
              value={formatMarginBs(account.margin.profit)}
              tone={account.margin.profit >= 0 ? 'success' : 'danger'}
            />
            <MarginStat
              label="Estado"
              value={account.margin.underfunded ? 'Bajo costo' : 'OK'}
              tone={account.margin.underfunded ? 'warning' : 'success'}
            />
          </div>
        </section>
      ) : null}

      {error ? <p className="text-sm text-brand">{error}</p> : null}
      {message ? (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-200">
          {message}
        </p>
      ) : null}

      <AccountDevicesTable
        account={account}
        selected={selected}
        onToggleDevice={toggleDevice}
        onAssignClick={(devId) =>
          navigate(`/app/pgsharp/${id}/slots/${devId}/asignar`)
        }
        onEditClick={(devId) =>
          navigate(`/app/pgsharp/${id}/slots/${devId}/editar`)
        }
        onPrepaidClick={(device) => setSlotDialog({ kind: 'prepaid', device })}
        onUnsetPrepaidClick={(devId) => void onUnsetPrepaid(devId)}
        onReleaseClick={(device) => setSlotDialog({ kind: 'release', device })}
        onDeleteClick={(device) => setSlotDialog({ kind: 'delete', device })}
        onDeliveryMessageClick={(device) =>
          setSlotDialog({ kind: 'delivery', device })
        }
        onReportPriceClick={(device) =>
          setSlotDialog({ kind: 'report-price', device })
        }
      />

      {slotDialog?.kind === 'prepaid' ? (
        <PrepaidRenewalDialog
          device={slotDialog.device}
          onClose={() => setSlotDialog(null)}
        />
      ) : null}
      {slotDialog?.kind === 'release' ? (
        <ReleaseSlotDialog
          device={slotDialog.device}
          onClose={() => setSlotDialog(null)}
        />
      ) : null}
      {slotDialog?.kind === 'delete' ? (
        <DeleteSlotDialog
          device={slotDialog.device}
          onClose={() => setSlotDialog(null)}
        />
      ) : null}
      {slotDialog?.kind === 'delivery' ? (
        <DeliveryMessageDialog
          device={slotDialog.device}
          account={account}
          onClose={() => setSlotDialog(null)}
        />
      ) : null}
      {slotDialog?.kind === 'report-price' ? (
        <ReportPriceDialog
          device={slotDialog.device}
          onClose={() => setSlotDialog(null)}
        />
      ) : null}

      <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <button
          type="button"
          disabled={!canRenew}
          onClick={() => void onRenew()}
          title={renewHint}
          className="inline-flex items-center justify-center rounded-lg bg-brand px-3.5 py-2.5 text-sm font-medium text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Renovar KEY (todos)
        </button>
        <button
          type="button"
          disabled={!canMigrate}
          onClick={openMigrate}
          title={migrateHint}
          className="inline-flex items-center justify-center rounded-lg border border-brand bg-surface px-3.5 py-2.5 text-sm font-medium text-fg transition hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-40"
        >
          Nueva KEY (migrar parcial)
        </button>
        {selected.length > 0 ? (
          <p className="text-[12px] text-fg-muted sm:ml-1">
            {selected.length} seleccionado
            {selected.length === 1 ? '' : 's'}
            {allOccupiedSelected
              ? ' · renovación total'
              : ' · migración parcial'}
          </p>
        ) : (
          <p className="text-[12px] text-fg-muted sm:ml-1">{renewHint}</p>
        )}
      </div>

      <EditAccountDialog
        open={editOpen}
        account={account}
        onClose={() => setEditOpen(false)}
      />

      <DeleteAccountDialog
        open={deleteOpen}
        account={account}
        onClose={() => setDeleteOpen(false)}
      />
    </div>
  );
}
