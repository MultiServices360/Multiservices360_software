import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  normalizeCustomerUsername,
  normalizeWhatsapp,
  type UpdateCustomerDto,
} from '@ms360/shared';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button, TextField, WhatsappPhoneInput } from '../../../shared/ui';
import {
  useCreateCustomer,
  useCustomerProfile,
  useUpdateCustomer,
} from '../hooks/use-customers-queries';

type CustomerFormPageProps = {
  mode: 'create' | 'edit';
};

/** The phone input reports the bare dial code (e.g. +591) when no number was typed. */
function hasSubscriberNumber(e164: string): boolean {
  return e164.replace(/\D/g, '').length > 4;
}

export function CustomerFormPage({ mode }: CustomerFormPageProps) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data: existing, isLoading } = useCustomerProfile(
    mode === 'edit' ? id : undefined,
  );
  const createMutation = useCreateCustomer();
  const updateMutation = useUpdateCustomer();

  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!existing) return;
    setUsername(existing.username ?? '');
    setName(existing.name);
    setWhatsapp(existing.whatsapp ?? '');
    setNotes(existing.notes ?? '');
  }, [existing]);

  const backHref =
    mode === 'edit' && id ? `/app/clientes/${id}` : '/app/clientes';
  const normalizedUsername = normalizeCustomerUsername(username);
  const usernameRequired = mode === 'create' || Boolean(existing?.username);
  const saving = createMutation.isPending || updateMutation.isPending;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      if (mode === 'create') {
        const payload: {
          username: string;
          name: string;
          whatsapp: string;
          notes?: string;
        } = { username, name: name.trim(), whatsapp };
        if (notes.trim()) payload.notes = notes.trim();
        const created = await createMutation.mutateAsync(payload);
        navigate(`/app/clientes/${created.id}`);
        return;
      }
      if (!id || !existing) return;
      const dto: UpdateCustomerDto = {};
      if (normalizedUsername && normalizedUsername !== existing.username) {
        dto.username = username;
      }
      if (name.trim() !== existing.name) dto.name = name.trim();
      const nextWhatsapp = normalizeWhatsapp(whatsapp);
      if (
        nextWhatsapp !== (existing.whatsapp ?? '') &&
        (existing.whatsapp || hasSubscriberNumber(nextWhatsapp))
      ) {
        dto.whatsapp = whatsapp;
      }
      if (notes.trim() !== (existing.notes ?? '')) {
        dto.notes = notes.trim() ? notes.trim() : null;
      }
      if (Object.keys(dto).length > 0) {
        await updateMutation.mutateAsync({ id, dto });
      }
      navigate(backHref);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo guardar el cliente'));
    }
  }

  if (mode === 'edit' && isLoading) {
    return <p className="px-1 text-sm text-fg-muted">Cargando…</p>;
  }

  return (
    <div className="w-full min-w-0 max-w-full space-y-5">
      <div className="mx-auto w-full max-w-3xl">
        <Link
          to={backHref}
          className="text-sm font-medium text-brand hover:opacity-80"
        >
          {mode === 'edit' ? '← Volver al perfil' : '← Volver a clientes'}
        </Link>
        <h1 className="mt-2 font-display text-[24px] font-semibold tracking-tight text-fg">
          {mode === 'create' ? 'Nuevo cliente' : 'Editar cliente'}
        </h1>
        <p className="mt-1 text-sm text-fg-muted">
          El usuario es lo que el cliente te dicta en la próxima compra para
          traer su WhatsApp automáticamente.
        </p>
      </div>
      <form
        onSubmit={(event) => void onSubmit(event)}
        className="mx-auto w-full max-w-3xl space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6"
      >
        <TextField
          label="Usuario"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="ej. juanperez"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required={usernameRequired}
          startAdornment={<span className="text-sm">@</span>}
          hint={
            normalizedUsername
              ? `Se guarda como @${normalizedUsername}`
              : '3 a 30 caracteres: letras, números, punto o guion bajo'
          }
        />
        <TextField
          label="Nombre"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Juan Pérez"
          required
        />
        <label className="block space-y-1 text-sm">
          <span className="font-medium text-fg">WhatsApp</span>
          <WhatsappPhoneInput value={whatsapp} onChange={setWhatsapp} />
          <span className="block text-[12px] text-fg-muted">
            Pedíselo al cliente una sola vez. No se puede obtener desde su
            nombre de usuario de WhatsApp.
          </span>
        </label>
        <TextField
          label="Notas (opcional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Preferencias, referido por…"
        />
        {error ? <p className="text-sm text-brand">{error}</p> : null}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate(backHref)}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Guardando…' : 'Guardar'}
          </Button>
        </div>
      </form>
    </div>
  );
}
