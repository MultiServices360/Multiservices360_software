import { FormEvent, useState } from 'react';

import { getErrorMessage } from '../../../shared/lib/zod-client';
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
      setError(getErrorMessage(err, 'Error al solicitar reset'));
    }
  }

  return (
    <AuthShell title="Restablecer contraseña">
      {done ? (
        <div className="space-y-4 text-center">
          <p className="text-sm text-fg-muted">
            Si el correo existe en nuestro sistema, te enviamos un enlace seguro para restablecer tu contraseña.
          </p>
          <p className="text-xs text-fg-muted">
            Revisá tu bandeja de entrada o spam.
          </p>
          <div className="pt-2">
            <a
              href="/login"
              className="text-xs font-semibold text-brand hover:underline"
            >
              ← Volver al inicio de sesión
            </a>
          </div>
        </div>
      ) : (
        <form className="space-y-4" onSubmit={onSubmit}>
          <Field
            label="Correo electrónico"
            type="email"
            value={email}
            onChange={setEmail}
            placeholder="tu-correo@multiservices360.com"
            required
          />
          {error ? <p className="text-xs font-medium text-brand">{error}</p> : null}
          <button
            type="submit"
            className="w-full cursor-pointer rounded-xl bg-brand py-2.5 px-4 text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
          >
            Enviar enlace de recuperación
          </button>
          <div className="pt-1 text-center">
            <a
              href="/login"
              className="text-xs font-medium text-fg-muted hover:text-brand"
            >
              ← Volver al login
            </a>
          </div>
        </form>
      )}
    </AuthShell>
  );
}
