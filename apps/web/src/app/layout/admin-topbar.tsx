import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { fetchGamingMetrics } from '../../features/pgsharp/api/pgsharp-api';
import { useThemeStore } from '../../shared/lib/theme-store';

function IconSearch({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="m16.5 16.5 4 4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconBell({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6.5 9.5a5.5 5.5 0 0 1 11 0c0 5 2 6.5 2 6.5H4.5S6.5 14.5 6.5 9.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M10 19a2 2 0 0 0 4 0"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconSun({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconMoon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M19 13.5A7.5 7.5 0 1 1 10.5 5 6 6 0 0 0 19 13.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconUser({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="9" r="3.25" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M5.5 19.5c1.2-3.2 3.6-4.8 6.5-4.8s5.3 1.6 6.5 4.8"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function crumbLabel(pathname: string): string {
  if (pathname === '/app' || pathname === '/app/') return 'Dashboard';
  if (pathname.startsWith('/app/finanzas')) return 'Finanzas & Caja';
  if (pathname.startsWith('/app/staff')) return 'Staff';
  if (pathname.startsWith('/app/pgsharp/correos')) return 'Correos Gmail';
  if (pathname.startsWith('/app/pgsharp/renovaciones')) return 'Renovaciones';
  if (pathname.startsWith('/app/pgsharp/buscar')) return 'Buscar';
  if (pathname.startsWith('/app/pgsharp')) return 'PGSharp';
  if (pathname.startsWith('/app/topups')) return 'Top-Ups';
  if (pathname.startsWith('/app/plataformas/herramientas')) return 'Herramientas';
  if (pathname.startsWith('/app/plataformas')) return 'Streaming';
  if (pathname.startsWith('/app/clientes')) return 'Clientes';
  if (pathname.startsWith('/app/settings')) return 'Configuración';
  return 'Admin';
}

type AdminTopBarProps = {
  userName: string;
  userRole: string;
  pendingEmail: boolean;
  onResendVerification: () => void;
};

export function AdminTopBar({
  userName,
  userRole,
  pendingEmail,
  onResendVerification,
}: AdminTopBarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);

  const searchId = useId();
  const notifyRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  const [search, setSearch] = useState('');
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [expiringSoon, setExpiringSoon] = useState(0);

  const page = crumbLabel(location.pathname);
  const notifyCount = expiringSoon + (pendingEmail ? 1 : 0);
  const initial = userName.trim().charAt(0).toUpperCase() || '?';

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const metrics = await fetchGamingMetrics();
        if (!cancelled) setExpiringSoon(metrics.accountsExpiringSoon);
      } catch {
        if (!cancelled) setExpiringSoon(0);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (window.matchMedia('(max-width: 1023px)').matches) {
          navigate('/app/pgsharp/buscar');
          return;
        }
        document.getElementById(searchId)?.focus();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchId, navigate]);

  useEffect(() => {
    if (!notifyOpen && !userOpen) return;
    function onDoc(e: MouseEvent) {
      const target = e.target as Node;
      if (notifyOpen && !notifyRef.current?.contains(target)) {
        setNotifyOpen(false);
      }
      if (userOpen && !userRef.current?.contains(target)) {
        setUserOpen(false);
      }
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [notifyOpen, userOpen]);

  function onSearchSubmit(e: FormEvent) {
    e.preventDefault();
    const q = search.trim();
    if (!q) {
      navigate('/app/pgsharp/buscar');
      return;
    }
    navigate(`/app/pgsharp/buscar?q=${encodeURIComponent(q)}`);
  }

  const iconBtn =
    'relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-fg-muted shadow-sm transition hover:border-brand/30 hover:text-brand sm:h-10 sm:w-10';

  return (
    <div className="flex min-w-0 max-w-full items-center gap-1.5 px-2.5 pt-4 sm:gap-2.5 sm:px-6 sm:pt-5 lg:gap-3 lg:px-8">
      <nav
        aria-label="Breadcrumb"
        className="min-w-0 flex-1 truncate text-[12px] text-fg-muted sm:text-[13px]"
      >
        <ol className="flex min-w-0 items-center gap-1.5">
          <li className="hidden min-[420px]:block">
            <Link to="/app" className="font-medium text-fg/80 hover:text-brand">
              MS360 Admin
            </Link>
          </li>
          <li aria-hidden className="hidden text-fg-muted/70 min-[420px]:block">
            /
          </li>
          <li className="truncate font-medium text-fg">{page}</li>
        </ol>
      </nav>

      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <form onSubmit={onSearchSubmit} className="relative hidden lg:block">
          <IconSearch className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-fg-muted" />
          <input
            id={searchId}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar"
            className="h-10 w-40 rounded-full border border-border bg-surface pr-14 pl-9 text-sm text-fg shadow-sm outline-none transition placeholder:text-fg-muted focus:border-brand/40 focus:ring-2 focus:ring-brand/15 xl:w-55"
          />
          <kbd className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded-md border border-border bg-sidebar px-1.5 py-0.5 font-mono text-[10px] text-fg-muted">
            ⌘K
          </kbd>
        </form>

        <button
          type="button"
          onClick={() => navigate('/app/pgsharp/buscar')}
          className={`${iconBtn} lg:hidden`}
          aria-label="Buscar"
        >
          <IconSearch className="h-4 w-4" />
        </button>
        <div className="relative" ref={notifyRef}>
          <button
            type="button"
            onClick={() => {
              setNotifyOpen((v) => !v);
              setUserOpen(false);
            }}
            className={iconBtn}
            aria-label="Notificaciones"
            aria-expanded={notifyOpen}
          >
            <IconBell className="size-4.5" />
            {notifyCount > 0 ? (
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-brand ring-2 ring-surface" />
            ) : null}
          </button>

          {notifyOpen ? (
            <div className="absolute right-0 z-30 mt-2 w-72 overflow-hidden rounded-xl border border-border bg-surface shadow-[0_16px_40px_rgba(40,10,10,0.12)]">
              <div className="border-b border-border px-3 py-2 text-xs font-semibold tracking-wide text-fg-muted uppercase">
                Notificaciones
              </div>
              <ul className="max-h-64 overflow-y-auto py-1 text-sm">
                {expiringSoon > 0 ? (
                  <li>
                    <Link
                      to="/app/pgsharp/renovaciones"
                      className="block px-3 py-2.5 hover:bg-brand-soft/50"
                      onClick={() => setNotifyOpen(false)}
                    >
                      <p className="font-medium text-fg">
                        {expiringSoon} KEY por vencer
                      </p>
                      <p className="text-xs text-fg-muted">
                        Revisá el tablero de renovaciones
                      </p>
                    </Link>
                  </li>
                ) : (
                  <li className="px-3 py-3 text-fg-muted">
                    Sin alertas de renovación
                  </li>
                )}
                {pendingEmail ? (
                  <li className="border-t border-border">
                    <button
                      type="button"
                      className="w-full px-3 py-2.5 text-left text-amber-800 hover:bg-amber-50 dark:text-amber-200 dark:hover:bg-amber-950/30"
                      onClick={() => {
                        setNotifyOpen(false);
                        onResendVerification();
                      }}
                    >
                      Verificá tu correo — reenviar mensaje
                    </button>
                  </li>
                ) : null}
              </ul>
            </div>
          ) : null}
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className={iconBtn}
          aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          aria-pressed={theme === 'dark'}
          title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
        >
          {theme === 'dark' ? (
            <IconSun className="size-4.5" />
          ) : (
            <IconMoon className="size-4.5" />
          )}
        </button>

        <div className="relative shrink-0" ref={userRef}>
          <button
            type="button"
            onClick={() => {
              setUserOpen((v) => !v);
              setNotifyOpen(false);
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-[12px] font-bold text-white shadow-sm ring-2 ring-surface transition hover:brightness-110 sm:h-10 sm:w-10 sm:text-[13px]"
            aria-label="Menú de usuario"
            aria-expanded={userOpen}
            aria-haspopup="menu"
          >
            {initial}
          </button>

          {userOpen ? (
            <div
              role="menu"
              className="absolute right-0 z-30 mt-2 w-56 overflow-hidden rounded-xl border border-border bg-surface shadow-[0_16px_40px_rgba(40,10,10,0.12)]"
            >
              <div className="border-b border-border px-3 py-2.5">
                <p className="truncate text-sm font-semibold text-fg">{userName}</p>
                <p className="truncate text-[11px] text-fg-muted">{userRole}</p>
              </div>
              <div className="py-1">
                <p className="px-3 pt-1.5 pb-1 text-[10px] font-semibold tracking-wide text-fg-muted uppercase">
                  Perfil
                </p>
                <button
                  type="button"
                  role="menuitem"
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-fg/70 hover:bg-brand-soft/50"
                  disabled
                  title="Próximamente"
                >
                  <IconUser className="h-4 w-4" />
                  Mi perfil
                  <span className="ml-auto text-[10px] text-fg-muted">Pronto</span>
                </button>
                <Link
                  role="menuitem"
                  to="/change-password"
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-fg hover:bg-brand-soft/50"
                  onClick={() => setUserOpen(false)}
                >
                  Cambiar contraseña
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
