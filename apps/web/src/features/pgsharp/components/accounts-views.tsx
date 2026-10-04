import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import {
  accountHealth,
  formatBs,
  formatRenewalDate,
  type AccountHealth,
} from '../../dashboard/lib/dashboard-metrics';
import { EntityMetaRow } from '../../../shared/ui';
import type { GamingAccount } from '../api/pgsharp-api';
import { AccountStatusBadge } from './account-status-badge';
import { RenewalDate } from './renewal-date';

function IconEye({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <circle
        cx="12"
        cy="12"
        r="2.75"
        stroke="currentColor"
        strokeWidth="1.75"
      />
    </svg>
  );
}

function truncateKey(key: string): string {
  if (key.length <= 14) return key;
  return `${key.slice(0, 12)}…`;
}

function planLabel(cycle: GamingAccount['billingCycle']): string {
  return cycle === 'QUARTERLY' ? 'Trimestral' : 'Mensual';
}

function keyInitial(account: GamingAccount): string {
  const email = account.email.trim();
  if (email) return email.charAt(0).toUpperCase();
  return 'K';
}

type AccountsViewsProps = {
  accounts: GamingAccount[];
  showPlan?: boolean;
  returnTo?: string;
};

function AccountCard({
  account,
  showPlan,
  returnTo,
}: {
  account: GamingAccount;
  showPlan: boolean;
  returnTo?: string;
}) {
  const estado: AccountHealth = accountHealth(account);
  const occupiedDevices = account.devices.filter(
    (d) => d.status === 'OCCUPIED',
  );
  const occupied = occupiedDevices.length;
  const prepaidCount = occupiedDevices.filter(
    (d) => d.customerAdvanceBalance > 0,
  ).length;
  const initial = keyInitial(account);

  return (
    <article className="min-w-0 max-w-full rounded-xl border border-border/80 bg-surface p-3 shadow-[0_6px_16px_rgba(40,10,10,0.04)] transition hover:border-brand/25">
      <div className="flex min-w-0 items-start gap-2">
        <div className="relative shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand font-display text-sm font-bold text-white">
            {initial}
          </div>
          <span
            className={[
              'absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full ring-2 ring-surface',
              estado === 'activo'
                ? 'bg-emerald-500'
                : estado === 'pendiente'
                  ? 'bg-amber-400'
                  : 'bg-brand',
            ].join(' ')}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-start justify-between gap-2">
            <div className="min-w-0">
              <p
                className="truncate text-sm font-semibold text-fg"
                title={account.email}
              >
                {account.email}
              </p>
              <p
                className="truncate font-mono text-[11px] text-fg-muted"
                title={account.pgsharpKey}
              >
                {truncateKey(account.pgsharpKey)}
              </p>
            </div>
            <AccountStatusBadge estado={estado} />
          </div>
        </div>
      </div>

      <dl className="mt-2.5 min-w-0 space-y-2">
        {showPlan ? (
          <EntityMetaRow label="Plan">
            <span className="text-[#9a4a4a] dark:text-[#e0a8a8]">
              {planLabel(account.billingCycle)}
            </span>
          </EntityMetaRow>
        ) : null}
        {account.groupLabel ? (
          <EntityMetaRow label="Grupo">
            <span className="truncate" title={account.groupLabel}>
              Grupo {account.groupLabel}
            </span>
          </EntityMetaRow>
        ) : null}
        <EntityMetaRow label="Slots">
          <span className="tabular-nums">
            {occupied}/{account.maxDevices}
            {account.availableSlots > 0
              ? ` · ${account.availableSlots} libre${account.availableSlots === 1 ? '' : 's'}`
              : ''}
          </span>
        </EntityMetaRow>
        <EntityMetaRow label="Costo">
          <span className="tabular-nums">{formatBs(account.costPrice)}</span>
        </EntityMetaRow>
        <EntityMetaRow label="Vence">
          <RenewalDate iso={account.accountEndDate} stacked />
        </EntityMetaRow>
        {prepaidCount > 0 ? (
          <EntityMetaRow label="Adelantos">
            <span className="tabular-nums text-emerald-700 dark:text-emerald-300">
              {prepaidCount}/{occupied}
            </span>
          </EntityMetaRow>
        ) : null}
      </dl>

      <div className="mt-3 flex items-center justify-end border-t border-border/70 pt-3">
        <Link
          to={`/app/pgsharp/${account.id}`}
          state={returnTo ? { returnTo } : undefined}
          className="inline-flex items-center gap-1.5 rounded-lg border border-brand/20 bg-brand-soft px-2.5 py-1.5 text-[12px] font-semibold text-brand transition hover:bg-brand hover:text-white"
        >
          <IconEye className="h-3.5 w-3.5" />
          Ver detalle
        </Link>
      </div>
    </article>
  );
}

