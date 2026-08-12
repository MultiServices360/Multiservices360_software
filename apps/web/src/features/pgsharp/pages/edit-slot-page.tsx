import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import {
  Button,
  inputBaseClass,
  TextField,
  WhatsappPhoneInput,
} from '../../../shared/ui';
import {
  useGamingAccount,
  useUpdateGamingSlot,
} from '../hooks/use-pgsharp-queries';

export function EditSlotPage() {
  const { id, deviceId } = useParams<{ id: string; deviceId: string }>();
  const navigate = useNavigate();

  const {
    data: account,
    isLoading,
    error: loadError,
  } = useGamingAccount(id);
  const updateMutation = useUpdateGamingSlot();

  const [customerName, setCustomerName] = useState('');
  const [customerWhatsapp, setCustomerWhatsapp] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const device = account?.devices.find((d) => d.id === deviceId);

  useEffect(() => {
    if (device) {
      setCustomerName(device.customerName ?? '');
      setCustomerWhatsapp(device.customerWhatsapp ?? '');
      setNotes(device.notes ?? '');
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
      await updateMutation.mutateAsync({
        deviceId,
        dto: {
          customerWhatsapp,
          customerName: customerName.trim() || undefined,
          notes: notes.trim(),
        },
      });
      navigate(`/app/pgsharp/${id}`);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo guardar el slot'));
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
          Corregí los datos del cliente. El precio y la venta original no se
          modifican.
        </p>
      </div>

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
    </div>
  );
}
