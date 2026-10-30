import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  accountHealth,
  accountRevenue,
  formatBs,
  formatRenewalDate,
  type AccountHealth,
} from '../../dashboard/lib/dashboard-metrics';
import {
  ActionMenu,
  Button,
  EntityMetaRow,
  type ActionMenuItem,
} from '../../../shared/ui';
import type { GamingAccount, GamingDevice } from '../api/pgsharp-api';
import { AccountStatusBadge } from './account-status-badge';

function CopyButton({ value, label }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      className="shrink-0 rounded px-1.5 py-0.5 text-[11px] font-medium text-brand hover:bg-brand-soft transition cursor-pointer"
      title={label ?? 'Copiar al portapapeles'}
      onClick={() => {
        void navigator.clipboard.writeText(value).then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1200);
        });
      }}
    >
      {copied ? 'Copiado' : 'Copiar'}
    </button>
  );
}

function truncateKey(key: string): string {
  if (key.length <= 16) return key;
  return `${key.slice(0, 8)}…${key.slice(-6)}`;
}

function planLabel(cycle: GamingAccount['billingCycle']): string {
  return cycle === 'QUARTERLY' ? 'Trimestral' : 'Mensual';
}

function keyInitial(account: GamingAccount): string {
  const email = account.email.trim();
  if (email) return email.charAt(0).toUpperCase();
  return 'K';
}