export function AccountsGridView({
  accounts,
  showPlan = false,
  returnTo,
}: AccountsViewsProps) {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
      {accounts.map((account) => (
        <AccountCard
          key={account.id}
          account={account}
          showPlan={showPlan}
          returnTo={returnTo}
        />
      ))}
    </div>
  );
}

export function AccountsListView({
  accounts,
  showPlan = false,
  returnTo,
}: AccountsViewsProps) {
  return (
    <ul className="w-full min-w-0 max-w-full divide-y divide-border/70 overflow-visible rounded-xl border border-border bg-surface">
      {accounts.map((account) => {
        const estado: AccountHealth = accountHealth(account);
        const occupiedDevices = account.devices.filter(
          (d) => d.status === 'OCCUPIED',
        );
        const occupied = occupiedDevices.length;
        const prepaidCount = occupiedDevices.filter(
          (d) => d.customerAdvanceBalance > 0,
        ).length;
        const initial = keyInitial(account);
        const renewal = formatRenewalDate(account.accountEndDate);

        return (
          <li
            key={account.id}
            className="min-w-0 px-3 py-2.5 transition hover:bg-brand-soft/20 sm:px-3.5"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="relative shrink-0">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand font-display text-xs font-bold text-white sm:h-9 sm:w-9 sm:text-sm">
                  {initial}
                </div>
                <span
                  className={[
                    'absolute right-0 bottom-0 h-2 w-2 rounded-full ring-2 ring-surface',
                    estado === 'activo'
                      ? 'bg-emerald-500'
                      : estado === 'pendiente'
                        ? 'bg-amber-400'
                        : 'bg-brand',
                  ].join(' ')}
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="truncate text-sm font-semibold text-fg">
                    {account.email}
                  </p>
                  <AccountStatusBadge estado={estado} />
                  {showPlan ? (
                    <span className="text-[11px] font-medium text-[#9a4a4a] dark:text-[#e0a8a8]">
                      {planLabel(account.billingCycle)}
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 truncate font-mono text-[11px] text-fg-muted">
                  {truncateKey(account.pgsharpKey)} · {occupied}/
                  {account.maxDevices}
                  {account.groupLabel
                    ? ` · Grupo ${account.groupLabel}`
                    : ''} · {formatBs(account.costPrice)} · vence{' '}
                  {renewal.label} ({renewal.relative})
                  {prepaidCount > 0
                    ? ` · adelantos ${prepaidCount}/${occupied}`
                    : ''}
                </p>
              </div>

              <Link
                to={`/app/pgsharp/${account.id}`}
                state={returnTo ? { returnTo } : undefined}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border text-fg-muted transition hover:border-brand/30 hover:bg-brand-soft hover:text-brand"
                aria-label={`Ver KEY ${account.pgsharpKey}`}
                title="Ver detalle"
              >
                <IconEye className="h-4 w-4" />
              </Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function AccountsEmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-surface px-5 py-8 text-center text-sm text-fg-muted">
      {children}
    </div>
  );
}
