import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import {
  useListingQueryParam,
  useListingSearchParams,
} from '../../../shared/hooks/use-listing-search-params';
import { Button } from '../../../shared/ui/button';
import { PageToolbar } from '../../../shared/ui';
import type { GamingMailbox } from '../api/pgsharp-api';
import { CreateMailboxDialog } from '../components/create-mailbox-dialog';
import { DeleteMailboxDialog } from '../components/delete-mailbox-dialog';
import { EditMailboxDialog } from '../components/edit-mailbox-dialog';
import { useGamingMailboxes } from '../hooks/use-pgsharp-queries';

const LISTING_DEFAULTS = { q: '' } as const;

function StatCard({
  label,
  value,
  tone = 'default',
}: {
  label: string;
  value: string | number;
  tone?: 'default' | 'success' | 'warning' | 'danger';
}) {
  const valueClass =
    tone === 'success'
      ? 'text-emerald-600 dark:text-emerald-400'
      : tone === 'warning'
        ? 'text-amber-600 dark:text-amber-400'
        : tone === 'danger'
          ? 'text-brand'
          : 'text-fg';

  return (
    <div className="min-w-0 rounded-2xl border border-border/80 bg-surface px-3 py-3 shadow-[0_8px_24px_rgba(40,10,10,0.04)] sm:px-4 sm:py-3.5">
      <p className="text-[10px] font-medium tracking-wider text-fg-muted uppercase sm:text-[11px]">
        {label}
      </p>
      <p
        className={[
          'mt-1.5 font-display text-[24px] leading-none font-semibold tabular-nums sm:text-[28px]',
          valueClass,
        ].join(' ')}
      >
        {value}
      </p>
    </div>
  );
}

export function MailboxesPage() {
  const { getParam, setParams } = useListingSearchParams({
    ...LISTING_DEFAULTS,
  });
  const listingQ = getParam('q');
  const setDebouncedQuery = useCallback(
    (q: string) => setParams({ q }),
    [setParams],
  );
  const { query, setQuery } = useListingQueryParam(listingQ, setDebouncedQuery);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingMailbox, setEditingMailbox] = useState<GamingMailbox | null>(null);
  const [deletingMailbox, setDeletingMailbox] = useState<GamingMailbox | null>(null);

  const {
    data: mailboxes = [],
    isLoading,
    error: queryError,
  } = useGamingMailboxes();

  const error = queryError
    ? getErrorMessage(queryError, 'No se pudieron cargar los correos')
    : null;

  const stats = useMemo(() => {
    const total = mailboxes.length;
    const active = mailboxes.filter((m) => m.isActive).length;
    const totalKeysLinked = mailboxes.reduce(
      (acc, m) => acc + (m.accountsCount ?? 0),
      0,
    );
    return { total, active, totalKeysLinked };
  }, [mailboxes]);

  const filtered = useMemo(() => {
    const q = listingQ.trim().toLowerCase();
    if (!q) return mailboxes;
    return mailboxes.filter(
      (m) =>
        m.email.toLowerCase().includes(q) ||
        (m.label ?? '').toLowerCase().includes(q),
    );
  }, [mailboxes, listingQ]);

  return (
    <div className="w-full min-w-0 max-w-full space-y-5">
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div className="min-w-0">
          <Link
            to="/app/pgsharp"
            className="text-sm font-medium text-brand hover:opacity-80"
          >
            ← PGSharp
          </Link>
          <h1 className="mt-2 font-display text-[24px] leading-none font-semibold tracking-tight text-fg sm:text-[28px]">
            Catálogo de Correos Gmail
          </h1>
          <p className="mt-1.5 text-sm text-fg-muted">
            Gestiona las cuentas Gmail centralizadas para asignación y creación de KEYs.
          </p>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center justify-center gap-1.5"
          >
            <span>+ Nuevo correo</span>
          </Button>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-3">
        <StatCard label="Total Correos" value={isLoading ? '…' : stats.total} />
        <StatCard
          label="Correos Activos"
          value={isLoading ? '…' : stats.active}
          tone="success"
        />
        <StatCard
          label="KEYs Vinculadas"
          value={isLoading ? '…' : stats.totalKeysLinked}
          tone="warning"
        />
      </div>

      <PageToolbar
        searchValue={query}
        onSearchChange={setQuery}
        searchPlaceholder="Buscar por correo o etiqueta…"
      />

      {error ? <p className="text-sm text-brand">{error}</p> : null}

      {isLoading ? (
        <p className="text-sm text-fg-muted">Cargando correos…</p>
      ) : mailboxes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center">
          <p className="text-sm text-fg-muted">
            No hay correos registrados en el catálogo.{' '}
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="font-medium text-brand underline"
            >
              Agregar el primer correo
            </button>
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center">
          <p className="text-sm text-fg-muted">
            Ningún correo coincide con la búsqueda.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/50 text-xs font-semibold text-fg-muted uppercase">
                <tr>
                  <th className="px-4 py-3">Correo Gmail</th>
                  <th className="px-4 py-3">Etiqueta</th>
                  <th className="px-4 py-3">KEYs Asignadas</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((mailbox) => (
                  <tr
                    key={mailbox.id}
                    className="transition-colors hover:bg-surface-muted/30"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-medium text-fg">
                          {mailbox.email}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-fg-muted">
                      {mailbox.label || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand">
                        {mailbox.accountsCount ?? 0} KEYs
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {mailbox.isActive ? (
                        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                          Activo
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                          Inactivo
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          className="px-2.5 py-1 text-xs"
                          onClick={() => setEditingMailbox(mailbox)}
                        >
                          Editar
                        </Button>
                        <Button
                          type="button"
                          className="bg-red-600 px-2.5 py-1 text-xs text-white hover:bg-red-700"
                          onClick={() => setDeletingMailbox(mailbox)}
                        >
                          Eliminar
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <CreateMailboxDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />

      <EditMailboxDialog
        mailbox={editingMailbox}
        open={Boolean(editingMailbox)}
        onClose={() => setEditingMailbox(null)}
      />

      <DeleteMailboxDialog
        mailbox={deletingMailbox}
        open={Boolean(deletingMailbox)}
        onClose={() => setDeletingMailbox(null)}
      />
    </div>
  );
}
