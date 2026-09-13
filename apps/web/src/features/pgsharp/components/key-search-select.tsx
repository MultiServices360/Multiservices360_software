import { useMemo, useState } from 'react';
import type { GamingBillingCycle } from '@ms360/shared';

import type { GamingAccount } from '../api/pgsharp-api';
import { useGamingAccounts } from '../hooks/use-pgsharp-queries';

type KeySearchSelectProps = {
  billingCycle?: GamingBillingCycle;
  excludeAccountId?: string;
  minAvailableSlots?: number;
  selectedAccountId: string;
  onSelect: (account: GamingAccount | null) => void;
};

export function KeySearchSelect({
  billingCycle,
  excludeAccountId,
  minAvailableSlots = 1,
  selectedAccountId,
  onSelect,
}: KeySearchSelectProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const { data, isLoading } = useGamingAccounts({
    billingCycle,
    pageSize: 50,
  });
  const accounts = data?.items ?? [];

  const eligibleAccounts = useMemo(() => {
    return accounts.filter((acc) => {
      if (!acc.isActive) return false;
      if (excludeAccountId && acc.id === excludeAccountId) return false;
      if (acc.availableSlots < minAvailableSlots) return false;
      return true;
    });
  }, [accounts, excludeAccountId, minAvailableSlots]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return eligibleAccounts;
    return eligibleAccounts.filter(
      (acc) =>
        acc.pgsharpKey.toLowerCase().includes(q) ||
        acc.email.toLowerCase().includes(q) ||
        (acc.groupLabel ?? '').toLowerCase().includes(q) ||
        acc.accountId.toLowerCase().includes(q),
    );
  }, [eligibleAccounts, searchTerm]);

  const selectedAccount = useMemo(() => {
    return accounts.find((a) => a.id === selectedAccountId) ?? null;
  }, [accounts, selectedAccountId]);

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-surface p-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-fg">
          Seleccionar KEY Destino Activa
        </label>
        <span className="text-xs text-fg-muted">
          {eligibleAccounts.length} KEYs con slots disponibles
        </span>
      </div>

      <div className="relative">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar por KEY, correo, grupo o ID…"
          className="w-full rounded-xl border border-border bg-surface-muted/30 px-3.5 py-2 text-sm text-fg placeholder:text-fg-muted/60 focus:border-brand focus:outline-hidden focus:ring-1 focus:ring-brand"
        />
        {searchTerm ? (
          <button
            type="button"
            onClick={() => setSearchTerm('')}
            className="absolute right-3 top-2.5 text-xs text-fg-muted hover:text-fg"
          >
            Limpiar
          </button>
        ) : null}
      </div>

      {isLoading ? (
        <p className="py-2 text-xs text-fg-muted">Buscando KEYs activas…</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-4 text-center">
          <p className="text-xs text-fg-muted">
            {searchTerm
              ? 'Ninguna KEY coincide con tu búsqueda.'
              : `No hay KEYs con al menos ${minAvailableSlots} slot(s) disponible(s).`}
          </p>
        </div>
      ) : (
        <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
          {filtered.map((acc) => {
            const isSelected = acc.id === selectedAccountId;
            return (
              <div
                key={acc.id}
                onClick={() => onSelect(isSelected ? null : acc)}
                className={[
                  'flex cursor-pointer items-center justify-between rounded-xl border p-3 transition-all',
                  isSelected
                    ? 'border-brand bg-brand-soft shadow-xs'
                    : 'border-border bg-surface hover:border-brand/40 hover:bg-surface-muted/40',
                ].join(' ')}
              >
                <div className="min-w-0 flex-1 pr-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-fg break-all">
                      {acc.pgsharpKey}
                    </span>
                    {acc.groupLabel ? (
                      <span className="rounded-md bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium text-fg-muted">
                        {acc.groupLabel}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] text-fg-muted">
                    <span>{acc.email}</span>
                    <span>·</span>
                    <span>
                      Vence:{' '}
                      {new Date(acc.accountEndDate).toLocaleDateString('es-BO')}
                    </span>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                    {acc.availableSlots} slot(s) libre(s)
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedAccount ? (
        <div className="mt-2 rounded-xl border border-brand/30 bg-brand-soft/50 p-3 text-xs">
          <p className="font-semibold text-brand">KEY Destino Seleccionada:</p>
          <p className="mt-0.5 font-mono text-fg break-all">
            {selectedAccount.pgsharpKey}
          </p>
          <p className="mt-1 text-fg-muted">
            Los clientes migrados ocuparán los slots libres de esta licencia y mantendrán la fecha de vencimiento{' '}
            <strong>
              {new Date(selectedAccount.accountEndDate).toLocaleDateString('es-BO')}
            </strong>
            .
          </p>
        </div>
      ) : null}
    </div>
  );
}
