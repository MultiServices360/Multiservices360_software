import { FormEvent, useState } from 'react';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button, TextField } from '../../../shared/ui';
import { formatBs } from '../../dashboard/lib/dashboard-metrics';
import type { GamingDevice } from '../api/pgsharp-api';
import {
  useDeleteGamingDevice,
  useReleaseGamingSlot,
  useSetPrepaidRenewal,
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
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
  children: React.ReactNode;
  labelledBy: string;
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
        className="w-full min-w-0 max-w-md rounded-2xl border border-border bg-surface p-4 shadow-[0_16px_40px_rgba(40,10,10,0.18)] sm:p-5"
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
