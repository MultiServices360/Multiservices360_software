import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import {
  Button,
  inputBaseClass,
  TextField,
  WhatsappPhoneInput,
} from '../../../shared/ui';
import { useAuthStore } from '../../auth/store/auth-store';
import { formatBs } from '../../dashboard/lib/dashboard-metrics';
import { ReportPriceDialog } from '../components/slot-action-dialogs';
import {
  useAdminAdjustSlotPrice,
  useGamingAccount,
  useUpdateGamingSlot,
} from '../hooks/use-pgsharp-queries';

export function EditSlotPage() {
  const { id, deviceId } = useParams<{ id: string; deviceId: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'ADMIN';

  const {
    data: account,
    isLoading,
    error: loadError,
  } = useGamingAccount(id);
  const updateMutation = useUpdateGamingSlot();
  const adjustPriceMutation = useAdminAdjustSlotPrice();

  const [customerName, setCustomerName] = useState('');
  const [customerWhatsapp, setCustomerWhatsapp] = useState('');
  const [notes, setNotes] = useState('');
  const [pricePaid, setPricePaid] = useState('');
  const [priceReason, setPriceReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [priceError, setPriceError] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const device = account?.devices.find((d) => d.id === deviceId);

  useEffect(() => {
    if (device) {
      setCustomerName(device.customerName ?? '');
      setCustomerWhatsapp(device.customerWhatsapp ?? '');
      setNotes(device.notes ?? '');
      setPricePaid(device.pricePaid != null ? String(device.pricePaid) : '');
    }
  }, [device]);

  const loadErrorMessage = loadError
    ? getErrorMessage(loadError, 'No se pudo cargar la cuenta')
    : null;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!deviceId || !device) return;
    setError(null);

    try {
      const dto: {
        customerWhatsapp: string;
        customerName?: string;
        notes: string;
      } = {
        customerWhatsapp,
        notes: notes.trim(),
      };
      const trimmedName = customerName.trim();
      if (trimmedName) {
        dto.customerName = trimmedName;
      }
      await updateMutation.mutateAsync({
        deviceId,
        dto,
      });
      navigate(`/app/pgsharp/${id}`);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo guardar el slot'));
    }
  }

  async function onSavePrice(event: FormEvent) {
    event.preventDefault();
    if (!deviceId) return;
    setPriceError(null);
    const value = Number(pricePaid);
    if (!Number.isFinite(value) || value <= 0) {
      setPriceError('Ingresá un precio válido');
      return;
    }
    try {
      await adjustPriceMutation.mutateAsync({
        deviceId,
        dto: { pricePaid: value, reason: priceReason.trim() },
      });
      setPriceReason('');
    } catch (err) {
      setPriceError(getErrorMessage(err, 'No se pudo corregir el precio'));
    }
  }

  if (isLoading && !account) {
    return <p className="px-1 text-sm text-fg-muted">Cargando slot…</p>;
  }

  if (!account || !device) {
    return (
      <p className="text-sm text-brand">
        {loadErrorMessage ?? 'Slot no encontrado'}
      </p>
    );
  }

  if (device.status !== 'OCCUPIED') {
    return (
      <div className="mx-auto w-full min-w-0 max-w-3xl space-y-4">
        <Link
          to={`/app/pgsharp/${id}`}
          className="text-sm font-medium text-brand transition hover:opacity-80"
        >
          ← Volver a la KEY
        </Link>
        <p className="text-sm text-fg-muted">
          Este slot está libre. Solo se pueden editar slots ocupados.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl space-y-6">
      <div>
        <Link
          to={`/app/pgsharp/${id}`}
          className="text-sm font-medium text-brand transition hover:opacity-80"
        >
          ← Volver a la KEY
        </Link>
        <h1 className="mt-2 font-display text-[1.75rem] font-semibold tracking-tight text-fg sm:text-[2rem]">
          Editar {device.deviceLabel}
        </h1>
        <p className="mt-1.5 text-sm text-fg-muted">
          Corregí los datos del cliente. El precio de la venta solo lo cambia un
          administrador.
        </p>
      </div>

      <section className="rounded-2xl border border-border/80 bg-surface p-4 shadow-[0_8px_28px_rgba(40,10,10,0.06)] sm:p-6">
        <h2 className="font-display text-base font-semibold text-fg">Precio</h2>
        <p className="mt-1 text-sm text-fg-muted">
          Precio actual:{' '}
          <span className="font-semibold tabular-nums text-fg">
            {device.pricePaid != null ? formatBs(device.pricePaid) : '—'}
          </span>
          {device.pendingPriceCorrection ? (
            <span className="ml-2 text-amber-700 dark:text-amber-300">
              Hay un informe pendiente.
            </span>
          ) : null}
        </p>

        {isAdmin ? (
          <form onSubmit={(e) => void onSavePrice(e)} className="mt-4 space-y-3">
            <TextField
              label="Nuevo precio (Bs)"
              value={pricePaid}
              onChange={(e) => setPricePaid(e.target.value)}
              inputMode="decimal"
              required
            />
            <label className="block space-y-1 text-sm">
              <span className="font-medium text-fg">Motivo de auditoría</span>
              <textarea
                className={[inputBaseClass, 'min-h-20 px-3 py-2'].join(' ')}
                value={priceReason}
                onChange={(e) => setPriceReason(e.target.value)}
                maxLength={500}
                required
                minLength={8}
                placeholder="Por qué se corrige este precio"
              />
            </label>
            {priceError ? (
              <p className="text-sm text-brand">{priceError}</p>
            ) : null}
            <Button
              type="submit"
              disabled={adjustPriceMutation.isPending}
              className="rounded-xl"
            >
              {adjustPriceMutation.isPending
                ? 'Corrigiendo…'
                : 'Guardar precio'}
            </Button>
          </form>
        ) : (
          <div className="mt-4">
            <Button
              type="button"
              variant="secondary"
              disabled={device.pendingPriceCorrection}
              onClick={() => setReportOpen(true)}
              className="rounded-xl"
            >
              {device.pendingPriceCorrection
                ? 'Informe ya enviado'
                : 'Reportar precio'}
            </Button>
          </div>
        )}
      </section>

      <form
        onSubmit={(e) => void onSubmit(e)}
        className="rounded-2xl border border-border/80 bg-surface p-4 shadow-[0_8px_28px_rgba(40,10,10,0.06)] sm:p-6"
      >
        <div className="space-y-4">
          <TextField
            label="Nombre cliente"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Juan"
            required
          />
          <label className="block space-y-1 text-sm">
            <span className="font-medium text-fg">WhatsApp</span>
            <WhatsappPhoneInput
              value={customerWhatsapp}
              onChange={setCustomerWhatsapp}
            />
            <span className="block text-[12px] text-fg-muted">
              Elegí el país (bandera) y anotá solo el número. Se guarda como
              +591…
            </span>
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium text-fg">Notas (opcional)</span>
            <textarea
              className={[inputBaseClass, 'min-h-20 px-3 py-2'].join(' ')}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={1000}
              placeholder="Notas internas del slot"
            />
          </label>
        </div>

        {error ? <p className="mt-4 text-sm text-brand">{error}</p> : null}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="ghost"
            onClick={() => navigate(`/app/pgsharp/${id}`)}
            className="rounded-xl"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={updateMutation.isPending}
            className="rounded-xl px-5 shadow-[0_8px_20px_rgba(235,3,9,0.22)]"
          >
            {updateMutation.isPending ? 'Guardando…' : 'Guardar cambios'}
          </Button>
        </div>
      </form>

      {reportOpen ? (
        <ReportPriceDialog
          device={device}
          onClose={() => setReportOpen(false)}
        />
      ) : null}
    </div>
  );
}
