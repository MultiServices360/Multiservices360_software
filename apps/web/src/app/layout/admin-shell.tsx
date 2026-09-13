import { useEffect, useState } from 'react';
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import { logoutStaff, resendVerification } from '../../features/auth/api/auth-api';
import { useAuthSocket } from '../../features/auth/hooks/use-auth-socket';
import { useAuthStore } from '../../features/auth/store/auth-store';
import { fetchGamingMetrics } from '../../features/pgsharp/api/pgsharp-api';
import logoUrl from '../../assets/brand/ms360_logo.png';
import { AdminTopBar } from './admin-topbar';

const SIDEBAR_COLLAPSED_KEY = 'ms360-sidebar-collapsed';

function roleLabel(role: string): string {
  if (role === 'ADMIN') return 'Super Admin';
  if (role === 'STAFF') return 'Staff';
  return role;
}

function isPgsharpSection(pathname: string): boolean {
  if (!pathname.startsWith('/app/pgsharp')) return false;
  if (pathname.startsWith('/app/pgsharp/renovaciones')) return false;
  if (pathname.startsWith('/app/pgsharp/correos')) return false;
  if (pathname.startsWith('/app/pgsharp/buscar')) return false;
  return true;
}

function IconMail({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.75" />
      <path d="m3 7 9 6 9-6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconDashboard({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
      <rect x="13" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
      <rect x="13" y="13" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  );
}

function IconFinance({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="1.75" />
      <path d="M2 10h20" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="7" cy="15" r="1" fill="currentColor" />
    </svg>
  );
}

function IconStaff({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="9" cy="8" r="3.25" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M3.5 19.5c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="16.5" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M15 14.2c2 .4 3.6 1.7 4.2 4.3"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconBolt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M13 2 4.5 13.5H11l-1 8.5L19.5 10H13L13 2Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconRenew({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M20 12a8 8 0 1 1-2.2-5.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M20 4v5h-5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconSettings({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="3.25" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M12 3.5v2.2M12 18.3v2.2M4.9 6.5l1.6 1.6M17.5 15.9l1.6 1.6M3.5 12h2.2M18.3 12h2.2M4.9 17.5l1.6-1.6M17.5 8.1l1.6-1.6"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconLogout({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M10 5H6.5A1.5 1.5 0 0 0 5 6.5v11A1.5 1.5 0 0 0 6.5 19H10"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M14 8l4 4-4 4M18 12H9"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconChevron({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M14.5 6 9 12l5.5 6"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function navItemClass(isActive: boolean, collapsed: boolean) {
  return [
    'group relative flex items-center gap-3 rounded-lg text-sm transition-colors',
    collapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5',
    isActive
      ? 'bg-brand-soft font-semibold text-brand'
      : 'font-medium text-fg-muted hover:bg-brand-soft/60 hover:text-fg',
  ].join(' ');
}

function BrandMark({ collapsed }: { collapsed: boolean }) {
  return (
    <Link
      to="/app"
      className={[
        'flex items-center',
        collapsed ? 'justify-center' : 'gap-3',
      ].join(' ')}
    >
      <span className="relative flex h-10 w-10 shrink-0 overflow-hidden rounded-[10px] bg-black shadow-sm ring-1 ring-black/10">
        <img
          src={logoUrl}
          alt=""
          className="absolute inset-0 h-full w-full scale-[1.08] object-cover"
        />
      </span>
      {collapsed ? null : (
        <div className="min-w-0 leading-tight">
          <p className="truncate font-display text-[15px] font-semibold tracking-wide text-fg">
            MultiServices360
          </p>
          <p className="text-[11px] text-fg-muted">Admin Panel</p>
        </div>
      )}
    </Link>
  );
}

function LiveClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <time
      dateTime={now.toISOString()}
      className="font-mono text-[13px] tabular-nums tracking-wide text-fg-muted"
    >
      {now.toLocaleTimeString('es-BO', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      })}
    </time>
  );
}

function StatusBlock({ collapsed }: { collapsed: boolean }) {
  if (collapsed) {
    return (
      <div className="flex justify-center py-3" title="Servidor Online">
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.2)]" />
      </div>
    );
  }

  return (
    <div className="space-y-1.5 px-1 py-3">
      <LiveClock />
      <div className="flex items-center gap-2 text-[13px] text-fg-muted">
        <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" aria-hidden />
        <span>Servidor Online</span>
      </div>
    </div>
  );
}

