import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { resendVerification } from '../../auth/api/auth-api';
import { useAuthStore } from '../../auth/store/auth-store';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import {
  IconButton,
  PageToolbar,
  Pagination,
  SegmentedControl,
  type ViewMode,
} from '../../../shared/ui';
import {
  deactivateStaff,
  listStaff,
  requestStaffPasswordReset,
  type StaffMember,
} from '../api/staff-api';
import { useStaffRealtime } from '../hooks/use-staff-realtime';

type StaffFilter = 'all' | 'active' | 'inactive' | 'mail_pending';

const STAFF_VIEW_KEY = 'ms360-staff-view';

const STAFF_FILTER_OPTIONS = [
  { value: 'all' as const, label: 'Todos' },
  { value: 'active' as const, label: 'Activos' },
  { value: 'inactive' as const, label: 'Inactivos' },
  { value: 'mail_pending' as const, label: 'Pendiente' },
] as const;

function fullName(member: StaffMember): string {
  return [member.name, member.lastName].filter(Boolean).join(' ').trim() || member.username;
}

function roleLabel(role: string): string {
  if (role === 'ADMIN') return 'Super Admin';
  if (role === 'OPERATOR') return 'Operador';
  return role;
}

function statusMeta(member: StaffMember): {
  badge: string;
  badgeClass: string;
  dotClass: string;
} {
  if (!member.isActive) {
    return {
      badge: 'Inactivo',
      badgeClass: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
      dotClass: 'bg-zinc-400',
    };
  }
  if (!member.isEmailVerified) {
    return {
      badge: 'Mail pendiente',
      badgeClass: 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200',
      dotClass: 'bg-amber-400',
    };
  }
  const last = member.lastLoginAt ? new Date(member.lastLoginAt).getTime() : 0;
  const online = last > 0 && Date.now() - last < 15 * 60 * 1000;
  if (online) {
    return {
      badge: 'En línea',
      badgeClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
      dotClass: 'bg-emerald-500',
    };
  }
  return {
    badge: 'Activo',
    badgeClass: 'bg-brand-soft text-brand',
    dotClass: 'bg-brand',
  };
}

function readInitialViewMode(): ViewMode {
  try {
    const saved = localStorage.getItem(STAFF_VIEW_KEY);
    if (saved === 'list' || saved === 'grid') return saved;
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches) {
    return 'list';
  }
  return 'grid';
}

