import { Link } from 'react-router-dom';

import { formatBs } from '../../dashboard/lib/dashboard-metrics';
import { EntityMetaRow } from '../../../shared/ui';
import type { CustomerListItem } from '../api/customers-api';
import {
  customerHandle,
  formatShortDate,
  purchasesLabel,
} from './customer-display';

function UsernameBadge({ username }: { username: string | null }) {
  return (
    <span
      className={[
        'shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold',
        username ? 'bg-brand/10 text-brand' : 'bg-surface-2 text-fg-muted',
      ].join(' ')}
    >
      {customerHandle(username)}
    </span>
  );
}

export function CustomerGridView({
  customers,
  returnTo,
}: {
  customers: CustomerListItem[];
  returnTo?: string;
}) {
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {customers.map((customer) => (
        <li key={customer.id} className="min-w-0">
          <Link
            to={`/app/clientes/${customer.id}`}
            state={returnTo ? { returnTo } : undefined}
            className="block h-full min-w-0 rounded-2xl border border-border/80 bg-surface p-4 shadow-[0_8px_24px_rgba(40,10,10,0.04)] transition hover:border-brand/40"
          >
            <div className="flex min-w-0 items-start justify-between gap-2">
              <p className="min-w-0 truncate font-medium text-fg">
                {customer.name}
              </p>
              <UsernameBadge username={customer.username} />
            </div>
            <dl className="mt-3 space-y-1.5">
              <EntityMetaRow label="WhatsApp">
                {customer.whatsapp ?? '—'}
              </EntityMetaRow>
              <EntityMetaRow label="Adelanto">
                {customer.advanceBalance > 0 ? (
                  <span className="font-semibold text-brand">
                    {formatBs(customer.advanceBalance)}
                  </span>
                ) : (
                  '—'
                )}
              </EntityMetaRow>
              <EntityMetaRow label="Compras">
                {purchasesLabel(customer.purchasesCount)}
              </EntityMetaRow>
              <EntityMetaRow label="Alta">
                {formatShortDate(customer.createdAt)}
              </EntityMetaRow>
            </dl>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function CustomerListView({
  customers,
  returnTo,
}: {
  customers: CustomerListItem[];
  returnTo?: string;
}) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
      {customers.map((customer) => (
        <li key={customer.id} className="min-w-0">
          <Link
            to={`/app/clientes/${customer.id}`}
            state={returnTo ? { returnTo } : undefined}
            className="flex min-w-0 flex-col gap-1 px-3 py-3 transition hover:bg-surface-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-fg">
                {customer.name}
              </p>
              <p className="truncate text-[12px] text-fg-muted">
                {customer.whatsapp ?? 'Sin WhatsApp'}
                {customer.advanceBalance > 0
                  ? ` · Adelanto ${formatBs(customer.advanceBalance)}`
                  : ''}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3 text-sm">
              <span className="tabular-nums text-fg-muted">
                {purchasesLabel(customer.purchasesCount)}
              </span>
              <UsernameBadge username={customer.username} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
