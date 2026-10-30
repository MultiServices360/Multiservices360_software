import { useState, type FormEvent } from 'react';
import { buildPgsharpRenewalReminderTemplate } from '@ms360/shared';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button } from '../../../shared/ui';
import { formatBs } from '../../dashboard/lib/dashboard-metrics';
import type { GamingAccount, GamingDevice } from '../api/pgsharp-api';
import { useNotifyDeviceRenewal } from '../../notifications/hooks/use-notifications-queries';
import { DialogShell } from './slot-action-dialogs';

type NotifyRenewalDialogProps = {
  device: GamingDevice;
  account: GamingAccount;
  onClose: () => void;
};

function IconWhatsApp({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M9.2 9.3c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .5.4l.7 1.7c.1.2 0 .4-.1.6l-.4.5c-.1.1-.1.3 0 .4.4.7 1.1 1.4 1.9 1.9.1.1.3.1.4 0l.5-.4c.2-.1.4-.2.6-.1l1.7.7c.3.1.4.3.4.5v.5c0 .3 0 .5-.4.7A3.6 3.6 0 0 1 14 16a6.2 6.2 0 0 1-4.8-4.8 3.6 3.6 0 0 1 .1-1.9Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function NotifyRenewalDialog({
  device,
  account,
  onClose,
}: NotifyRenewalDialogProps) {
  const notifyRenewal = useNotifyDeviceRenewal();
  const [customNote, setCustomNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copiedPreview, setCopiedPreview] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [resultMessage, setResultMessage] = useState<string | null>(null);

  const rawKey = account.pgsharpKey;
  const keyEnding = rawKey.length > 6 ? rawKey.slice(-6) : rawKey;
  const clientName = device.customerName ?? device.customerUsername ?? 'Entrenador';
  const whatsapp = device.customerWhatsapp;

  const basePreview = buildPgsharpRenewalReminderTemplate({
    ...(device.customerName ? { customerName: device.customerName } : {}),
    ...(device.customerUsername
      ? { customerUsername: device.customerUsername }
      : {}),
    expiresOn: account.accountEndDate,
  });

  const fullPreview = customNote.trim()
    ? `${basePreview}\n\nNota: ${customNote.trim()}`
    : basePreview;

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!whatsapp) {
      setError('Este slot no cuenta con un número de WhatsApp registrado');
      return;
    }

    setError(null);
    try {
      const res = await notifyRenewal.mutateAsync({
        deviceId: device.id,
        dto: {
          ...(customNote.trim() ? { customNote: customNote.trim() } : {}),
        },
      });

      setSentSuccess(true);
      setResultMessage(
        res.status === 'SENT'
          ? `Mensaje enviado exitosamente a ${whatsapp} (ID: ${res.providerMsgId ?? 'OK'})`
          : `Notificación registrada con estado: ${res.status}`,
      );
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'No se pudo enviar la notificación vía Green-API',
        ),
      );
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(fullPreview);
    setCopiedPreview(true);
    window.setTimeout(() => setCopiedPreview(false), 1600);
  }

  return (
    <DialogShell
      title="Notificar renovación por WhatsApp"
      subtitle={`${device.deviceLabel} · ${clientName} · ${whatsapp ?? 'Sin WhatsApp'}`}
      labelledBy="notify-renewal-title"
      onClose={onClose}
      wide
    >
      {sentSuccess ? (
        <div className="mt-4 space-y-4">
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-emerald-800 dark:text-emerald-300">
            <div className="flex items-center gap-2">
              <span className="text-xl">✅</span>
              <p className="font-semibold text-sm">Notificación completada</p>
            </div>
            <p className="mt-1 text-xs">{resultMessage}</p>
          </div>
          <div className="flex justify-end">
            <Button type="button" onClick={onClose}>
              Entendido
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={(e) => void handleSend(e)} className="mt-4 space-y-4">
          {/* Metadata Card */}
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-border/80 bg-surface-2/40 p-3 text-xs sm:grid-cols-3">
            <div>
              <span className="text-fg-muted font-medium">Cliente:</span>
              <p className="font-semibold text-fg truncate">{clientName}</p>
            </div>
            <div>
              <span className="text-fg-muted font-medium">WhatsApp:</span>
              <p className="font-mono font-semibold text-fg truncate">
                {whatsapp ?? 'No configurado'}
              </p>
            </div>
            <div>
              <span className="text-fg-muted font-medium">Vencimiento:</span>
              <p className="font-semibold text-fg">
                {account.accountEndDate.slice(0, 10)}
              </p>
            </div>
            <div>
              <span className="text-fg-muted font-medium">Clave (Term.):</span>
              <p className="font-mono font-semibold text-fg">...{keyEnding}</p>
            </div>
            <div>
              <span className="text-fg-muted font-medium">Precio Slot:</span>
              <p className="font-semibold text-fg">
                {device.pricePaid != null ? formatBs(device.pricePaid) : '—'}
              </p>
            </div>
            <div>
              <span className="text-fg-muted font-medium">Canal:</span>
              <p className="font-semibold text-emerald-600 dark:text-emerald-400">
                Green-API WhatsApp
              </p>
            </div>
          </div>

          {/* Template preview */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-fg-muted uppercase tracking-wider">
                Vista previa del mensaje
              </span>
              <Button
                type="button"
                variant="secondary"
                className="px-2 py-0.5 text-xs"
                onClick={() => void handleCopy()}
              >
                {copiedPreview ? '¡Copiado!' : 'Copiar texto'}
              </Button>
            </div>
            <pre className="max-h-44 overflow-y-auto rounded-xl border border-border/70 bg-surface px-3 py-2.5 font-mono text-xs break-all whitespace-pre-wrap text-fg">
              {fullPreview}
            </pre>
          </div>

          {/* Custom note */}
          <label className="block space-y-1 text-sm">
            <span className="font-medium text-fg text-xs">
              Nota personalizada adicional (opcional)
            </span>
            <textarea
              className="min-h-16 w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-fg placeholder:text-fg-muted focus:border-brand focus:outline-none"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              maxLength={300}
              placeholder="Ej. Recordá que también tenemos disponible el pase mensual de Pokémon GO..."
            />
          </label>

          {error ? (
            <p className="rounded-lg bg-red-500/10 p-2.5 text-xs text-red-600 dark:text-red-400 font-medium">
              {error}
            </p>
          ) : null}

          {/* Action buttons */}
          <div className="flex items-center justify-between border-t border-border/70 pt-3">
            <span className="text-[11px] text-fg-muted">
              Anti-ban activo · Envío seguro
            </span>
            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" onClick={onClose}>
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={notifyRenewal.isPending || !whatsapp}
                className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <IconWhatsApp className="h-4 w-4" />
                {notifyRenewal.isPending ? 'Enviando…' : 'Enviar por WhatsApp'}
              </Button>
            </div>
          </div>
        </form>
      )}
    </DialogShell>
  );
}
