import { useState } from 'react';
import type { CashflowSummaryResponseDto } from '@ms360/shared';
import { formatBs } from '../../dashboard/lib/dashboard-metrics';

interface CashflowHeroCardProps {
  summary: CashflowSummaryResponseDto;
  onEditStartingBalance: () => void;
}

export function CashflowHeroCard({
  summary,
  onEditStartingBalance,
}: CashflowHeroCardProps) {
  const [userBankInput, setUserBankInput] = useState('');

  const startingBalance = summary.period.startingBalance;
  const revenue = summary.revenue;
  const cogs = summary.cogs;
  const ordersCost = summary.ordersCost ?? 0;
  const expenses = summary.expenses;
  const projectedBalance = summary.projectedBankBalance;

  const parsedBankInput = parseFloat(userBankInput);
  const hasInput = !isNaN(parsedBankInput);
  const diff = hasInput ? parsedBankInput - projectedBalance : 0;
  const isPerfectMatch = hasInput && Math.abs(diff) < 0.01;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-brand/30 bg-gradient-to-br from-surface via-surface to-brand-soft/20 p-6 shadow-[0_16px_40px_rgba(235,3,9,0.08)]">
      {/* Decorative glow */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand/10 blur-3xl" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        {/* Left Column: Bank Balance & Formula */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-white shadow-xs">
              <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <line x1="2" y1="10" x2="22" y2="10" />
              </svg>
            </span>
            <h2 className="font-display text-sm font-semibold tracking-wide uppercase text-fg-muted">
              Conciliación Bancaria & Saldo Teórico en QR
            </h2>
          </div>

          <div>
            <div className="flex items-baseline gap-3">
              <span className="font-display text-4xl font-bold tracking-tight text-fg sm:text-5xl tabular-nums">
                {formatBs(projectedBalance, 2)}
              </span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                Saldo estimado en tu App Bancaria
              </span>
            </div>
            <p className="mt-1.5 text-xs text-fg-muted">
              Dinero que deberías tener disponible en tu cuenta tras cobros, compras de KEYs y gastos registrados.
            </p>
          </div>

          {/* Detailed Math Line */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <button
              type="button"
              onClick={onEditStartingBalance}
              title="Clic para ajustar saldo inicial"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1 font-medium text-fg hover:border-brand/40 hover:text-brand transition cursor-pointer"
            >
              <span>Saldo inicial:</span>
              <strong className="text-fg">{formatBs(startingBalance, 2)}</strong>
              <span className="text-[10px] text-brand underline">Editar</span>
            </button>

            <span className="text-fg-muted font-bold">+</span>

            <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-2.5 py-1 text-emerald-700 dark:text-emerald-300 font-medium">
              <span>Cobros QR:</span>
              <strong>+{formatBs(revenue, 2)}</strong>
            </div>

            <span className="text-fg-muted font-bold">-</span>

            <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/5 px-2.5 py-1 text-amber-700 dark:text-amber-300 font-medium">
              <span>Compra KEYs:</span>
              <strong>-{formatBs(cogs, 2)}</strong>
            </div>

            {ordersCost > 0 ? (
              <>
                <span className="text-fg-muted font-bold">-</span>
                <div className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/30 bg-purple-500/5 px-2.5 py-1 text-purple-700 dark:text-purple-300 font-medium">
                  <span>Recargas / Pedidos:</span>
                  <strong>-{formatBs(ordersCost, 2)}</strong>
                </div>
              </>
            ) : null}

            <span className="text-fg-muted font-bold">-</span>

            <div className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/5 px-2.5 py-1 text-red-700 dark:text-red-300 font-medium">
              <span>Gastos:</span>
              <strong>-{formatBs(expenses, 2)}</strong>
            </div>
          </div>
        </div>

        {/* Right Column: Live Arqueo Tool */}
        <div className="w-full lg:max-w-xs rounded-2xl border border-border/80 bg-surface/90 backdrop-blur-md p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-fg">
              Arqueador de Caja en Vivo
            </h3>
            <span className="text-[11px] text-fg-muted">Verificación</span>
          </div>

          <p className="mt-1 text-[11px] text-fg-muted">
            Ingresá el saldo que ves ahora en tu banca móvil para comprobar si cuadra:
          </p>

          <div className="mt-2.5">
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-xs font-semibold text-fg-muted">
                Bs
              </span>
              <input
                type="number"
                step="any"
                min="0"
                value={userBankInput}
                onChange={(e) => setUserBankInput(e.target.value)}
                placeholder={projectedBalance.toFixed(2)}
                className="w-full rounded-xl border border-border bg-surface pl-9 pr-3 py-2 text-sm font-semibold text-fg placeholder:text-fg-muted/40 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
              />
            </div>
          </div>

          {hasInput ? (
            <div className="mt-2.5">
              {isPerfectMatch ? (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 animate-[fadeIn_150ms]">
                  <span className="text-base">✓</span>
                  <span>¡Caja cuadrada al centavo! Coincide al 100%.</span>
                </div>
              ) : diff > 0 ? (
                <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-2.5 text-xs text-blue-700 dark:text-blue-300 animate-[fadeIn_150ms]">
                  <p className="font-semibold">
                    Sobrante en banco: +{formatBs(diff, 2)}
                  </p>
                  <p className="text-[10px] opacity-80 mt-0.5">
                    Tenés más dinero en tu cuenta del registrado. ¿Hubo algún cobro extra?
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-700 dark:text-red-300 animate-[fadeIn_150ms]">
                  <p className="font-semibold">
                    Faltante en banco: -{formatBs(Math.abs(diff), 2)}
                  </p>
                  <p className="text-[10px] opacity-80 mt-0.5">
                    Falta dinero en banco. ¿Compraste algo o tuviste un retiro no anotado?
                  </p>
                </div>
              )}
            </div>
          ) : (
            <p className="mt-2 text-[10px] text-fg-muted/70 italic text-center">
              Escribí tu saldo arriba para auditar en tiempo real
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
