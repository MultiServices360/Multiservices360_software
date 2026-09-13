import { useState } from 'react';
import {
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_LABELS,
  type ExpenseCategory,
  type ExpenseResponseDto,
} from '@ms360/shared';
import { Button, TextField } from '../../../shared/ui';
import { formatBs } from '../../dashboard/lib/dashboard-metrics';
import { useDeleteExpense } from '../hooks/use-finance';

interface ExpensesTableProps {
  expenses: ExpenseResponseDto[];
  isLoading: boolean;
  onOpenCreateModal: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  [EXPENSE_CATEGORIES.FOOD]:
    'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border-amber-500/20',
  [EXPENSE_CATEGORIES.PERSONAL_WITHDRAWAL]:
    'bg-purple-50 text-purple-800 dark:bg-purple-950/40 dark:text-purple-300 border-purple-500/20',
  [EXPENSE_CATEGORIES.TOOLS]:
    'bg-blue-50 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300 border-blue-500/20',
  [EXPENSE_CATEGORIES.SERVICES]:
    'bg-cyan-50 text-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-300 border-cyan-500/20',
  [EXPENSE_CATEGORIES.OTHER]:
    'bg-gray-50 text-gray-800 dark:bg-gray-950/40 dark:text-gray-300 border-gray-500/20',
};

export function ExpensesTable({
  expenses,
  isLoading,
  onOpenCreateModal,
}: ExpensesTableProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const deleteMutation = useDeleteExpense();

  const filtered = expenses.filter((e) => {
    const matchesSearch =
      !search ||
      e.description.toLowerCase().includes(search.toLowerCase()) ||
      (e.platform && e.platform.toLowerCase().includes(search.toLowerCase()));

    const matchesCategory =
      selectedCategory === 'all' || e.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const handleDelete = async (id: string, description: string) => {
    if (!window.confirm(`¿Seguro que deseás eliminar el gasto "${description}"?`)) {
      return;
    }
    setDeletingId(id);
    try {
      await deleteMutation.mutateAsync(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="rounded-3xl border border-border/80 bg-surface p-6 shadow-[0_8px_24px_rgba(40,10,10,0.04)]">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-fg">
            Registro de Gastos y Salidas del Mes
          </h3>
          <p className="text-xs text-fg-muted">
            Auditoría de compras personales, comidas, servicios y retiros
          </p>
        </div>

        <Button variant="primary" onClick={onOpenCreateModal}>
          + Registrar Gasto
        </Button>
      </div>

      {/* Filters Toolbar */}
      <div className="mt-5 flex flex-col sm:flex-row items-center gap-3">
        <div className="w-full sm:max-w-xs">
          <TextField
            placeholder="Buscar por descripción o plataforma…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={[
              'rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer',
              selectedCategory === 'all'
                ? 'bg-brand text-white shadow-xs'
                : 'bg-surface-2 text-fg-muted hover:text-fg',
            ].join(' ')}
          >
            Todos
          </button>
          {Object.entries(EXPENSE_CATEGORIES).map(([_, cat]) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={[
                'rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer',
                selectedCategory === cat
                  ? 'bg-brand text-white shadow-xs'
                  : 'bg-surface-2 text-fg-muted hover:text-fg',
              ].join(' ')}
            >
              {EXPENSE_CATEGORY_LABELS[cat as ExpenseCategory]}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="mt-4 overflow-x-auto">
        {isLoading ? (
          <div className="py-12 text-center text-sm text-fg-muted">
            Cargando gastos…
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-fg">
              No hay gastos registrados para este filtro.
            </p>
            <p className="mt-1 text-xs text-fg-muted">
              Hacé clic en "+ Registrar Gasto" para anotar salidas de dinero.
            </p>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border/80 text-[11px] font-semibold text-fg-muted uppercase tracking-wider">
                <th className="py-3 px-3">Fecha</th>
                <th className="py-3 px-3">Descripción</th>
                <th className="py-3 px-3">Categoría</th>
                <th className="py-3 px-3">Ámbito</th>
                <th className="py-3 px-3 text-right">Monto</th>
                <th className="py-3 px-3 text-center">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filtered.map((item) => {
                const date = new Date(item.expenseDate).toLocaleDateString('es-BO', {
                  day: '2-digit',
                  month: 'short',
                });
                const catColor =
                  CATEGORY_COLORS[item.category] ||
                  'bg-gray-50 text-gray-800 border-gray-500/20';

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-surface-2/50 transition-colors"
                  >
                    <td className="py-3 px-3 font-medium text-fg-muted tabular-nums">
                      {date}
                    </td>
                    <td className="py-3 px-3 font-semibold text-fg">
                      {item.description}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={[
                          'inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium',
                          catColor,
                        ].join(' ')}
                      >
                        {EXPENSE_CATEGORY_LABELS[item.category as ExpenseCategory] ||
                          item.category}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-fg-muted capitalize">
                      {item.platform || 'General'}
                    </td>
                    <td className="py-3 px-3 text-right font-display text-sm font-bold text-red-600 dark:text-red-400 tabular-nums">
                      -{formatBs(item.amount)}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id, item.description)}
                        disabled={deletingId === item.id}
                        title="Eliminar gasto"
                        className="rounded-lg p-1.5 text-fg-muted hover:bg-red-500/10 hover:text-red-600 transition cursor-pointer disabled:opacity-50"
                      >
                        <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
