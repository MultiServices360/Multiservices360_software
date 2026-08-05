import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ZodError } from 'zod';

import { firstZodErrorMessage } from '../../../shared/lib/zod-error';
import { fetchCurrentStaff, loginStaff } from '../api/auth-api';
import { useAuthStore } from '../store/auth-store';
import { AuthShell } from '../ui/auth-shell';
import { Field } from '../ui/field';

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
      navigate('/dashboard');
    } catch (err) {
      if (err instanceof ZodError) {
        setError(firstZodErrorMessage(err));
      } else {
        setError(
          err instanceof Error ? err.message : 'No se pudo iniciar sesión',
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell title="Iniciar sesión">
      <form className="space-y-4" onSubmit={onSubmit}>
        <Field
          label="Usuario"
          value={username}
          onChange={setUsername}
          autoComplete="username"
        />
        <Field
          label="Contraseña"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
        />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-60"
        >
          {loading ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
      <p className="mt-4 text-sm text-slate-600">
        <Link className="underline" to="/forgot-password">
          ¿Olvidaste tu contraseña?
        </Link>
      </p>
    </AuthShell>
  );
}
