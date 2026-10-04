import { useCallback, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { resendVerification } from '../../auth/api/auth-api';
import { useAuthStore } from '../../auth/store/auth-store';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import {
  useListingQueryParam,
  useListingReturnPath,
  useListingSearchParams,
} from '../../../shared/hooks/use-listing-search-params';
import { usePersistedViewMode } from '../../../shared/hooks/use-persisted-view-mode';
import {
  PageToolbar,
  Pagination,
  SegmentedControl,
} from '../../../shared/ui';
import type { StaffMember } from '../api/staff-api';
import {
  StaffMemberGridView,
  StaffMemberListView,
  type StaffMemberActions,
} from '../components/staff-member-views';
import {
  useDeactivateStaff,
  useRequestStaffPasswordReset,
  useStaffList,
} from '../hooks/use-staff-queries';
import { useStaffRealtime } from '../hooks/use-staff-realtime';

type StaffFilter = 'all' | 'active' | 'inactive' | 'mail_pending';

const STAFF_VIEW_KEY = 'ms360-staff-view';
const PAGE_SIZE = 12;

const LISTING_DEFAULTS = {
  page: '1',
  q: '',
  filter: 'all',
} as const;

const STAFF_FILTER_OPTIONS = [
  { value: 'all' as const, label: 'Todos' },
  { value: 'active' as const, label: 'Activos' },
  { value: 'inactive' as const, label: 'Inactivos' },
  { value: 'mail_pending' as const, label: 'Pendiente' },
] as const;

function isStaffFilter(value: string): value is StaffFilter {
  return (
    value === 'all' ||
    value === 'active' ||
    value === 'inactive' ||
    value === 'mail_pending'
  );
}

export function StaffPage() {
  const navigate = useNavigate();
  const returnTo = useListingReturnPath();
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'ADMIN';
  const { getParam, setParams } = useListingSearchParams({
    ...LISTING_DEFAULTS,
  });
  const page = Math.max(1, Number(getParam('page')) || 1);
  const filterRaw = getParam('filter');
  const staffFilter: StaffFilter = isStaffFilter(filterRaw)
    ? filterRaw
    : 'all';
  const listingQ = getParam('q');
  const setDebouncedQuery = useCallback(
    (q: string) => setParams({ q, page: '1' }),
    [setParams],
  );
  const { query, setQuery } = useListingQueryParam(listingQ, setDebouncedQuery);
  const [message, setMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [viewMode, setViewMode] = usePersistedViewMode(STAFF_VIEW_KEY);

  const {
    data,
    isLoading,
    error: listError,
  } = useStaffList(
    { page, pageSize: PAGE_SIZE, q: listingQ, status: staffFilter },
    isAdmin,
  );
  const deactivateMutation = useDeactivateStaff();
  const resetMutation = useRequestStaffPasswordReset();

  useStaffRealtime();

  const staff = data?.items ?? [];
  const total = data?.total ?? 0;
  const loading = isLoading;
  const error =
    actionError ??
    (listError
      ? getErrorMessage(listError, 'No se pudo cargar el listado de staff')
      : null);

  const activeCount = staff.filter((m) => m.isActive).length;
  const onlineCount = staff.filter((m) => {
    if (!m.isActive || !m.isEmailVerified || !m.lastLoginAt) return false;
    return Date.now() - new Date(m.lastLoginAt).getTime() < 15 * 60 * 1000;
  }).length;

  if (!isAdmin) {
    return <Navigate to="/app" replace />;
  }

  async function onDeactivate(id: string) {
    if (!window.confirm('¿Desactivar este miembro del staff?')) return;
    setActionError(null);
    try {
      await deactivateMutation.mutateAsync(id);
      setMessage('Staff desactivado.');
    } catch (err) {
      setActionError(getErrorMessage(err, 'No se pudo desactivar'));
    }
  }

  async function onRequestReset(id: string) {
    setActionError(null);
    try {
      await resetMutation.mutateAsync(id);
      setMessage('Se encoló el correo de restablecimiento.');
    } catch (err) {
      setActionError(getErrorMessage(err, 'No se pudo pedir el reset'));
    }
  }

  async function onResendMail(member: StaffMember) {
    setActionError(null);
    try {
      await resendVerification({ email: member.email });
      setMessage(`Se reenvió la verificación a ${member.email}.`);
    } catch (err) {
      setActionError(getErrorMessage(err, 'No se pudo reenviar el correo'));
    }
  }

  const memberActions: StaffMemberActions = {
    onEdit: (member) =>
      navigate(`/app/staff/${member.id}/editar`, {
        state: { returnTo },
      }),
    onDeactivate: (id) => void onDeactivate(id),
    onRequestReset: (id) => void onRequestReset(id),
    onResendMail: (member) => void onResendMail(member),
  };

  return (
    <div className="w-full min-w-0 max-w-full space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[1.75rem] font-semibold tracking-tight text-fg sm:text-[2rem]">
            Gestión de Staff
          </h1>
          <p className="mt-1 text-sm text-fg-muted">
            {total} miembro{total === 1 ? '' : 's'}
            {onlineCount > 0
              ? ` — ${onlineCount} en línea en esta página`
              : activeCount > 0
                ? ` — ${activeCount} activos en esta página`
                : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/app/staff/nuevo')}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-3.5 py-2 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(235,3,9,0.25)] transition hover:brightness-110"
        >
          + Nuevo miembro
        </button>
      </div>

      {error ? <p className="text-sm text-brand">{error}</p> : null}
      {message ? (
        <p className="text-sm text-emerald-700 dark:text-emerald-400">{message}</p>
      ) : null}

      <PageToolbar
        searchValue={query}
        onSearchChange={setQuery}
        searchPlaceholder="Buscar por nombre o rol…"
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        filters={
          <SegmentedControl
            ariaLabel="Filtrar staff"
            options={STAFF_FILTER_OPTIONS}
            value={staffFilter}
            onChange={(filter) => setParams({ filter, page: '1' })}
            size="sm"
          />
        }
      />

      {loading ? (
        <p className="text-sm text-fg-muted">Cargando…</p>
      ) : staff.length === 0 ? (
        <p className="rounded-xl border border-border bg-surface px-5 py-8 text-center text-sm text-fg-muted">
          No hay miembros que coincidan
        </p>
      ) : viewMode === 'grid' ? (
        <StaffMemberGridView staff={staff} actions={memberActions} />
      ) : (
        <StaffMemberListView staff={staff} actions={memberActions} />
      )}

      {!loading && total > 0 ? (
        <Pagination
          page={page}
          pageSize={PAGE_SIZE}
          total={total}
          onPageChange={(nextPage) => setParams({ page: String(nextPage) })}
        />
      ) : null}
    </div>
  );
}
