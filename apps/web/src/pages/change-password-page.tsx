import { FormEvent, useState } from 'react';

import { apiFetch } from '../api/client';
import { AuthShell, Field } from './login-page';

export function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await apiFetch('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cambiar');
    }
  }

  return (
    <AuthShell title="Cambiar contraseña">
      {done ? (
        <p className="text-sm text-slate-700">
          Contraseña actualizada. Volvé a iniciar sesión si te cerró la sesión.
        </p>
      ) : (
        <form className="space-y-4" onSubmit={onSubmit}>
          <Field
            label="Contraseña actual"
            type="password"
            value={currentPassword}
            onChange={setCurrentPassword}
            autoComplete="current-password"
          />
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
      )}
    </AuthShell>
  );
}