function IconEdit({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="m13.5 6.5 3 3"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconTrash({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M5 7h14M10 11v6M14 11v6M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7M6.5 7l.8 12.2A1.5 1.5 0 0 0 8.8 20.5h6.4a1.5 1.5 0 0 0 1.5-1.3L17.5 7"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconShield({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3.5 5.5 6v5.2c0 4.1 2.7 7.7 6.5 9.3 3.8-1.6 6.5-5.2 6.5-9.3V6L12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="m9.5 12 1.8 1.8L14.8 10"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconKey({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="8.5" cy="14.5" r="3.25" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M11 12.5 19 4.5M16.5 4.5h3v3"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconMail({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect
        x="3.5"
        y="6"
        width="17"
        height="12"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="m5 8.5 7 5 7-5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—';
  return new Date(value).toLocaleString('es-BO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function formatRelative(value: string | null | undefined): string {
  if (!value) return 'Nunca';
  const ms = Date.now() - new Date(value).getTime();
  if (ms < 0) return formatDateTime(value);
  const mins = Math.floor(ms / 60_000);
  if (mins < 1) return 'Hace un momento';
  if (mins < 60) return `Hace ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Hace ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 14) return `Hace ${days} d`;
  return formatDateTime(value);
}

function ActionChip({
  label,
  onClick,
  tone = 'brand',
  disabled,
  pulse,
  children,
}: {
  label: string;
  onClick: () => void;
  tone?: 'brand' | 'danger' | 'amber' | 'muted';
  disabled?: boolean;
  pulse?: boolean;
  children: ReactNode;
}) {
  const tones: Record<string, string> = {
    brand:
      'border-brand/25 bg-brand-soft text-brand hover:border-brand hover:bg-brand hover:text-white',
    danger:
      'border-red-200 bg-red-50 text-red-600 hover:border-red-500 hover:bg-red-600 hover:text-white dark:border-red-900 dark:bg-red-950/40',
    amber:
      'border-amber-200 bg-amber-50 text-amber-800 hover:border-amber-500 hover:bg-amber-500 hover:text-white dark:border-amber-900 dark:bg-amber-950/40',
    muted:
      'border-border bg-zinc-100 text-zinc-400 cursor-not-allowed dark:bg-zinc-800',
  };

  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={[
        'relative inline-flex min-h-9 min-w-[4.25rem] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg border px-1.5 py-1.5 text-[10px] font-semibold tracking-wide transition duration-200',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
        disabled ? tones.muted : tones[tone],
        pulse && !disabled ? 'animate-pulse' : '',
      ].join(' ')}
    >
      {children}
      <span>{label}</span>
      {pulse && !disabled ? (
        <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-amber-400 ring-2 ring-surface" />
      ) : null}
    </button>
  );
}

function MetaRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
      <dt className="shrink-0 text-[11px] font-medium tracking-wide text-fg-muted uppercase sm:normal-case sm:tracking-normal sm:text-[12px] sm:font-normal">
        {label}
      </dt>
      <dd className="min-w-0 max-w-full break-all text-[13px] font-medium text-fg sm:text-right [overflow-wrap:anywhere]">
        {children}
      </dd>
    </div>
  );
}

export function StaffPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'ADMIN';
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(12);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [staffFilter, setStaffFilter] = useState<StaffFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>(readInitialViewMode);

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => window.clearTimeout(id);
  }, [query]);

  useEffect(() => {
    try {
      localStorage.setItem(STAFF_VIEW_KEY, viewMode);
    } catch {
      // ignore
    }
  }, [viewMode]);

  const onEmailVerified = useCallback((userId: string) => {
    setStaff((prev) =>
      prev.map((m) =>
        m.id === userId ? { ...m, isEmailVerified: true } : m,
      ),
    );
  }, []);

  useStaffRealtime({ onEmailVerified });

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await listStaff({
        page,
        pageSize,
        q: debouncedQuery,
        status: staffFilter,
      });
      setStaff(result.items);
      setTotal(result.total);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo cargar el listado de staff'));
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, debouncedQuery, staffFilter]);

  useEffect(() => {
    if (!isAdmin) return;
    void reload();
  }, [isAdmin, reload]);

  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, staffFilter]);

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
    setError(null);
    try {
      await deactivateStaff(id);
      setMessage('Staff desactivado.');
      await reload();
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo desactivar'));
    }
  }

  async function onRequestReset(id: string) {
    setError(null);
    try {
      await requestStaffPasswordReset(id);
      setMessage('Se encoló el correo de restablecimiento.');
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo pedir el reset'));
    }
  }

  async function onResendMail(member: StaffMember) {
    setError(null);
    try {
      await resendVerification({ email: member.email });
      setMessage(`Se reenvió la verificación a ${member.email}.`);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo reenviar el correo'));
    }
  }

  function goEdit(member: StaffMember) {
    navigate(`/app/staff/${member.id}/editar`);
  }

  function memberActionChips(member: StaffMember) {
    return (
      <div className="flex flex-wrap gap-1.5">
        <ActionChip label="Editar" tone="brand" onClick={() => goEdit(member)}>
          <IconEdit className="h-3.5 w-3.5" />
        </ActionChip>
        {member.isActive ? (
          <ActionChip
            label="Eliminar"
            tone="danger"
            onClick={() => void onDeactivate(member.id)}
          >
            <IconTrash className="h-3.5 w-3.5" />
          </ActionChip>
        ) : null}
        <ActionChip label="Permisos" tone="muted" disabled onClick={() => undefined}>
          <IconShield className="h-3.5 w-3.5" />
        </ActionChip>
        <ActionChip
          label="Clave"
          tone="brand"
          onClick={() => void onRequestReset(member.id)}
        >
          <IconKey className="h-3.5 w-3.5" />
        </ActionChip>
        {!member.isEmailVerified ? (
          <ActionChip
            label="Correo"
            tone="amber"
            pulse
            onClick={() => void onResendMail(member)}
          >
            <IconMail className="h-3.5 w-3.5" />
          </ActionChip>
        ) : null}
      </div>
    );
  }

  function memberActionIcons(member: StaffMember) {
    return (
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-0.5">
        <IconButton
          label="Editar"
          size="sm"
          className="border-brand/20 text-brand hover:bg-brand hover:text-white"
          onClick={() => goEdit(member)}
        >
          <IconEdit className="h-3.5 w-3.5" />
        </IconButton>
        {member.isActive ? (
          <IconButton
            label="Eliminar"
            size="sm"
            className="border-red-200 text-red-600 hover:bg-red-600 hover:text-white"
            onClick={() => void onDeactivate(member.id)}
          >
            <IconTrash className="h-3.5 w-3.5" />
          </IconButton>
        ) : null}
        <IconButton label="Permisos" size="sm" disabled>
          <IconShield className="h-3.5 w-3.5" />
        </IconButton>
        <IconButton
          label="Clave"
          size="sm"
          className="border-brand/20 text-brand hover:bg-brand hover:text-white"
          onClick={() => void onRequestReset(member.id)}
        >
          <IconKey className="h-3.5 w-3.5" />
        </IconButton>
        {!member.isEmailVerified ? (
          <IconButton
            label="Reenviar correo"
            size="sm"
            className="border-amber-200 text-amber-800 hover:bg-amber-500 hover:text-white"
            onClick={() => void onResendMail(member)}
          >
            <IconMail className="h-3.5 w-3.5" />
          </IconButton>
        ) : null}
      </div>
    );
  }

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
            onChange={setStaffFilter}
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
        <div className="grid w-full min-w-0 grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
          {staff.map((member) => {
            const status = statusMeta(member);
            const initial = fullName(member).charAt(0).toUpperCase() || '?';

            return (
              <article
                key={member.id}
                className="min-w-0 max-w-full rounded-xl border border-border/80 bg-surface p-3 shadow-[0_6px_16px_rgba(40,10,10,0.04)] transition hover:border-brand/25"
              >
                <div className="flex min-w-0 items-start gap-2">
                  <div className="relative shrink-0">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand font-display text-sm font-bold text-white">
                      {initial}
                    </div>
                    <span
                      className={`absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full ring-2 ring-surface ${status.dotClass}`}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-fg">
                          {fullName(member)}
                        </p>
                        <p className="truncate text-[12px] text-fg-muted">
                          {roleLabel(member.role)} · @{member.username}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${status.badgeClass}`}
                      >
                        {status.badge}
                      </span>
                    </div>
                  </div>
                </div>

                <dl className="mt-2.5 min-w-0 space-y-2">
                  <MetaRow label="Email">{member.email}</MetaRow>
                  <MetaRow label="WhatsApp">{member.whatsapp || '—'}</MetaRow>
                  <MetaRow label="Último acceso">
                    <span className="block">{formatRelative(member.lastLoginAt)}</span>
                    <span className="block text-[11px] font-normal break-all text-fg-muted">
                      {formatDateTime(member.lastLoginAt)}
                    </span>
                  </MetaRow>
                  <MetaRow label="Correo">
                    <span
                      className={[
                        'font-semibold',
                        member.isEmailVerified
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-300',
                      ].join(' ')}
                    >
                      {member.isEmailVerified ? 'Verificado' : 'Pendiente'}
                    </span>
                  </MetaRow>
                </dl>

                <div className="mt-3 border-t border-border/70 pt-3">
                  {memberActionChips(member)}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <ul className="w-full min-w-0 max-w-full divide-y divide-border/70 overflow-visible rounded-xl border border-border bg-surface">
          {staff.map((member) => {
            const status = statusMeta(member);
            const initial = fullName(member).charAt(0).toUpperCase() || '?';
            const mailOk = member.isEmailVerified;

            return (
              <li
                key={member.id}
                className="min-w-0 px-3 py-2.5 transition hover:bg-brand-soft/20 sm:px-3.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="relative shrink-0">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand font-display text-xs font-bold text-white sm:h-9 sm:w-9 sm:text-sm">
                      {initial}
                    </div>
                    <span
                      className={`absolute right-0 bottom-0 h-2 w-2 rounded-full ring-2 ring-surface ${status.dotClass}`}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="truncate text-sm font-semibold text-fg">
                        {fullName(member)}
                      </p>
                      <span
                        className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${status.badgeClass}`}
                      >
                        {status.badge}
                      </span>
                      <span
                        className={[
                          'shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold',
                          mailOk
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200',
                        ].join(' ')}
                      >
                        {mailOk ? 'Verificado' : 'Pendiente'}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[12px] text-fg-muted">
                      {roleLabel(member.role)} · @{member.username}
                    </p>
                    <p className="mt-0.5 truncate text-[12px] text-fg">
                      <span className="break-all sm:break-normal">{member.email}</span>
                      <span className="text-fg-muted"> · </span>
                      <span className="font-mono">{member.whatsapp || '—'}</span>
                      <span className="text-fg-muted"> · </span>
                      <span>{formatRelative(member.lastLoginAt)}</span>
                    </p>
                  </div>

                  <div className="hidden shrink-0 sm:block">
                    {memberActionIcons(member)}
                  </div>
                </div>

                <div className="mt-2 flex justify-end sm:hidden">
                  {memberActionIcons(member)}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {!loading && total > 0 ? (
        <Pagination
          page={page}
          pageSize={pageSize}
          total={total}
          onPageChange={setPage}
        />
      ) : null}
    </div>
  );
}
