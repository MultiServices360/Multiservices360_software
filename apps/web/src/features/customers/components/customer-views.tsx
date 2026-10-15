import { Link } from 'react-router-dom';

import { formatBs } from '../../dashboard/lib/dashboard-metrics';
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
        'shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold',
        username ? 'bg-brand-soft text-brand' : 'bg-surface-2 text-fg-muted',
      ].join(' ')}
    >
      {customerHandle(username)}
    </span>
  );
}

function strongFact(customer: CustomerListItem): {
  value: string;
  caption: string;
} {
  if (customer.advanceBalance > 0) {
    return {
      value: formatBs(customer.advanceBalance),
      caption: 'Adelanto',
    };
  }
  return {
    value: purchasesLabel(customer.purchasesCount),
    caption: 'Compras',
  };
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
      {customers.map((customer) => {
        const fact = strongFact(customer);
        return (
          <li key={customer.id} className="min-w-0">
            <Link
              to={`/app/clientes/${customer.id}`}
              state={returnTo ? { returnTo } : undefined}
              className="block h-full min-w-0 rounded-2xl border border-border/80 bg-surface p-4 shadow-[0_8px_24px_rgba(40,10,10,0.04)] transition hover:border-brand/40"
            >
              <div className="flex min-w-0 items-start justify-between gap-3">
                <p className="min-w-0 truncate font-medium text-fg">
                  {customer.name}
                </p>
                <UsernameBadge username={customer.username} />
              </div>
              <p className="mt-3 font-display text-xl font-semibold tabular-nums tracking-tight text-fg">
                {fact.value}
              </p>
              <p className="text-[12px] text-fg-muted">{fact.caption}</p>
              <p className="mt-3 truncate text-sm text-fg-muted">
                {customer.whatsapp ?? 'Sin WhatsApp'}
              </p>
              <p className="mt-1 text-[12px] text-fg-muted">
                Alta {formatShortDate(customer.createdAt)}
                {customer.advanceBalance > 0
                  ? ` · ${purchasesLabel(customer.purchasesCount)}`
                  : ''}
              </p>
            </Link>
          </li>
        );
      })}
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
      {customers.map((customer) => {
        const fact = strongFact(customer);
        return (
          <li key={customer.id} className="min-w-0">
            <Link
              to={`/app/clientes/${customer.id}`}
              state={returnTo ? { returnTo } : undefined}
              className="flex min-w-0 items-start justify-between gap-3 px-3 py-3 transition hover:bg-surface-2 sm:px-4"
            >
              <div className="min-w-0">
                <div className="flex min-w-0 items-center gap-2">
                  <p className="truncate text-sm font-medium text-fg">
                    {customer.name}
                  </p>
                  <UsernameBadge username={customer.username} />
                </div>
                <p className="mt-1 truncate text-[12px] text-fg-muted">
                  {customer.whatsapp ?? 'Sin WhatsApp'}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-display text-lg font-semibold tabular-nums text-fg">
                  {fact.value}
                </p>
                <p className="text-[11px] text-fg-muted">{fact.caption}</p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
