import { FormEvent, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ZodError } from 'zod';

import { firstZodErrorMessage } from '../../../shared/lib/zod-error';
import { resetPassword } from '../api/auth-api';
import { AuthShell } from '../ui/auth-shell';
import { Field } from '../ui/field';

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = useMemo(() => params.get('token') ?? '', [params]);
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await resetPassword({ token, newPassword });
      navigate('/login');
    } catch (err) {
      if (err instanceof ZodError) {
        setError(firstZodErrorMessage(err));
      } else {
        setError(
          err instanceof Error ? err.message : 'No se pudo restablecer',
        );
      }
    }
  }

  return (
    <AuthShell title="Nueva contraseña">
      <form className="space-y-4" onSubmit={onSubmit}>
        <Field
          label="Nueva contraseña"
          type="password"
          value={newPassword}
          onChange={setNewPassword}
          autoComplete="new-password"
        />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button
          type="submit"
          className="w-full rounded bg-slate-900 px-4 py-2 text-white"
        >
          Guardar
        </button>
      </form>
    </AuthShell>
  );
}
