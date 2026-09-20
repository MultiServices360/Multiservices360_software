import { FormEvent, useState } from 'react';

import {
  buildPgsharpDirectKeyTemplate,
  buildPgsharpWhatsAppTemplate,
} from '@ms360/shared';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button, TextField } from '../../../shared/ui';
import { formatBs } from '../../dashboard/lib/dashboard-metrics';
import type { GamingAccount, GamingDevice } from '../api/pgsharp-api';
import {
  useDeleteGamingDevice,
  useReleaseGamingSlot,
  useSetPrepaidRenewal,
  useCreatePriceCorrection,
} from '../hooks/use-pgsharp-queries';

type BaseDialogProps = {
  device: GamingDevice;
  onClose: () => void;
};

function DialogShell({
  title,
  subtitle,
  onClose,
  children,
  labelledBy,
  wide = false,
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
  children: React.ReactNode;
  labelledBy: string;
  wide?: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      onClick={onClose}
    >
      <div
        className={[
          'w-full min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-[0_16px_40px_rgba(40,10,10,0.18)] sm:p-5',
          wide ? 'max-w-lg' : 'max-w-md',
        ].join(' ')}
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id={labelledBy}
          className="font-display text-lg font-semibold text-fg"
        >
          {title}
        </h2>
        <p className="mt-1 text-sm text-fg-muted">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}

export function PrepaidRenewalDialog({ device, onClose }: BaseDialogProps) {
  const setPrepaid = useSetPrepaidRenewal();
  const [amount, setAmount] = useState(
    device.pricePaid != null ? String(device.pricePaid) : '22',
  );
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setError('Ingresá un monto válido');
      return;
    }
    try {
      await setPrepaid.mutateAsync({ deviceId: device.id, dto: { amount: value } });
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo registrar el adelanto'));
    }
  }

  return (
    <DialogShell
      title="Registrar renovación adelantada"
      subtitle={`${device.deviceLabel} · ${device.customerWhatsapp ?? ''}. Se desmarca solo al renovar o migrar.`}
      labelledBy="prepaid-dialog-title"
      onClose={onClose}
    >
      <form className="mt-4 space-y-3" onSubmit={(e) => void onSubmit(e)}>
        <TextField
          label="Monto adelantado (Bs)"
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        {error ? <p className="text-sm text-brand">{error}</p> : null}
        <div className="flex flex-wrap gap-2 pt-1">
          <Button type="submit" disabled={setPrepaid.isPending}>
            {setPrepaid.isPending ? 'Guardando…' : 'Marcar como pagado'}
          </Button>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
        </div>
      </form>
    </DialogShell>
  );
}

export function ReleaseSlotDialog({ device, onClose }: BaseDialogProps) {
  const release = useReleaseGamingSlot();
  const [error, setError] = useState<string | null>(null);

  async function onConfirm() {
    setError(null);
    try {
      await release.mutateAsync(device.id);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo liberar el slot'));
    }
  }

  return (
    <DialogShell
      title="Liberar slot"
      subtitle={`${device.deviceLabel} · ${device.customerWhatsapp ?? ''}. El slot queda libre y la venta queda registrada en el historial.`}
      labelledBy="release-dialog-title"
      onClose={onClose}
    >
      <div className="mt-4 space-y-3">
        {error ? <p className="text-sm text-brand">{error}</p> : null}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={() => void onConfirm()}
            disabled={release.isPending}
          >
            {release.isPending ? 'Liberando…' : 'Liberar slot'}
          </Button>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
        </div>
      </div>
    </DialogShell>
  );
}

export function DeleteSlotDialog({ device, onClose }: BaseDialogProps) {
  const deleteDevice = useDeleteGamingDevice();
  const [error, setError] = useState<string | null>(null);

  async function onConfirm() {
    setError(null);
    try {
      await deleteDevice.mutateAsync(device.id);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo eliminar el slot'));
    }
  }

  return (
    <DialogShell
      title="Eliminar slot vacío"
      subtitle={`${device.deviceLabel} se elimina y la KEY queda con un slot menos. Esta acción no se puede deshacer.`}
      labelledBy="delete-dialog-title"
      onClose={onClose}
    >
      <div className="mt-4 space-y-3">
        {error ? <p className="text-sm text-brand">{error}</p> : null}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={() => void onConfirm()}
            disabled={deleteDevice.isPending}
            className="bg-red-600 hover:brightness-110"
          >
            {deleteDevice.isPending ? 'Eliminando…' : 'Eliminar slot'}
          </Button>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
        </div>
      </div>
    </DialogShell>
  );
}