function SidebarNav({
  isAdmin,
  collapsed,
  renewalsBadge,
}: {
  isAdmin: boolean;
  collapsed: boolean;
  renewalsBadge: number;
}) {
  const location = useLocation();
  const iconClass = 'size-4.5 shrink-0';

  return (
    <nav className="flex flex-col gap-1 px-2 py-2" aria-label="Principal">
      <NavLink
        to="/app"
        end
        title={collapsed ? 'Dashboard' : undefined}
        className={({ isActive }) => navItemClass(isActive, collapsed)}
      >
        {({ isActive }) => (
          <>
            {isActive ? (
              <span className="absolute top-1.5 bottom-1.5 left-0 w-0.75 rounded-r-full bg-brand" />
            ) : null}
            <IconDashboard className={iconClass} />
            {collapsed ? null : <span>Dashboard</span>}
          </>
        )}
      </NavLink>

      <NavLink
        to="/app/finanzas"
        title={collapsed ? 'Finanzas & Caja' : undefined}
        className={({ isActive }) => navItemClass(isActive, collapsed)}
      >
        {({ isActive }) => (
          <>
            {isActive ? (
              <span className="absolute top-1.5 bottom-1.5 left-0 w-0.75 rounded-r-full bg-brand" />
            ) : null}
            <IconFinance className={iconClass} />
            {collapsed ? null : <span>Finanzas & Caja</span>}
          </>
        )}
      </NavLink>

      {isAdmin ? (
        <NavLink
          to="/app/staff"
          title={collapsed ? 'Staff' : undefined}
          className={({ isActive }) => navItemClass(isActive, collapsed)}
        >
          {({ isActive }) => (
            <>
              {isActive ? (
                <span className="absolute top-1.5 bottom-1.5 left-0 w-0.75 rounded-r-full bg-brand" />
              ) : null}
              <IconStaff className={iconClass} />
              {collapsed ? null : <span>Staff</span>}
            </>
          )}
        </NavLink>
      ) : null}

      <NavLink
        to="/app/pgsharp"
        title={collapsed ? 'PGSharp' : undefined}
        className={() =>
          navItemClass(isPgsharpSection(location.pathname), collapsed)
        }
      >
        <>
          {isPgsharpSection(location.pathname) ? (
            <span className="absolute top-1.5 bottom-1.5 left-0 w-0.75 rounded-r-full bg-brand" />
          ) : null}
          <IconBolt className={iconClass} />
          {collapsed ? null : <span>PGSharp</span>}
        </>
      </NavLink>

      <NavLink
        to="/app/pgsharp/renovaciones"
        title={collapsed ? 'Renovaciones' : undefined}
        className={({ isActive }) => navItemClass(isActive, collapsed)}
      >
        {({ isActive }) => (
          <>
            {isActive ? (
              <span className="absolute top-1.5 bottom-1.5 left-0 w-0.75 rounded-r-full bg-brand" />
            ) : null}
            <IconRenew className={iconClass} />
            {collapsed ? null : (
              <>
                <span className="flex-1">Renovaciones</span>
                {renewalsBadge > 0 ? (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-[11px] font-bold text-white">
                    {renewalsBadge > 99 ? '99+' : renewalsBadge}
                  </span>
                ) : null}
              </>
            )}
            {collapsed && renewalsBadge > 0 ? (
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-brand" />
            ) : null}
          </>
        )}
      </NavLink>

      <NavLink
        to="/app/pgsharp/correos"
        title={collapsed ? 'Correos Gmail' : undefined}
        className={({ isActive }) => navItemClass(isActive, collapsed)}
      >
        {({ isActive }) => (
          <>
            {isActive ? (
              <span className="absolute top-1.5 bottom-1.5 left-0 w-0.75 rounded-r-full bg-brand" />
            ) : null}
            <IconMail className={iconClass} />
            {collapsed ? null : <span>Correos</span>}
          </>
        )}
      </NavLink>

      <NavLink
        to="/app/settings"
        title={collapsed ? 'Configuración' : undefined}
        className={({ isActive }) => navItemClass(isActive, collapsed)}
      >
        {({ isActive }) => (
          <>
            {isActive ? (
              <span className="absolute top-1.5 bottom-1.5 left-0 w-0.75 rounded-r-full bg-brand" />
            ) : null}
            <IconSettings className={iconClass} />
            {collapsed ? null : <span>Configuración</span>}
          </>
        )}
      </NavLink>
    </nav>
  );
}

