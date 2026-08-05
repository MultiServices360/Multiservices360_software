import { FormEvent, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ZodError } from 'zod';

import { firstZodErrorMessage } from '../../../shared/lib/zod-error';
import { verifyEmail } from '../api/auth-api';
import { AuthShell } from '../ui/auth-shell';
import { Field } from '../ui/field';

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = useMemo(() => params.get('token') ?? '', [params]);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await verifyEmail({ token, password });
      navigate('/login');
    } catch (err) {
      if (err instanceof ZodError) {
        setError(firstZodErrorMessage(err));
      } else {
        setError(err instanceof Error ? err.message : 'No se pudo verificar');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell title="Activá tu cuenta">
      <p className="mb-4 text-sm text-slate-600">
        Elegí una contraseña segura para terminar la verificación.
      </p>
      <form className="space-y-4" onSubmit={onSubmit}>
        <Field
          label="Nueva contraseña"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
        />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-60"
        >
          {loading ? 'Guardando…' : 'Verificar y guardar'}
        </button>
      </form>
    </AuthShell>
  );
}
