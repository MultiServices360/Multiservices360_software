import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ZodError } from 'zod';

import { firstZodErrorMessage } from '../../../shared/lib/zod-error';
import { logoutStaff, resendVerification } from '../api/auth-api';
import { useAuthSocket } from '../hooks/use-auth-socket';
import { useAuthStore } from '../store/auth-store';

export function DashboardPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [resendMsg, setResendMsg] = useState<string | null>(null);

  useAuthSocket(Boolean(user));

  async function logout() {
    await logoutStaff();
    setUser(null);
    navigate('/login');
  }

  async function onResendVerification() {
    if (!user?.email) return;
    setResendMsg(null);
    try {
      await resendVerification({ email: user.email });
      setResendMsg('Si el correo aplica, reenviamos la verificación.');
    } catch (err) {
      if (err instanceof ZodError) {
        setResendMsg(firstZodErrorMessage(err));
      } else {
        setResendMsg(
          err instanceof Error ? err.message : 'Error al reenviar',
        );
      }
    }
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16">
        <p>No hay sesión.</p>
        <Link className="underline" to="/login">
          Ir al login
        </Link>
      </main>
    );
  }

  const pending = !user.isEmailVerified;

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <header className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Panel</h1>
          <p className="text-sm text-slate-600">
            {user.username} · {user.role}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {pending ? (
            <button
              type="button"
              title="Verificación de correo pendiente"
              onClick={onResendVerification}
              className="relative rounded-full border border-amber-400 bg-amber-50 px-3 py-2 text-sm text-amber-900"
            >
              Mensaje pendiente
            </button>
          ) : null}
          <Link className="text-sm underline" to="/change-password">
            Cambiar contraseña
          </Link>
          <button
            type="button"
            onClick={logout}
            className="rounded bg-slate-900 px-3 py-2 text-sm text-white"
          >
            Salir
          </button>
        </div>
      </header>

      {pending ? (
        <div className="rounded border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          Tu correo todavía no está verificado. Revisá tu bandeja o hacé click
          en &quot;Mensaje pendiente&quot; para reenviar el enlace.
        </div>
      ) : (
        <div className="rounded border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
          Correo verificado. Listo para operar.
        </div>
      )}

      {resendMsg ? (
        <p className="mt-4 text-sm text-slate-600">{resendMsg}</p>
      ) : null}
    </main>
  );
}
