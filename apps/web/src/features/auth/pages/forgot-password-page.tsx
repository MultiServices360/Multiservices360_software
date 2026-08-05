import { FormEvent, useState } from 'react';
import { ZodError } from 'zod';

import { firstZodErrorMessage } from '../../../shared/lib/zod-error';
import { requestPasswordReset } from '../api/auth-api';
import { AuthShell } from '../ui/auth-shell';
import { Field } from '../ui/field';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await requestPasswordReset({ email });
      setDone(true);
    } catch (err) {
      if (err instanceof ZodError) {
        setError(firstZodErrorMessage(err));
      } else {
        setError(
          err instanceof Error ? err.message : 'Error al solicitar reset',
        );
      }
    }
  }

  return (
    <AuthShell title="Restablecer contraseña">
      {done ? (
        <p className="text-sm text-slate-700">
          Si el correo existe, te enviamos un enlace para restablecer la
          contraseña.
        </p>
      ) : (
        <form className="space-y-4" onSubmit={onSubmit}>
          <Field label="Correo" value={email} onChange={setEmail} />
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <button
            type="submit"
            className="w-full rounded bg-slate-900 px-4 py-2 text-white"
          >
            Enviar enlace
          </button>
        </form>
      )}
    </AuthShell>
  );
}