export function DeliveryMessageDialog({
  device,
  account,
  onClose,
}: BaseDialogProps & { account: GamingAccount }) {
  const [copiedRawKey, setCopiedRawKey] = useState(false);
  const [copiedDirect, setCopiedDirect] = useState(false);
  const [copiedWa, setCopiedWa] = useState(false);

  const rawKey = account.pgsharpKey;
  const directKeyCopy = buildPgsharpDirectKeyTemplate(rawKey);
  const durationLabel =
    account.billingCycle === 'QUARTERLY' ? '3 Meses' : '1 Mes';
  const waCopy = device.claimId
    ? buildPgsharpWhatsAppTemplate({
        pgsharpKey: rawKey,
        claimId: device.claimId,
        acquiredAt: device.clientStartDate ?? account.accountStartDate,
        durationLabel,
      })
    : null;

  async function copyText(text: string, markCopied: (v: boolean) => void) {
    await navigator.clipboard.writeText(text);
    markCopied(true);
    window.setTimeout(() => markCopied(false), 1600);
  }

  return (
    <DialogShell
      title="Mensaje de entrega"
      subtitle={`${device.deviceLabel} · ${device.customerName ?? device.customerWhatsapp ?? 'Sin cliente'}`}
      labelledBy="delivery-dialog-title"
      onClose={onClose}
      wide
    >
      <div className="mt-4 space-y-4">
        {waCopy ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-800 dark:text-emerald-300">
            <span className="font-semibold">Slot asignado</span>
            <span className="font-mono text-xs opacity-90">
              ID Reclamo: {device.claimId}
            </span>
          </div>
        ) : null}

        <div className="space-y-2 rounded-xl border border-brand/20 bg-brand-soft/40 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold tracking-wider text-brand uppercase">
              ⚡ KEY Directo (Entrega Rápida)
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                className="px-2.5 py-1 text-xs"
                onClick={() => void copyText(rawKey, setCopiedRawKey)}
              >
                {copiedRawKey ? 'KEY Copiada' : 'Copiar solo KEY'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                className="px-2.5 py-1 text-xs"
                onClick={() => void copyText(directKeyCopy, setCopiedDirect)}
              >
                {copiedDirect ? '¡Copiado!' : 'Copiar key directo'}
              </Button>
            </div>
          </div>
          <p className="rounded-lg bg-surface px-3 py-2 font-mono text-xs break-all text-fg">
            {directKeyCopy}
          </p>
        </div>

        {waCopy ? (
          <div className="space-y-2 rounded-xl border border-border/80 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold tracking-wider text-fg-muted uppercase">
                Mensaje WhatsApp Completo
              </span>
              <Button
                type="button"
                variant="secondary"
                className="px-2.5 py-1 text-xs"
                onClick={() => void copyText(waCopy, setCopiedWa)}
              >
                {copiedWa ? '¡Copiado!' : 'Copiar mensaje'}
              </Button>
            </div>
            <pre className="max-h-56 overflow-y-auto rounded-lg bg-brand-soft/30 px-3 py-2 font-mono text-xs break-all whitespace-pre-wrap text-fg">
              {waCopy}
            </pre>
          </div>
        ) : (
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300">
            Este slot no tiene un ID de reclamo registrado (se asignó antes de
            esta función). Solo podés copiar la KEY.
          </p>
        )}

        <div className="flex justify-end">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
        </div>
      </div>
    </DialogShell>
  );
}

export function PrepaidBadge({ device }: { device: GamingDevice }) {
  if (device.prepaidRenewalAt == null) return null;
  return (
    <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
      Adelanto{' '}
      {device.prepaidRenewalAmount != null
        ? formatBs(device.prepaidRenewalAmount)
        : ''}
    </span>
  );
}

export function PendingPriceBadge({ device }: { device: GamingDevice }) {
  if (!device.pendingPriceCorrection) return null;
  return (
    <span className="inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
      Precio a revisar
    </span>
  );
}

export function ReportPriceDialog({ device, onClose }: BaseDialogProps) {
  const createCorrection = useCreatePriceCorrection();
  const [proposedPrice, setProposedPrice] = useState(
    device.pricePaid != null ? String(device.pricePaid) : '',
  );
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const value = Number(proposedPrice);
    if (!Number.isFinite(value) || value <= 0) {
      setError('Ingresá un precio válido');
      return;
    }
    try {
      await createCorrection.mutateAsync({
        deviceId: device.id,
        dto: { proposedPrice: value, reason: reason.trim() },
      });
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo enviar el informe'));
    }
  }

  return (
    <DialogShell
      title="Reportar precio"
      subtitle="El administrador revisará el informe y corregirá la venta y el slot juntos."
      onClose={onClose}
      labelledBy="report-price-title"
    >
      <form onSubmit={(e) => void onSubmit(e)} className="mt-4 space-y-3">
        <p className="text-sm text-fg-muted">
          Precio actual:{' '}
          <span className="font-semibold tabular-nums text-fg">
            {device.pricePaid != null ? formatBs(device.pricePaid) : '—'}
          </span>
        </p>
        <TextField
          label="Precio correcto (Bs)"
          value={proposedPrice}
          onChange={(e) => setProposedPrice(e.target.value)}
          inputMode="decimal"
          required
        />
        <label className="block space-y-1 text-sm">
          <span className="font-medium text-fg">Motivo</span>
          <textarea
            className="min-h-20 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-fg"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={500}
            required
            minLength={8}
            placeholder="Ej. se cargó 22 Bs y el cliente pagó 20 Bs"
          />
        </label>
        {error ? <p className="text-sm text-brand">{error}</p> : null}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={createCorrection.isPending}>
            {createCorrection.isPending ? 'Enviando…' : 'Enviar informe'}
          </Button>
        </div>
      </form>
    </DialogShell>
  );
}
