import { useEffect, useRef, useState, type ReactNode } from 'react';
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
import { usePriceCorrections } from '../../features/pgsharp/hooks/use-pgsharp-queries';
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

function IconCustomer({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="9" cy="10.5" r="2.25" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M5.5 16.5c.6-1.8 1.9-2.75 3.5-2.75s2.9.95 3.5 2.75"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path d="M15 9.5h3M15 13h3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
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

function IconPlay({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect
        x="4"
        y="5"
        width="16"
        height="14"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path d="m10 9 5 3-5 3V9Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    </svg>
  );
}

function IconSpark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3.5 13.6 9 19 10.5 13.6 12 12 17.5 10.4 12 5 10.5 10.4 9 12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M18 15.5 18.7 17.6 20.8 18.3 18.7 19 18 21.1 17.3 19 15.2 18.3 17.3 17.6 18 15.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconCoins({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <ellipse cx="12" cy="7" rx="7" ry="3" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M5 7v5c0 1.66 3.13 3 7 3s7-1.34 7-3V7"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M5 12v5c0 1.66 3.13 3 7 3s7-1.34 7-3v-5"
        stroke="currentColor"
        strokeWidth="1.75"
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

function IconCaret({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="m6 9 6 6 6-6"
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
    'group relative flex items-center gap-3 rounded-xl text-sm font-medium transition-all duration-150',
    collapsed ? 'justify-center px-2.5 py-2.5' : 'px-3 py-2',
    isActive
      ? 'bg-brand-soft text-brand font-semibold shadow-xs'
      : 'text-fg-muted hover:bg-surface hover:text-fg',
  ].join(' ');
}

function NavGroup({
  label,
  to,
  collapsed,
  open,
  active,
  badge = 0,
  onToggle,
  icon,
  children,
}: {
  label: string;
  to: string;
  collapsed: boolean;
  open: boolean;
  active: boolean;
  badge?: number;
  onToggle: () => void;
  icon: ReactNode;
  children: ReactNode;
}) {
  if (collapsed) {
    return (
      <NavLink
        to={to}
        title={label}
        className={() => navItemClass(active, true)}
      >
        {icon}
        {badge > 0 ? (
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-brand" />
        ) : null}
      </NavLink>
    );
  }

  const shown = open || active;

  return (
    <div className="pt-3">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={shown}
        className={[
          'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30',
          active ? 'text-fg' : 'text-fg-muted hover:bg-surface hover:text-fg',
        ].join(' ')}
      >
        {icon}
        <span className="flex-1 text-left">{label}</span>
        <IconCaret
          className={[
            'size-4 shrink-0 text-fg-muted transition-transform duration-150',
            shown ? 'rotate-0' : '-rotate-90',
          ].join(' ')}
        />
      </button>
      {shown ? (
        <div className="mt-0.5 ml-4 flex flex-col gap-0.5 border-l border-border/70 pl-2">
          {children}
        </div>
      ) : null}
    </div>
  );
}

function SectionLabel({ label, collapsed }: { label: string; collapsed: boolean }) {
  if (collapsed) {
    return <div className="my-2 border-t border-border/60" aria-hidden />;
  }
  return (
    <p className="px-3 pt-4 pb-1 text-[10px] font-bold tracking-wider text-fg-muted/70 uppercase">
      {label}
    </p>
  );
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
      <span className="relative flex h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-black shadow-sm ring-1 ring-black/10">
        <img
          src={logoUrl}
          alt=""
          className="absolute inset-0 h-full w-full scale-[1.08] object-cover"
        />
      </span>
      {collapsed ? null : (
        <div className="min-w-0 leading-tight">
          <p className="truncate font-display text-[15px] font-bold tracking-wide text-fg uppercase">
            MultiServices360
          </p>
          <p className="text-[11px] font-medium text-fg-muted tracking-tight">Admin Console</p>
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
      className="font-mono text-[12px] tabular-nums tracking-wide text-fg-muted font-medium"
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

function StatusCapsule({ collapsed }: { collapsed: boolean }) {
  if (collapsed) {
    return (
      <div className="flex justify-center py-2" title="Servidor Online">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
      </div>
    );
  }

  return (
    <div className="px-3 py-1.5">
      <div className="flex items-center justify-between rounded-xl border border-border/80 bg-surface/70 px-2.5 py-1.5 shadow-xs backdrop-blur-xs">
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <span className="text-[11px] font-medium text-fg-muted">Online</span>
        </div>
        <LiveClock />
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
  const { data: pendingCorrections } = usePriceCorrections('PENDING', isAdmin);
  const priceCorrectionsBadge = isAdmin ? (pendingCorrections?.length ?? 0) : 0;
  const pokemonActive =
    location.pathname.startsWith('/app/pgsharp') ||
    location.pathname.startsWith('/app/topups');
  const streamingActive = location.pathname.startsWith('/app/plataformas/streaming');
  const toolsActive = location.pathname.startsWith('/app/plataformas/herramientas');
  const [groupsOpen, setGroupsOpen] = useState({
    pokemon: pokemonActive,
    streaming: streamingActive,
    tools: toolsActive,
  });

  function toggleGroup(group: 'pokemon' | 'streaming' | 'tools', active: boolean) {
    setGroupsOpen((current) => {
      const nextOpen = active ? true : !current[group];
      return { ...current, [group]: nextOpen };
    });
  }

  return (
    <nav className="flex flex-col gap-0.5 px-2.5 py-1" aria-label="Navegación principal">
      <SectionLabel label="Operaciones" collapsed={collapsed} />

      <NavLink
        to="/app"
        end
        title={collapsed ? 'Dashboard' : undefined}
        className={({ isActive }) => navItemClass(isActive, collapsed)}
      >
        <IconDashboard className={iconClass} />
        {collapsed ? null : <span>Dashboard</span>}
      </NavLink>

      <NavLink
        to="/app/clientes"
        title={collapsed ? 'Clientes' : undefined}
        className={({ isActive }) => navItemClass(isActive, collapsed)}
      >
        <IconCustomer className={iconClass} />
        {collapsed ? null : <span>Clientes</span>}
      </NavLink>

      <NavGroup
        label="Pokémon GO"
        to="/app/pgsharp"
        collapsed={collapsed}
        open={groupsOpen.pokemon}
        active={pokemonActive}
        badge={renewalsBadge}
        onToggle={() => toggleGroup('pokemon', pokemonActive)}
        icon={<IconBolt className={iconClass} />}
      >
        <NavLink
          to="/app/pgsharp"
          title={collapsed ? 'Keys PGSharp' : undefined}
          className={() =>
            navItemClass(isPgsharpSection(location.pathname), collapsed)
          }
        >
          <IconBolt className={iconClass} />
          {collapsed ? null : <span>Keys PGSharp</span>}
        </NavLink>
        <NavLink
          to="/app/topups"
          title={collapsed ? 'PokéMonedas' : undefined}
          className={() =>
            navItemClass(location.pathname.startsWith('/app/topups'), collapsed)
          }
        >
          <IconCoins className={iconClass} />
          {collapsed ? null : <span>PokéMonedas</span>}
        </NavLink>
        <NavLink
          to="/app/pgsharp/renovaciones"
          title={collapsed ? 'Renovaciones' : undefined}
          className={({ isActive }) => navItemClass(isActive, collapsed)}
        >
          <IconRenew className={iconClass} />
          {collapsed ? null : (
            <>
              <span className="flex-1">Renovaciones</span>
              {renewalsBadge > 0 ? (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-[11px] font-bold text-white shadow-xs">
                  {renewalsBadge > 99 ? '99+' : renewalsBadge}
                </span>
              ) : null}
            </>
          )}
          {collapsed && renewalsBadge > 0 ? (
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-brand" />
          ) : null}
        </NavLink>
        <NavLink
          to="/app/pgsharp/correos"
          title={collapsed ? 'Correos Gmail' : undefined}
          className={({ isActive }) => navItemClass(isActive, collapsed)}
        >
          <IconMail className={iconClass} />
          {collapsed ? null : <span>Correos</span>}
        </NavLink>
      </NavGroup>

      <NavGroup
        label="Streaming"
        to="/app/plataformas/streaming"
        collapsed={collapsed}
        open={groupsOpen.streaming}
        active={streamingActive}
        onToggle={() => toggleGroup('streaming', streamingActive)}
        icon={<IconPlay className={iconClass} />}
      >
        <NavLink
          to="/app/plataformas/streaming"
          end
          title={collapsed ? 'Pedidos de streaming' : undefined}
          className={({ isActive }) => navItemClass(isActive, collapsed)}
        >
          {collapsed ? <IconPlay className={iconClass} /> : <span>Pedidos</span>}
        </NavLink>
        <NavLink
          to="/app/plataformas/streaming/nueva"
          title={collapsed ? 'Nueva venta de streaming' : undefined}
          className={({ isActive }) => navItemClass(isActive, collapsed)}
        >
          {collapsed ? <IconPlay className={iconClass} /> : <span>Nueva venta</span>}
        </NavLink>
        <NavLink
          to="/app/plataformas/streaming/catalogo"
          title={collapsed ? 'Catálogo de streaming' : undefined}
          className={({ isActive }) => navItemClass(isActive, collapsed)}
        >
          {collapsed ? <IconPlay className={iconClass} /> : <span>Catálogo</span>}
        </NavLink>
      </NavGroup>

      <NavGroup
        label="Herramientas"
        to="/app/plataformas/herramientas"
        collapsed={collapsed}
        open={groupsOpen.tools}
        active={toolsActive}
        onToggle={() => toggleGroup('tools', toolsActive)}
        icon={<IconSpark className={iconClass} />}
      >
        <NavLink
          to="/app/plataformas/herramientas"
          end
          title={collapsed ? 'Pedidos de herramientas' : undefined}
          className={({ isActive }) => navItemClass(isActive, collapsed)}
        >
          {collapsed ? <IconSpark className={iconClass} /> : <span>Pedidos</span>}
        </NavLink>
        <NavLink
          to="/app/plataformas/herramientas/nueva"
          title={collapsed ? 'Nueva venta de herramientas' : undefined}
          className={({ isActive }) => navItemClass(isActive, collapsed)}
        >
          {collapsed ? <IconSpark className={iconClass} /> : <span>Nueva venta</span>}
        </NavLink>
        <NavLink
          to="/app/plataformas/herramientas/catalogo"
          title={collapsed ? 'Catálogo de herramientas' : undefined}
          className={({ isActive }) => navItemClass(isActive, collapsed)}
        >
          {collapsed ? <IconSpark className={iconClass} /> : <span>Catálogo</span>}
        </NavLink>
      </NavGroup>

      <SectionLabel label="Finanzas" collapsed={collapsed} />

      <NavLink
        to={priceCorrectionsBadge > 0 ? '/app/finanzas#correcciones' : '/app/finanzas'}
        title={collapsed ? 'Finanzas & Caja' : undefined}
        className={({ isActive }) => navItemClass(isActive, collapsed)}
      >
        <IconFinance className={iconClass} />
        {collapsed ? null : (
          <>
            <span className="flex-1">Finanzas & Caja</span>
            {priceCorrectionsBadge > 0 ? (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-[11px] font-bold text-white shadow-xs">
                {priceCorrectionsBadge > 99 ? '99+' : priceCorrectionsBadge}
              </span>
            ) : null}
          </>
        )}
        {collapsed && priceCorrectionsBadge > 0 ? (
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-brand" />
        ) : null}
      </NavLink>

      <SectionLabel label="Sistema" collapsed={collapsed} />

      {isAdmin ? (
        <NavLink
          to="/app/staff"
          title={collapsed ? 'Staff' : undefined}
          className={({ isActive }) => navItemClass(isActive, collapsed)}
        >
          <IconStaff className={iconClass} />
          {collapsed ? null : <span>Staff</span>}
        </NavLink>
      ) : null}

      <NavLink
        to="/app/settings"
        title={collapsed ? 'Configuración' : undefined}
        className={({ isActive }) => navItemClass(isActive, collapsed)}
      >
        <IconSettings className={iconClass} />
        {collapsed ? null : <span>Configuración</span>}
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
      <div className="border-t border-border/70 p-2">
        <div className="flex flex-col items-center gap-2">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/15 text-brand ring-1 ring-brand/25 font-display text-sm font-bold"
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
    <div className="border-t border-border/70 p-3">
      <div className="flex items-center gap-2.5 rounded-xl border border-border/80 bg-surface/80 px-2.5 py-2 shadow-xs transition hover:bg-surface">
        <div
          className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-lg bg-brand/15 font-display text-sm font-bold text-brand ring-1 ring-brand/25"
          aria-hidden
        >
          {initial}
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-xs font-semibold text-fg">{name}</p>
          <p className="truncate text-[10px] text-fg-muted tracking-wide">{roleLabel(role)}</p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="rounded-lg p-1.5 text-fg-muted transition hover:bg-brand-soft hover:text-brand"
          aria-label="Cerrar sesión"
          title="Salir"
        >
          <IconLogout className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function AdminShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);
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
    mainRef.current?.scrollTo({ top: 0 });
  }, [location.pathname]);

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
        <div className={collapsed ? 'px-2 py-4' : 'px-4 py-4'}>
          <BrandMark collapsed={collapsed} />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <SidebarNav
            isAdmin={isAdmin}
            collapsed={collapsed}
            renewalsBadge={renewalsBadge}
          />
        </div>

        <StatusCapsule collapsed={collapsed} />

        <div className="border-t border-border/70 px-2 py-1">
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className={[
              'flex w-full items-center gap-1.5 rounded-lg py-2 text-xs font-medium text-fg-muted transition hover:bg-surface hover:text-fg',
              'justify-center',
            ].join(' ')}
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'Expandir menú' : 'Colapsar menú'}
          >
            <IconChevron
              className={[
                'h-3.5 w-3.5 transition-transform',
                collapsed ? 'rotate-180' : '',
              ].join(' ')}
            />
            {collapsed ? null : <span>Colapsar menú</span>}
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
        <main
          ref={mainRef}
          className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto px-2.5 py-4 sm:px-6 sm:py-5 lg:px-8"
        >
          <div className="mx-auto w-full min-w-0 max-w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
