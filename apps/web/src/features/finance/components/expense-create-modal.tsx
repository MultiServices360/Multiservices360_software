import { useState, type FormEvent } from 'react';
import {
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_LABELS,
  ExpenseCategoryList,
  type ExpenseCategory,
} from '@ms360/shared';
import { Button, TextField } from '../../../shared/ui';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import { useCreateExpense } from '../hooks/use-finance';

interface ExpenseCreateModalProps {
  onClose: () => void;
}

export function ExpenseCreateModal({ onClose }: ExpenseCreateModalProps) {
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>(
    EXPENSE_CATEGORIES.FOOD,
  );
  const [amount, setAmount] = useState('');
  const [platform, setPlatform] = useState('general');
  const [expenseDate, setExpenseDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [error, setError] = useState<string | null>(null);

  const mutation = useCreateExpense();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('El monto debe ser un número positivo mayor a 0');
      return;
    }

    if (!description.trim()) {
      setError('Ingresá una descripción para el gasto');
      return;
    }

    try {
      await mutation.mutateAsync({
        description: description.trim(),
        category,
        amount: numAmount,
        platform,
        expenseDate: new Date(`${expenseDate}T12:00:00`),
      });
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo registrar el gasto'));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-[0_20px_50px_rgba(0,0,0,0.25)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold text-fg">
                Registrar Salida de Dinero
              </h2>
              <p className="text-xs text-fg-muted">
                Gastos operativos, retiros personales o consumos del negocio
              </p>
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

        {error ? (
          <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-600 dark:text-red-400">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <TextField
            label="Descripción del gasto"
            type="text"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ej: Empanadas almuerzo, Cena BNB, Hosting Vercel"
            autoFocus
          />

          <div className="grid grid-cols-2 gap-3">
            <TextField
              label="Monto en Bolivianos (Bs)"
              type="number"
              step="any"
              min="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Ej: 20.00"
            />

            <div>
              <label className="block text-xs font-medium text-fg-muted mb-1">
                Fecha del gasto
              </label>
              <input
                type="date"
                required
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-fg focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-fg-muted mb-1.5">
              Categoría
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ExpenseCategoryList.map((cat) => {
                const selected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={[
                      'flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium text-left transition',
                      selected
                        ? 'border-brand bg-brand-soft text-brand font-semibold shadow-xs'
                        : 'border-border/80 bg-surface-2/40 text-fg hover:border-brand/40',
                    ].join(' ')}
                  >
                    <span
                      className={[
                        'h-2 w-2 rounded-full',
                        selected ? 'bg-brand' : 'bg-fg-muted/40',
                      ].join(' ')}
                    />
                    <span className="truncate">{EXPENSE_CATEGORY_LABELS[cat]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-fg-muted mb-1">
              Ámbito o Plataforma
            </label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-fg focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
            >
              <option value="general">General (Caja del Negocio)</option>
              <option value="personal">Personal (Retiro / Consumo Propio)</option>
              <option value="pgsharp">PGSharp (Servicios / Herramientas)</option>
            </select>
          </div>

          <div className="mt-6 flex justify-end gap-2 pt-3 border-t border-border/60">
            <Button variant="secondary" onClick={onClose} type="button">
              Cancelar
            </Button>
            <Button variant="primary" type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Registrando…' : 'Registrar Gasto'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
