import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';

import { logoutStaff, resendVerification } from '../../features/auth/api/auth-api';
import { useAuthSocket } from '../../features/auth/hooks/use-auth-socket';
import { useAuthStore } from '../../features/auth/store/auth-store';

const navClass = ({ isActive }: { isActive: boolean }) =>
  [
    'block rounded px-3 py-2 text-sm',
    isActive
      ? 'bg-slate-900 text-white'
      : 'text-slate-700 hover:bg-slate-200',
  ].join(' ');

export function AdminShell() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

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
      // silent — user can retry from home banner
    }
  }

  if (!user) return null;

  const pending = !user.isEmailVerified;
  const isAdmin = user.role === 'ADMIN';

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900">
      <aside className="flex w-56 flex-col border-r border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-4 py-5">
          <Link to="/app" className="text-sm font-semibold tracking-tight">
            Multiservices360
          </Link>
          <p className="mt-1 text-xs text-slate-500">Panel operativo</p>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-3">
          <NavLink to="/app" end className={navClass}>
            Inicio
          </NavLink>
          {isAdmin ? (
            <NavLink to="/app/staff" className={navClass}>
              Staff
            </NavLink>
          ) : null}
          <NavLink to="/app/pgsharp" className={navClass}>
            PGSharp
          </NavLink>
          <NavLink to="/app/pgsharp/renovaciones" className={navClass}>
            Renovaciones
          </NavLink>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">
              {user.name} · {user.username}
            </p>
            <p className="text-xs text-slate-500">{user.role}</p>
          </div>
          <div className="flex items-center gap-3">
            {pending ? (
              <button
                type="button"
                title="Verificación de correo pendiente"
                onClick={() => void onResendVerification()}
                className="rounded border border-amber-400 bg-amber-50 px-3 py-1.5 text-xs text-amber-900"
              >
                Mensaje pendiente
              </button>
            ) : null}
            <Link
              className="text-sm text-slate-600 underline"
              to="/change-password"
            >
              Cambiar contraseña
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="rounded bg-slate-900 px-3 py-1.5 text-sm text-white"
            >
              Salir
            </button>
          </div>
        </header>

        <main className="flex-1 px-6 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
