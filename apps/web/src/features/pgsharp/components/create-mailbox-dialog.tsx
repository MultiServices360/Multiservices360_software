import { FormEvent, useState } from 'react';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button } from '../../../shared/ui/button';
import { TextField } from '../../../shared/ui/text-field';
import { useCreateGamingMailbox } from '../hooks/use-pgsharp-queries';

type CreateMailboxDialogProps = {
  open: boolean;
  onClose: () => void;
};

export function CreateMailboxDialog({ open, onClose }: CreateMailboxDialogProps) {
  const createMutation = useCreateGamingMailbox();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [label, setLabel] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (!open) return null;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setDone(false);
    try {
      await createMutation.mutateAsync({
        email,
        password,
        label: label.trim() || undefined,
      });
      setDone(true);
      setEmail('');
      setPassword('');
      setLabel('');
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo crear la cuenta Gmail'));
    }
  }

  function handleClose() {
    setError(null);
    setDone(false);
    setEmail('');
    setPassword('');
    setLabel('');
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-mailbox-title"
      onClick={handleClose}
    >
      <div
        className="w-full min-w-0 max-w-md rounded-2xl border border-border bg-surface p-4 shadow-[0_16px_40px_rgba(40,10,10,0.18)] sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="create-mailbox-title"
          className="font-display text-lg font-semibold text-fg"
        >
          Nueva cuenta Gmail
        </h2>
        <p className="mt-1 text-sm text-fg-muted">
          Se guarda en el catálogo para reutilizarla al crear o migrar KEY.
        </p>

        {done ? (
          <div className="mt-4 space-y-3">
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
              Cuenta Gmail agregada al catálogo.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={() => setDone(false)}>
                Agregar otra
              </Button>
              <Button type="button" variant="secondary" onClick={handleClose}>
                Cerrar
              </Button>
            </div>
          </div>
        ) : (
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
              label="Contraseña"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
            <TextField
              label="Etiqueta (opcional)"
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Ej. Cuenta principal"
            />
            {error ? <p className="text-sm text-brand">{error}</p> : null}
            <div className="flex flex-wrap gap-2 pt-1">
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Guardando…' : 'Guardar correo'}
              </Button>
              <Button type="button" variant="secondary" onClick={handleClose}>
                Cancelar
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
