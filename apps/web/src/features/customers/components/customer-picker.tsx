import { useEffect, useId, useState } from 'react';

import { Button, SearchField } from '../../../shared/ui';
import type { CustomerListItem } from '../api/customers-api';
import { useCustomers } from '../hooks/use-customers-queries';
import { customerHandle, purchasesLabel } from './customer-display';

const MIN_QUERY_LENGTH = 2;
const RESULT_LIMIT = 6;

type CustomerPickerProps = {
  selected: CustomerListItem | null;
  onSelect: (customer: CustomerListItem) => void;
  onClear: () => void;
  disabled?: boolean;
};

export function CustomerPicker({
  selected,
  onSelect,
  onClear,
  disabled = false,
}: CustomerPickerProps) {
  const listId = useId();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedQuery(query.trim()), 250);
    return () => window.clearTimeout(id);
  }, [query]);

  const searching = debouncedQuery.length >= MIN_QUERY_LENGTH && !selected;
  const { data, isFetching } = useCustomers(
    { page: 1, pageSize: RESULT_LIMIT, q: debouncedQuery },
    searching,
  );
  const results = searching ? (data?.items ?? []) : [];

  if (selected) {
    return (
      <div className="flex min-w-0 items-start justify-between gap-3 rounded-xl border border-brand/30 bg-brand-soft/40 px-3 py-2.5">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-fg">
            {selected.name}
            <span className="ml-2 text-brand">
              {customerHandle(selected.username)}
            </span>
          </p>
          <p className="truncate text-[12px] text-fg-muted">
            {selected.whatsapp ?? 'Sin WhatsApp'} ·{' '}
            {purchasesLabel(selected.purchasesCount)}
          </p>
        </div>
        <Button
          variant="secondary"
          className="shrink-0 px-2.5 py-1 text-xs"
          disabled={disabled}
          onClick={() => {
            setQuery('');
            setDebouncedQuery('');
            onClear();
          }}
        >
          Cambiar
        </Button>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-1.5">
      <SearchField
        label="Buscar cliente"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="@usuario, nombre o WhatsApp"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        disabled={disabled}
        aria-controls={listId}
      />
      {searching ? (
        results.length > 0 ? (
          <ul
            id={listId}
            className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
          >
            {results.map((customer) => (
              <li key={customer.id} className="min-w-0">
                <button
                  type="button"
                  onClick={() => onSelect(customer)}
                  className="flex w-full min-w-0 cursor-pointer items-center justify-between gap-3 px-3 py-2 text-left transition hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:outline-none"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-fg">
                      {customer.name}
                    </span>
                    <span className="block truncate text-[12px] text-fg-muted">
                      {customer.whatsapp ?? 'Sin WhatsApp'}
                    </span>
                  </span>
                  <span
                    className={[
                      'shrink-0 text-[12px] font-semibold',
                      customer.username ? 'text-brand' : 'text-fg-muted',
                    ].join(' ')}
                  >
                    {customerHandle(customer.username)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p id={listId} className="text-[12px] text-fg-muted">
            {isFetching
              ? 'Buscando…'
              : 'Sin coincidencias. Completá los datos abajo para registrarlo.'}
          </p>
        )
      ) : (
        <p className="text-[12px] text-fg-muted">
          Si ya compró antes, buscalo por su usuario y se completan nombre y
          WhatsApp.
        </p>
      )}
    </div>
  );
}
