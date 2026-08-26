import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button } from '../../../shared/ui/button';
import type { GamingAccount } from '../api/pgsharp-api';
import { useDeleteGamingAccount } from '../hooks/use-pgsharp-queries';

type DeleteAccountDialogProps = {
  account: GamingAccount | null;
  open: boolean;
  onClose: () => void;
};

export function DeleteAccountDialog({
  account,
  open,
  onClose,
}: DeleteAccountDialogProps) {
  const navigate = useNavigate();
  const deleteMutation = useDeleteGamingAccount();
  const [error, setError] = useState<string | null>(null);

  if (!open || !account) return null;

  const occupiedCount = account.devices.filter((d) => d.status === 'OCCUPIED').length;

  async function onConfirm() {
    if (!account) return;
    setError(null);
    try {
      await deleteMutation.mutateAsync(account.id);
      const backUrl =
        account.billingCycle === 'QUARTERLY'
          ? '/app/pgsharp/trimestral'
          : '/app/pgsharp/mensual';
      navigate(backUrl);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo eliminar la cuenta'));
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
      aria-labelledby="delete-account-title"
      onClick={handleClose}
    >
      <div
        className="w-full min-w-0 max-w-md rounded-2xl border border-border bg-surface p-4 shadow-[0_16px_40px_rgba(40,10,10,0.18)] sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="delete-account-title"
          className="font-display text-lg font-semibold text-fg"
        >
          Eliminar KEY PGSharp
        </h2>

        <div className="mt-3 space-y-3">
          <p className="text-sm text-fg-muted">
            ¿Estás seguro de que deseas eliminar permanentemente la KEY{' '}
            <span className="font-mono font-semibold text-fg break-all">
              {account.pgsharpKey}
            </span>?
          </p>

          {occupiedCount > 0 ? (
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-brand font-medium">
              Atención: Esta KEY tiene {occupiedCount} slot(s) ocupado(s). Al eliminarla, se removerán todos sus slots asociados.
            </div>
          ) : null}

          {error ? <p className="text-sm text-brand">{error}</p> : null}

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <Button
              type="button"
              className="bg-red-600 text-white hover:bg-red-700"
              disabled={deleteMutation.isPending}
              onClick={() => void onConfirm()}
            >
              {deleteMutation.isPending ? 'Eliminando…' : 'Sí, eliminar KEY'}
            </Button>
            <Button type="button" variant="secondary" onClick={handleClose}>
              Cancelar
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
