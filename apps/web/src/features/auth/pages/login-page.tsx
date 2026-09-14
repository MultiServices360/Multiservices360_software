import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { fetchCurrentStaff, loginStaff } from '../api/auth-api';
import { useAuthStore } from '../store/auth-store';
import { AuthShell } from '../ui/auth-shell';
import { Field } from '../ui/field';

function UserIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.5-7 8-7s8 3 8 7" />
    </svg>
  );
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function SpinnerIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  );
}

function AlertIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await loginStaff({ username, password });
      const user = await fetchCurrentStaff();
      setUser(user);
      navigate('/app');
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo iniciar sesión'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Iniciar Sesión"
      subtitle="Ingresá tus credenciales autorizadas de staff"
    >
      <form className="space-y-4.5" onSubmit={onSubmit}>
        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-brand/30 bg-brand-soft/60 p-3 text-xs text-brand"
          >
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="font-medium leading-relaxed">{error}</span>
          </div>
        ) : null}

        <Field
          label="Usuario"
          value={username}
          onChange={setUsername}
          autoComplete="username"
          placeholder="ej. admin o tu usuario"
          required
          startIcon={<UserIcon className="h-4 w-4" />}
        />

        <div>
          <Field
            label="Contraseña"
            type="password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            placeholder="••••••••"
            required
            startIcon={<LockIcon className="h-4 w-4" />}
          />
          <div className="mt-1.5 flex justify-end">
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-fg-muted transition-colors hover:text-brand"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={[
            'mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand py-2.5 px-4',
            'text-sm font-semibold tracking-wide text-white shadow-sm transition-all duration-150',
            'hover:brightness-110 active:scale-[0.99]',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
            'disabled:cursor-not-allowed disabled:opacity-60 disabled:brightness-100',
          ].join(' ')}
        >
          {loading ? (
            <>
              <SpinnerIcon className="h-4 w-4 animate-spin" />
              <span>Verificando…</span>
            </>
          ) : (
            <span>Ingresar al Sistema</span>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
