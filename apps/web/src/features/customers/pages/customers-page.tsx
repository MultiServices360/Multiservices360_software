import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { CustomerUsernameFilter } from '@ms360/shared';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { usePersistedViewMode } from '../../../shared/hooks/use-persisted-view-mode';
import {
  Button,
  PageToolbar,
  Pagination,
  SegmentedControl,
} from '../../../shared/ui';
import {
  CustomerGridView,
  CustomerListView,
} from '../components/customer-views';
import { useCustomers } from '../hooks/use-customers-queries';

const VIEW_KEY = 'ms360-customers-view';
const PAGE_SIZE = 12;

const USERNAME_OPTIONS: { value: CustomerUsernameFilter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'with', label: 'Con usuario' },
  { value: 'without', label: 'Sin usuario' },
];

export function CustomersPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [usernameFilter, setUsernameFilter] =
    useState<CustomerUsernameFilter>('all');
  const [viewMode, setViewMode] = usePersistedViewMode(VIEW_KEY);

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => window.clearTimeout(id);
  }, [query]);

  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, usernameFilter]);

  const { data, isLoading, error: queryError } = useCustomers({
    page,
    pageSize: PAGE_SIZE,
    usernameFilter,
    ...(debouncedQuery ? { q: debouncedQuery } : {}),
  });
  const customers = data?.items ?? [];
  const total = data?.total ?? 0;
  const error = queryError
    ? getErrorMessage(queryError, 'No se pudieron cargar los clientes')
    : null;

  return (
    <div className="w-full min-w-0 max-w-full space-y-5">
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-[24px] leading-none font-semibold tracking-tight text-fg sm:text-[28px]">
            Clientes
          </h1>
          <p className="mt-1.5 text-sm text-fg-muted">
            Guardá el WhatsApp una vez y buscalo por usuario en la próxima
            compra.
          </p>
        </div>
        <Button onClick={() => navigate('/app/clientes/nuevo')}>
          Nuevo cliente
        </Button>
      </div>

      {error ? <p className="text-sm text-brand">{error}</p> : null}

      <PageToolbar
        searchValue={query}
        onSearchChange={setQuery}
        searchPlaceholder="Usuario, nombre o WhatsApp…"
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        filters={
          <SegmentedControl
            ariaLabel="Filtrar por usuario"
            value={usernameFilter}
            onChange={setUsernameFilter}
            options={USERNAME_OPTIONS}
          />
        }
      />

      {isLoading ? (
        <p className="text-sm text-fg-muted">Cargando clientes…</p>
      ) : customers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface px-4 py-10 text-center">
          <p className="text-sm font-medium text-fg">No hay clientes</p>
          <p className="mt-1 text-sm text-fg-muted">
            {debouncedQuery || usernameFilter !== 'all'
              ? 'Probá con otra búsqueda o filtro.'
              : 'Creá el primer cliente o asigná una KEY para registrarlo.'}
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <CustomerGridView customers={customers} />
      ) : (
        <CustomerListView customers={customers} />
      )}

      <Pagination
        page={page}
        pageSize={PAGE_SIZE}
        total={total}
        onPageChange={setPage}
      />
    </div>
  );
}
