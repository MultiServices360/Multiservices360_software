import { FormEvent, useEffect, useState } from 'react';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button } from '../../../shared/ui/button';
import { TextField } from '../../../shared/ui/text-field';
import type { GamingMailbox } from '../api/pgsharp-api';
import { useUpdateGamingMailbox } from '../hooks/use-pgsharp-queries';

type EditMailboxDialogProps = {
  mailbox: GamingMailbox | null;
  open: boolean;
  onClose: () => void;
};

export function EditMailboxDialog({
  mailbox,
  open,
  onClose,
}: EditMailboxDialogProps) {
  const updateMutation = useUpdateGamingMailbox();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [label, setLabel] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mailbox) {
      setEmail(mailbox.email);
      setPassword('');
      setLabel(mailbox.label ?? '');
      setIsActive(mailbox.isActive);
      setError(null);
    }
  }, [mailbox]);

  if (!open || !mailbox) return null;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!mailbox) return;
    setError(null);
    try {
      await updateMutation.mutateAsync({
        id: mailbox.id,
        dto: {
          email,
          password: password.trim() ? password : undefined,
          label: label.trim() || undefined,
          isActive,
        },
      });
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo actualizar la cuenta Gmail'));
    }
  }

  function handleClose() {
    setError(null);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-mailbox-title"
      onClick={handleClose}
    >
      <div
        className="w-full min-w-0 max-w-md rounded-2xl border border-border bg-surface p-4 shadow-[0_16px_40px_rgba(40,10,10,0.18)] sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="edit-mailbox-title"
          className="font-display text-lg font-semibold text-fg"
        >
          Editar cuenta Gmail
        </h2>
        <p className="mt-1 text-sm text-fg-muted">
          Actualiza los datos del correo o ingresa una nueva contraseña para actualizarla.
        </p>

        <form className="mt-4 space-y-3" onSubmit={(e) => void onSubmit(e)}>
          <TextField
            label="Gmail"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="off"
          />
          <TextField
            label="Nueva Contraseña (dejar en blanco para mantener la actual)"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Opcional"
            autoComplete="new-password"
          />
          <TextField
            label="Etiqueta"
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Ej. Cuenta principal"
          />
          <label className="flex items-center gap-2 text-sm text-fg pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 rounded border-border text-brand focus:ring-brand"
            />
            <span>Cuenta activa (disponible para nuevas KEYs)</span>
          </label>

          {error ? <p className="text-sm text-brand">{error}</p> : null}
          <div className="flex flex-wrap gap-2 pt-2">
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Guardando…' : 'Guardar cambios'}
            </Button>
            <Button type="button" variant="secondary" onClick={handleClose}>
              Cancelar
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
