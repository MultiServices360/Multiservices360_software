import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';

import { logoutStaff, resendVerification } from '../../features/auth/api/auth-api';
import { useAuthSocket } from '../../features/auth/hooks/use-auth-socket';
import { useAuthStore } from '../../features/auth/store/auth-store';
import { useThemeStore } from '../../shared/lib/theme-store';
import { Button } from '../../shared/ui/button';
import logoUrl from '../../assets/brand/ms360_logo.png';

function navClass({ isActive }: { isActive: boolean }) {
  return [
    'block rounded-r-lg border-l-[3px] px-3 py-2.5 text-sm transition',
    isActive
      ? 'border-brand bg-brand-soft font-semibold text-fg'
      : 'border-transparent font-medium text-fg-muted hover:bg-brand-soft/70 hover:text-fg',
  ].join(' ');
}

function isPgsharpSection(pathname: string): boolean {
  if (!pathname.startsWith('/app/pgsharp')) return false;
  if (pathname.startsWith('/app/pgsharp/renovaciones')) return false;
  if (pathname.startsWith('/app/pgsharp/buscar')) return false;
  return true;
}

function BrandMark() {
  return (
    <Link to="/app" className="flex items-center gap-3">
      <span className="relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full bg-black shadow-sm ring-1 ring-black/10">
        <img
          src={logoUrl}
          alt=""
          className="absolute inset-0 h-full w-full scale-[1.08] object-cover"
        />
      </span>
      <div className="min-w-0 leading-tight">
        <p className="truncate font-display text-[15px] font-semibold tracking-wide text-fg">
          MultiServices360
        </p>
        <p className="text-[11px] text-fg-muted">Admin Panel</p>
      </div>
    </Link>
  );
}

function SidebarNav({ isAdmin }: { isAdmin: boolean }) {
  const location = useLocation();

  return (
    <nav className="flex flex-1 flex-col gap-0.5 px-2 py-3" aria-label="Principal">
      <NavLink to="/app" end className={navClass}>
        Dashboard
      </NavLink>
      {isAdmin ? (
        <NavLink to="/app/staff" className={navClass}>
          Staff
        </NavLink>
      ) : null}
      <NavLink
        to="/app/pgsharp"
        className={() =>
          navClass({ isActive: isPgsharpSection(location.pathname) })
        }
      >
        PGSharp
      </NavLink>
      <NavLink to="/app/pgsharp/renovaciones" className={navClass}>
        Renovaciones
      </NavLink>
      <NavLink to="/app/settings" className={navClass}>
        Configuración
      </NavLink>
    </nav>
  );
}

function UserFooter({
  name,
  role,
  onLogout,
}: {
  name: string;
  role: string;
  onLogout: () => void;
}) {
  const initial = name.trim().charAt(0).toUpperCase() || '?';

  return (
    <div className="border-t border-border p-3">
      <div className="flex items-center gap-2.5 rounded-lg bg-surface-2 px-2.5 py-2">
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand font-display text-sm font-bold text-white"
          aria-hidden
        >
          {initial}
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-sm font-semibold text-fg">{name}</p>
          <p className="truncate text-[11px] uppercase tracking-wide text-fg-muted">
            {role}
          </p>
        </div>
        <Button
          variant="ghost"
          className="!rounded-md !px-2.5 !py-1 text-xs"
          onClick={onLogout}
        >
          Salir
        </Button>
      </div>
    </div>
  );
}

export function AdminShell() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);

  useAuthSocket(Boolean(user));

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
    <div className="flex min-h-screen bg-surface-2 text-fg">
      <aside className="flex w-[232px] shrink-0 flex-col border-r border-border bg-surface">
        <div className="px-4 py-5">
          <BrandMark />
        </div>
        <SidebarNav isAdmin={isAdmin} />
        <UserFooter
          name={user.name}
          role={user.role}
          onLogout={() => void logout()}
        />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between gap-4 border-b border-border bg-surface px-6">
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-semibold text-fg">
              {user.name} · {user.username}
            </p>
            <p className="text-[11px] uppercase tracking-wide text-fg-muted">
              {user.role}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {pending ? (
              <button
                type="button"
                title="Verificación de correo pendiente"
                onClick={() => void onResendVerification()}
                className="rounded-lg border border-amber-400/60 bg-amber-50 px-3 py-1.5 text-xs text-amber-950 dark:bg-amber-950/40 dark:text-amber-100"
              >
                Mensaje pendiente
              </button>
            ) : null}
            <Button
              variant="outlineBrand"
              className="!rounded-full !px-4 !py-1.5"
              onClick={toggleTheme}
              aria-pressed={theme === 'dark'}
            >
              {theme === 'dark' ? 'Claro' : 'Oscuro'}
            </Button>
            <Link
              className="text-sm text-fg-muted hover:text-fg"
              to="/change-password"
            >
              Cambiar contraseña
            </Link>
          </div>
        </header>

        <main className="flex-1 px-6 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
