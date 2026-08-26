import { useState } from 'react';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button } from '../../../shared/ui/button';
import type { GamingMailbox } from '../api/pgsharp-api';
import { useDeleteGamingMailbox } from '../hooks/use-pgsharp-queries';

type DeleteMailboxDialogProps = {
  mailbox: GamingMailbox | null;
  open: boolean;
  onClose: () => void;
};

export function DeleteMailboxDialog({
  mailbox,
  open,
  onClose,
}: DeleteMailboxDialogProps) {
  const deleteMutation = useDeleteGamingMailbox();
  const [error, setError] = useState<string | null>(null);

  if (!open || !mailbox) return null;

  const hasLinkedKeys = (mailbox.accountsCount ?? 0) > 0;

  async function onConfirm() {
    if (!mailbox || hasLinkedKeys) return;
    setError(null);
    try {
      await deleteMutation.mutateAsync(mailbox.id);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo eliminar la cuenta Gmail'));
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
      aria-labelledby="delete-mailbox-title"
      onClick={handleClose}
    >
      <div
        className="w-full min-w-0 max-w-md rounded-2xl border border-border bg-surface p-4 shadow-[0_16px_40px_rgba(40,10,10,0.18)] sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="delete-mailbox-title"
          className="font-display text-lg font-semibold text-fg"
        >
          Eliminar cuenta Gmail
        </h2>

        {hasLinkedKeys ? (
          <div className="mt-3 space-y-3">
            <p className="text-sm text-fg-muted">
              El correo <span className="font-mono font-semibold text-fg">{mailbox.email}</span> tiene{' '}
              <strong className="text-brand font-semibold">{mailbox.accountsCount} KEY(s) vinculada(s)</strong>.
            </p>
            <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300">
              No puedes eliminar este correo mientras tenga KEYs asociadas para evitar dejar licencias huérfanas. Puedes editar la KEY o desactivar este correo.
            </div>
            <div className="flex justify-end pt-2">
              <Button type="button" variant="secondary" onClick={handleClose}>
                Entendido
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-3 space-y-3">
            <p className="text-sm text-fg-muted">
              ¿Estás seguro de que deseas eliminar el correo <span className="font-mono font-semibold text-fg">{mailbox.email}</span> del catálogo?
            </p>
            <p className="text-xs text-fg-muted">
              Esta acción no se puede deshacer.
            </p>
            {error ? <p className="text-sm text-brand">{error}</p> : null}
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <Button
                type="button"
                className="bg-red-600 text-white hover:bg-red-700"
                disabled={deleteMutation.isPending}
                onClick={() => void onConfirm()}
              >
                {deleteMutation.isPending ? 'Eliminando…' : 'Sí, eliminar correo'}
              </Button>
              <Button type="button" variant="secondary" onClick={handleClose}>
                Cancelar
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