function SlotMiniPill({
  device,
  accountId,
  index,
}: {
  device?: GamingDevice;
  accountId: string;
  index: number;
}) {
  const navigate = useNavigate();
  const isOccupied = device?.status === 'OCCUPIED';

  if (!isOccupied) {
    return (
      <button
        type="button"
        onClick={() => navigate(`/app/pgsharp/${accountId}/asignar`)}
        className="flex items-center justify-between rounded-lg border border-dashed border-border/80 bg-surface px-2.5 py-1 text-[11px] text-fg-muted hover:border-brand/50 hover:bg-brand-soft/30 hover:text-brand transition cursor-pointer"
      >
        <span className="font-medium">Slot {index + 1}</span>
        <span className="font-semibold text-brand">+ Asignar</span>
      </button>
    );
  }

  const clientText =
    device.customerWhatsapp ??
    device.customerName ??
    device.deviceLabel ??
    `Ocupado`;

  return (
    <div className="flex items-center justify-between rounded-lg border border-border/60 bg-surface-2/40 px-2.5 py-1 text-[11px]">
      <div className="flex items-center gap-1.5 min-w-0">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
        <span className="font-medium text-fg truncate" title={clientText}>
          {clientText}
        </span>
      </div>
      <div className="flex items-center gap-1.5 shrink-0 ml-1">
        {device.customerWhatsapp ? (
          <a
            href={`https://wa.me/${device.customerWhatsapp.replace(/\D/g, '')}`}
            target="_blank"
            rel="noreferrer"
            className="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 p-0.5 rounded transition"
            title={`WhatsApp: ${device.customerWhatsapp}`}
            onClick={(e) => e.stopPropagation()}
          >
            <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M9.2 9.3c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .5.4l.7 1.7c.1.2 0 .4-.1.6l-.4.5c-.1.1-.1.3 0 .4.4.7 1.1 1.4 1.9 1.9.1.1.3.1.4 0l.5-.4c.2-.1.4-.2.6-.1l1.7.7c.3.1.4.3.4.5v.5c0 .3 0 .5-.4.7A3.6 3.6 0 0 1 14 16a6.2 6.2 0 0 1-4.8-4.8 3.6 3.6 0 0 1 .1-1.9Z"
                fill="currentColor"
              />
            </svg>
          </a>
        ) : null}
        {device.pricePaid != null ? (
          <span className="font-mono tabular-nums text-fg-muted font-medium">
            {formatBs(device.pricePaid)}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function buildAccountMenuItems({
  account,
  onNavigateDetail,
  onNavigateAssign,
  onNavigateMigrate,
}: {
  account: GamingAccount;
  onNavigateDetail: () => void;
  onNavigateAssign: () => void;
  onNavigateMigrate: () => void;
}): ActionMenuItem[] {
  const occupied = account.devices.filter((d) => d.status === 'OCCUPIED').length;
  const hasFreeSlots = occupied < account.maxDevices;

  const items: ActionMenuItem[] = [
    {
      id: 'view',
      label: 'Ver detalle de cuenta',
      onSelect: onNavigateDetail,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
      ),
    },
  ];

  if (hasFreeSlots) {
    items.push({
      id: 'assign',
      label: 'Asignar slot libre',
      onSelect: onNavigateAssign,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
        </svg>
      ),
    });
  }

  items.push({
    id: 'migrate',
    label: 'Migrar clave a otra cuenta',
    onSelect: onNavigateMigrate,
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
      </svg>
    ),
  });

  return items;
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
  const navigate = useNavigate();
  const estado: AccountHealth = accountHealth(account);
  const occupiedDevices = account.devices.filter(
    (d) => d.status === 'OCCUPIED',
  );
  const occupied = occupiedDevices.length;
  const initial = keyInitial(account);
  const renewal = formatRenewalDate(account.accountEndDate);

  const revenue = accountRevenue(account);
  const profit = revenue - account.costPrice;
  const isProfitPositive = profit >= 0;

  const menuItems = buildAccountMenuItems({
    account,
    onNavigateDetail: () =>
      navigate(`/app/pgsharp/${account.id}`, {
        state: returnTo ? { returnTo } : undefined,
      }),
    onNavigateAssign: () => navigate(`/app/pgsharp/${account.id}/asignar`),
    onNavigateMigrate: () => navigate('/app/pgsharp/migrar'),
  });

  return (
    <article className="group flex min-w-0 flex-col rounded-2xl border border-border/80 bg-surface p-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:border-brand/40 hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition-all duration-200">
      {/* Header: Avatar, Email, Status & Menu */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2.5">
          <div className="relative shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand font-display text-sm font-bold text-white shadow-xs">
              {initial}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3 items-center justify-center rounded-full bg-surface">
              <span
                className={`h-2 w-2 rounded-full ${
                  estado === 'activo'
                    ? 'bg-emerald-500'
                    : estado === 'pendiente'
                      ? 'bg-amber-500'
                      : 'bg-red-500'
                }`}
              />
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="rounded-md bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
                {planLabel(account.billingCycle)}
              </span>
              {account.groupLabel ? (
                <span className="rounded-md bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-fg-muted">
                  G-{account.groupLabel}
                </span>
              ) : null}
              <AccountStatusBadge estado={estado} />
            </div>
            <h3
              className="mt-1 font-display font-semibold text-fg tracking-tight text-sm truncate"
              title={account.email}
            >
              {account.email}
            </h3>
          </div>
        </div>

        <ActionMenu items={menuItems} label={`Acciones para ${account.email}`} />
      </div>

      {/* Financial Banner: Cost vs Revenue & Net Margin */}
      <div className="mt-3.5 flex items-baseline justify-between border-y border-border/60 py-2.5">
        <div>
          <span className="text-[10px] font-semibold text-fg-muted uppercase tracking-wider block">
            Costo clave
          </span>
          <span className="font-display text-xl font-bold tabular-nums tracking-tight text-fg">
            {formatBs(account.costPrice)}
          </span>
        </div>
        <div className="text-right">
          <span className="text-[10px] font-semibold text-fg-muted uppercase tracking-wider block">
            Recaudación / Margen
          </span>
          <div className="flex items-center gap-1.5 justify-end">
            <span className="font-mono text-xs text-fg-muted tabular-nums">
              {formatBs(revenue)}
            </span>
            <span
              className={`font-mono text-sm font-semibold tabular-nums ${
                isProfitPositive
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-red-600 dark:text-red-400'
              }`}
            >
              {isProfitPositive ? `+${formatBs(profit)}` : formatBs(profit)}
            </span>
          </div>
        </div>
      </div>

      {/* Expiration & Renewal Row */}
      <div className="mt-2.5 rounded-xl bg-surface-2/40 p-2.5 border border-border/50 space-y-1">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-fg-muted font-medium">Vencimiento clave:</span>
          <span className="font-mono tabular-nums text-fg font-semibold">
            {renewal.label} <span className="text-fg-muted font-normal">({renewal.relative})</span>
          </span>
        </div>
      </div>

      {/* Structured Details: Key & Slots */}
      <dl className="mt-3 space-y-2 flex-1 text-xs">
        <EntityMetaRow label="Clave PGSharp">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="font-mono text-xs text-fg select-all truncate" title={account.pgsharpKey}>
              {truncateKey(account.pgsharpKey)}
            </span>
            <CopyButton value={account.pgsharpKey} label="Copiar clave PGSharp" />
          </div>
        </EntityMetaRow>

        <EntityMetaRow label={`Slots (${occupied}/${account.maxDevices})`}>
          <div className="w-full space-y-1 pt-1">
            {Array.from({ length: account.maxDevices }).map((_, idx) => (
              <SlotMiniPill
                key={idx}
                index={idx}
                device={account.devices[idx]}
                accountId={account.id}
              />
            ))}
          </div>
        </EntityMetaRow>
      </dl>

      {/* Footer Actions */}
      <div className="mt-4 pt-3 border-t border-border/60 flex items-center gap-2">
        <Button
          variant="secondary"
          className="text-xs flex-1"
          onClick={() =>
            navigate(`/app/pgsharp/${account.id}`, {
              state: returnTo ? { returnTo } : undefined,
            })
          }
        >
          Ver detalle
        </Button>

        {occupied < account.maxDevices ? (
          <Button
            variant="outlineBrand"
            className="text-xs flex-1"
            onClick={() => navigate(`/app/pgsharp/${account.id}/asignar`)}
          >
            Asignar slot
          </Button>
        ) : null}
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
    <div className="grid w-full min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
  const navigate = useNavigate();

  return (
    <ul className="w-full min-w-0 max-w-full divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
      {accounts.map((account) => {
        const estado: AccountHealth = accountHealth(account);
        const occupiedDevices = account.devices.filter(
          (d) => d.status === 'OCCUPIED',
        );
        const occupied = occupiedDevices.length;
        const initial = keyInitial(account);
        const renewal = formatRenewalDate(account.accountEndDate);
        const revenue = accountRevenue(account);
        const profit = revenue - account.costPrice;
        const isProfitPositive = profit >= 0;

        const menuItems = buildAccountMenuItems({
          account,
          onNavigateDetail: () =>
            navigate(`/app/pgsharp/${account.id}`, {
              state: returnTo ? { returnTo } : undefined,
            }),
          onNavigateAssign: () => navigate(`/app/pgsharp/${account.id}/asignar`),
          onNavigateMigrate: () => navigate('/app/pgsharp/migrar'),
        });

        return (
          <li
            key={account.id}
            className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between hover:bg-surface-2/40 transition-colors"
          >
            <div className="flex min-w-0 items-start sm:items-center gap-3 flex-1">
              <div className="relative shrink-0">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand font-display text-xs font-bold text-white">
                  {initial}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-surface">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      estado === 'activo'
                        ? 'bg-emerald-500'
                        : estado === 'pendiente'
                          ? 'bg-amber-500'
                          : 'bg-red-500'
                    }`}
                  />
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="truncate text-sm font-semibold text-fg">
                    {account.email}
                  </p>
                  <AccountStatusBadge estado={estado} />
                  {showPlan ? (
                    <span className="rounded-md bg-brand-soft px-1.5 py-0.5 text-[10px] font-semibold text-brand">
                      {planLabel(account.billingCycle)}
                    </span>
                  ) : null}
                  {account.groupLabel ? (
                    <span className="rounded-md bg-surface-2 px-1.5 py-0.5 text-[10px] font-medium text-fg-muted">
                      G-{account.groupLabel}
                    </span>
                  ) : null}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-fg-muted">
                  <span className="text-fg font-medium">{truncateKey(account.pgsharpKey)}</span>
                  <CopyButton value={account.pgsharpKey} label="Copiar clave" />
                  <span>·</span>
                  <span>{occupied}/{account.maxDevices} slots</span>
                  <span>·</span>
                  <span>Vence {renewal.label} ({renewal.relative})</span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
              <div className="text-right">
                <p className="font-display text-base font-bold tabular-nums text-fg">
                  {formatBs(revenue)}
                </p>
                <p
                  className={`font-mono text-[11px] font-semibold tabular-nums ${
                    isProfitPositive
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {isProfitPositive ? `+${formatBs(profit)}` : formatBs(profit)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  className="text-xs"
                  onClick={() =>
                    navigate(`/app/pgsharp/${account.id}`, {
                      state: returnTo ? { returnTo } : undefined,
                    })
                  }
                >
                  Detalle
                </Button>

                {occupied < account.maxDevices ? (
                  <Button
                    variant="outlineBrand"
                    className="text-xs"
                    onClick={() => navigate(`/app/pgsharp/${account.id}/asignar`)}
                  >
                    Asignar
                  </Button>
                ) : null}

                <ActionMenu items={menuItems} label={`Acciones para ${account.email}`} />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function AccountsEmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-surface px-5 py-10 text-center text-sm text-fg-muted">
      {children}
    </div>
  );
}
