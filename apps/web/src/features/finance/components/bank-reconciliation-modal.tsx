import { useState, type FormEvent } from 'react';
import { Button, TextField } from '../../../shared/ui';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import { useSetStartingBalance } from '../hooks/use-finance';

interface BankReconciliationModalProps {
  year: number;
  month: number;
  currentBalance: number;
  currentNotes?: string | null;
  onClose: () => void;
}

export function BankReconciliationModal({
  year,
  month,
  currentBalance,
  currentNotes,
  onClose,
}: BankReconciliationModalProps) {
  const [balance, setBalance] = useState(String(currentBalance || ''));
  const [notes, setNotes] = useState(currentNotes ?? '');
  const [error, setError] = useState<string | null>(null);

  const mutation = useSetStartingBalance();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const num = parseFloat(balance);
    if (isNaN(num) || num < 0) {
      setError('Ingresá un saldo inicial válido mayor o igual a 0');
      return;
    }

    try {
      await mutation.mutateAsync({
        year,
        month,
        startingBalance: num,
        notes: notes.trim() || null,
      });
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo guardar el saldo inicial'));
    }
  };

  const monthName = new Date(year, month - 1, 1).toLocaleDateString('es-BO', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-[0_20px_50px_rgba(0,0,0,0.25)] animate-[scaleIn_200ms_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <line x1="2" y1="10" x2="22" y2="10" />
              </svg>
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold text-fg">
                Saldo Inicial de Caja
              </h2>
              <p className="text-xs text-fg-muted capitalize">{monthName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-fg-muted hover:bg-surface-2 hover:text-fg"
          >
            ✕
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-fg-muted">
          Registrá el dinero exacto con el que abriste el mes en tu cuenta bancaria o QR.
          A partir de este saldo, el sistema sumará automáticamente cada cobro y restará las compras de KEYs y gastos.
        </p>

        {error ? (
          <div className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-600 dark:text-red-400">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <TextField
            label="Saldo en Banco / QR (Bs)"
            type="number"
            step="any"
            min="0"
            required
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
            placeholder="Ej: 190.00"
            autoFocus
          />

          <div>
            <label className="block text-xs font-medium text-fg-muted mb-1">
              Nota u observación (opcional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej: Saldo verificado en BNB / Banco Unión al iniciar mes"
              rows={2}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-muted/60 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
            />
          </div>

          <div className="mt-6 flex justify-end gap-2 pt-2 border-t border-border/60">
            <Button variant="secondary" onClick={onClose} type="button">
              Cancelar
            </Button>
            <Button variant="primary" type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Guardando…' : 'Guardar Saldo'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