function UserFooter({
  name,
  role,
  collapsed,
  onLogout,
}: {
  name: string;
  role: string;
  collapsed: boolean;
  onLogout: () => void;
}) {
  const initial = name.trim().charAt(0).toUpperCase() || '?';

  if (collapsed) {
    return (
      <div className="border-t border-border p-2">
        <div className="flex flex-col items-center gap-1.5">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-full bg-brand font-display text-sm font-bold text-white"
            title={`${name} · ${roleLabel(role)}`}
            aria-hidden
          >
            {initial}
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-fg-muted transition hover:bg-brand-soft hover:text-brand"
            aria-label="Cerrar sesión"
            title="Salir"
          >
            <IconLogout className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="border-t border-border p-3">
      <div className="flex items-center gap-2.5 rounded-xl border border-border/80 bg-[color-mix(in_srgb,var(--brand)_6%,var(--surface))] px-2.5 py-2.5">
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand font-display text-sm font-bold text-white"
          aria-hidden
        >
          {initial}
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-sm font-semibold text-fg">{name}</p>
          <p className="truncate text-[11px] text-fg-muted">{roleLabel(role)}</p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="rounded-md p-1.5 text-fg-muted transition hover:bg-white/80 hover:text-brand dark:hover:bg-white/10"
          aria-label="Cerrar sesión"
          title="Salir"
        >
          <IconLogout className="size-4.5" />
        </button>
      </div>
    </div>
  );
}

export function AdminShell() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [renewalsBadge, setRenewalsBadge] = useState(0);

  useAuthSocket(Boolean(user));

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, collapsed ? '1' : '0');
    } catch {
      // ignore
    }
  }, [collapsed]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const metrics = await fetchGamingMetrics();
        if (!cancelled) setRenewalsBadge(metrics.accountsExpiringSoon);
      } catch {
        if (!cancelled) setRenewalsBadge(0);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function logout() {
    await logoutStaff();
    setUser(null);
    navigate('/login');
  }

  async function onResendVerification() {
    if (!user?.email) return;
    try {
      await resendVerification({ email: user.email });
    } catch {
      // silent
    }
  }

  if (!user) return null;

  const pending = !user.isEmailVerified;
  const isAdmin = user.role === 'ADMIN';

  return (
    <div className="flex h-dvh overflow-hidden bg-surface-2 text-fg">
      <aside
        className={[
          'flex h-full shrink-0 flex-col border-r border-border bg-sidebar transition-[width] duration-200',
          collapsed ? 'w-18' : 'w-65',
        ].join(' ')}
      >
        <div className={collapsed ? 'px-2 py-5' : 'px-4 py-5'}>
          <BrandMark collapsed={collapsed} />
        </div>

        <div className={collapsed ? 'mx-2 border-t border-border' : 'mx-4 border-t border-border'}>
          <StatusBlock collapsed={collapsed} />
        </div>

        <div className={collapsed ? 'mx-2 border-t border-border' : 'mx-4 border-t border-border'} />

        <div className="min-h-0 flex-1 overflow-y-auto py-2">
          <SidebarNav
            isAdmin={isAdmin}
            collapsed={collapsed}
            renewalsBadge={renewalsBadge}
          />
        </div>

        <div className={collapsed ? 'mx-2 border-t border-border' : 'mx-4 border-t border-border'}>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className={[
              'flex w-full items-center gap-1.5 py-3 text-[13px] text-fg-muted transition hover:text-fg',
              collapsed ? 'justify-center' : 'justify-center',
            ].join(' ')}
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'Expandir menú' : 'Colapsar menú'}
          >
            <IconChevron
              className={[
                'h-4 w-4 transition-transform',
                collapsed ? 'rotate-180' : '',
              ].join(' ')}
            />
            {collapsed ? null : <span>Colapsar</span>}
          </button>
        </div>

        <UserFooter
          name={user.name}
          role={user.role}
          collapsed={collapsed}
          onLogout={() => void logout()}
        />
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-[color-mix(in_srgb,var(--sidebar)_55%,var(--surface-2))]">
        <div className="shrink-0">
          <AdminTopBar
            userName={user.name}
            userRole={user.role === 'ADMIN' ? 'Super Admin' : user.role}
            pendingEmail={pending}
            onResendVerification={() => void onResendVerification()}
          />
        </div>
        <main className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto px-2.5 py-4 sm:px-6 sm:py-5 lg:px-8">
          <div className="mx-auto w-full min-w-0 max-w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
