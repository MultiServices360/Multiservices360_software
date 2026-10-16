import { useState } from 'react';
import {
  EXPENSE_CATEGORY_LABELS,
  type ExpenseCategory,
} from '@ms360/shared';
import { Button } from '../../../shared/ui';
import { formatBs } from '../../dashboard/lib/dashboard-metrics';
import { useAuthStore } from '../../auth/store/auth-store';
import { CashflowHeroCard } from '../components/cashflow-hero-card';
import { BankReconciliationModal } from '../components/bank-reconciliation-modal';
import { ExpenseCreateModal } from '../components/expense-create-modal';
import { ExpensesTable } from '../components/expenses-table';
import { PriceCorrectionsPanel } from '../components/price-corrections-panel';
import { useCashflowSummary, useExpensesList } from '../hooks/use-finance';

export function FinanceHubPage() {
  const now = new Date();
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'ADMIN';
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);

  const [isStartingBalanceModalOpen, setIsStartingBalanceModalOpen] =
    useState(false);
  const [isCreateExpenseModalOpen, setIsCreateExpenseModalOpen] = useState(false);

  const { data: summary, isLoading: isSummaryLoading } = useCashflowSummary(
    selectedYear,
    selectedMonth,
  );

  const { data: expensesData, isLoading: isExpensesLoading } = useExpensesList({
    year: selectedYear,
    month: selectedMonth,
    page: 1,
    pageSize: 100,
  });

  const monthDate = new Date(selectedYear, selectedMonth - 1, 1);
  const monthName = monthDate.toLocaleDateString('es-BO', {
    month: 'long',
    year: 'numeric',
  });

  const handlePrevMonth = () => {
    if (selectedMonth === 1) {
      setSelectedYear((y) => y - 1);
      setSelectedMonth(12);
    } else {
      setSelectedMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedYear((y) => y + 1);
      setSelectedMonth(1);
    } else {
      setSelectedMonth((m) => m + 1);
    }
  };

  const handleCurrentMonth = () => {
    setSelectedYear(now.getFullYear());
    setSelectedMonth(now.getMonth() + 1);
  };

  const isCurrentMonth =
    selectedYear === now.getFullYear() && selectedMonth === now.getMonth() + 1;

  const netMarginPct =
    summary && summary.revenue > 0
      ? (summary.netProfit / summary.revenue) * 100
      : 0;

  return (
    <div className="space-y-6 animate-[fadeIn_300ms_ease-out]">
      {/* Header & Month Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-[2rem] font-bold tracking-tight text-fg">
            Control de Caja & Conciliación
          </h1>
          <p className="mt-1 text-sm text-fg-muted">
            Monitoreo en tiempo real de facturación, costo de KEYs, gastos y saldo en banca móvil
          </p>
        </div>

        {/* Month Picker Controls */}
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-2xl border border-border bg-surface p-1 shadow-xs">
            <button
              type="button"
              onClick={handlePrevMonth}
              title="Mes anterior"
              className="flex h-8 w-8 items-center justify-center rounded-xl text-fg-muted hover:bg-surface-2 hover:text-fg transition cursor-pointer"
            >
              ◀
            </button>
            <span className="min-w-36 text-center text-xs font-semibold capitalize text-fg">
              {monthName}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              title="Mes siguiente"
              className="flex h-8 w-8 items-center justify-center rounded-xl text-fg-muted hover:bg-surface-2 hover:text-fg transition cursor-pointer"
            >
              ▶
            </button>
          </div>

          {!isCurrentMonth ? (
            <Button variant="secondary" onClick={handleCurrentMonth}>
              Hoy
            </Button>
          ) : null}

          <Button
            variant="primary"
            onClick={() => setIsCreateExpenseModalOpen(true)}
          >
            + Gasto
          </Button>
        </div>
      </div>

      {/* Main Bank Reconciliation Hero */}
      {isSummaryLoading || !summary ? (
        <div className="rounded-3xl border border-border bg-surface p-12 text-center text-fg-muted">
          Cargando conciliación de caja…
        </div>
      ) : (
        <CashflowHeroCard
          summary={summary}
          onEditStartingBalance={() => setIsStartingBalanceModalOpen(true)}
        />
      )}

      {isAdmin ? <PriceCorrectionsPanel /> : null}

      {/* 4 Financial Stat Cards */}
      {summary ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {/* Card 1: Facturación Bruta */}
          <div className="rounded-2xl border border-border/80 bg-surface p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-fg-muted">
                Facturación Bruta (QR)
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
                ↗
              </span>
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-fg tabular-nums">
              {formatBs(summary.revenue, 2)}
            </p>
            <p className="mt-1 text-xs text-fg-muted">
              {summary.salesCount} venta{summary.salesCount === 1 ? '' : 's'} cobradas
            </p>
          </div>

          {/* Card 2: Costo de KEYs (COGS) */}
          <div className="rounded-2xl border border-border/80 bg-surface p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-fg-muted">
                Inversión en KEYs (COGS)
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
                ↘
              </span>
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
              {formatBs(summary.cogs, 2)}
            </p>
            <p className="mt-1 text-xs text-fg-muted">
              {summary.keysPurchasedCount} KEY{summary.keysPurchasedCount === 1 ? '' : 's'} adquiridas a proveedores
            </p>
          </div>

          {/* Card 3: Gastos y Retiros */}
          <div className="rounded-2xl border border-border/80 bg-surface p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-fg-muted">
                Gastos & Retiros
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/10 text-red-600">
                ↘
              </span>
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-red-600 dark:text-red-400 tabular-nums">
              {formatBs(summary.expenses, 2)}
            </p>
            <p className="mt-1 text-xs text-fg-muted">
              Salidas personales y operativas
            </p>
          </div>

          {/* Card 4: Ganancia Neta Real */}
          <div className="rounded-2xl border border-brand/30 bg-brand-soft/20 p-5 shadow-xs ring-1 ring-brand/20">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-brand uppercase tracking-wider">
                Ganancia Neta Real
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white font-bold">
                $
              </span>
            </div>
            <p className="mt-2 font-display text-2xl font-extrabold text-fg tabular-nums">
              {formatBs(summary.netProfit, 2)}
            </p>
            <p className="mt-1 text-xs font-medium text-fg-muted">
              Margen real del negocio: {netMarginPct.toFixed(1)}%
            </p>
          </div>
        </div>
      ) : null}

      {/* Expenses Breakdown by Category (Chips) */}
      {summary && summary.expensesByCategory.length > 0 ? (
        <section className="rounded-2xl border border-border/80 bg-surface p-5 shadow-xs">
          <h3 className="text-xs font-semibold text-fg-muted uppercase tracking-wider mb-3">
            Desglose de Salidas por Categoría
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {summary.expensesByCategory.map((cat) => (
              <div
                key={cat.category}
                className="flex items-center justify-between rounded-xl border border-border/60 bg-surface-2/40 p-3"
              >
                <div>
                  <p className="text-xs font-semibold text-fg">
                    {EXPENSE_CATEGORY_LABELS[cat.category as ExpenseCategory] ||
                      cat.category}
                  </p>
                  <p className="text-[11px] text-fg-muted">
                    {cat.count} registro{cat.count === 1 ? '' : 's'}
                  </p>
                </div>
                <span className="font-display text-sm font-bold text-red-600 dark:text-red-400 tabular-nums">
                  -{formatBs(cat.total)}
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Expenses History Table */}
      <ExpensesTable
        expenses={expensesData?.items ?? []}
        isLoading={isExpensesLoading}
        onOpenCreateModal={() => setIsCreateExpenseModalOpen(true)}
      />

      {/* Modals */}
      {isStartingBalanceModalOpen && summary ? (
        <BankReconciliationModal
          year={selectedYear}
          month={selectedMonth}
          currentBalance={summary.period.startingBalance}
          currentNotes={summary.period.notes}
          onClose={() => setIsStartingBalanceModalOpen(false)}
        />
      ) : null}

      {isCreateExpenseModalOpen ? (
        <ExpenseCreateModal
          onClose={() => setIsCreateExpenseModalOpen(false)}
        />
      ) : null}
    </div>
  );
}
