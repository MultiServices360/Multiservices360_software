import { FormEvent, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { USER_ROLES } from '@ms360/shared';

import { useAuthStore } from '../../auth/store/auth-store';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import { WhatsappPhoneInput } from '../../../shared/ui/whatsapp-phone-input';
import {
  createStaff,
  deactivateStaff,
  listStaff,
  requestStaffPasswordReset,
  updateStaff,
  type StaffMember,
} from '../api/staff-api';

type FormState = {
  username: string;
  email: string;
  whatsapp: string;
  name: string;
  lastName: string;
  country: string;
  role: 'ADMIN' | 'OPERATOR';
  isActive: boolean;
};

const emptyForm = (): FormState => ({
  username: '',
  email: '',
  whatsapp: '',
  name: '',
  lastName: '',
  country: 'ar',
  role: USER_ROLES.OPERATOR,
  isActive: true,
});

function toForm(member: StaffMember): FormState {
  return {
    username: member.username,
    email: member.email,
    whatsapp: member.whatsapp,
    name: member.name,
    lastName: member.lastName ?? '',
    country: member.country ?? 'ar',
    role: member.role === 'ADMIN' ? 'ADMIN' : 'OPERATOR',
    isActive: member.isActive,
  };
}

export function StaffPage() {
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'ADMIN';
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);

  async function reload() {
    setLoading(true);
    setError(null);
    try {
      setStaff(await listStaff());
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo cargar el listado de staff'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!isAdmin) return;
    void reload();
  }, [isAdmin]);

  if (!isAdmin) {
    return <Navigate to="/app" replace />;
  }

  function startCreate() {
    setEditingId(null);
    setForm(emptyForm());
    setMessage(null);
    setError(null);
  }

  function startEdit(member: StaffMember) {
    setEditingId(member.id);
    setForm(toForm(member));
    setMessage(null);
    setError(null);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    const payload = {
      username: form.username,
      email: form.email,
      whatsapp: form.whatsapp,
      name: form.name,
      lastName: form.lastName || undefined,
      country: form.country,
      role: form.role,
      isActive: form.isActive,
    };

    try {
      if (editingId) {
        await updateStaff(editingId, payload);
        setMessage('Staff actualizado.');
      } else {
        await createStaff(payload);
        setMessage('Staff creado. Se envió el correo de verificación.');
        setForm(emptyForm());
      }
      await reload();
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo guardar el staff'));
    } finally {
      setSaving(false);
    }
  }

  async function onDeactivate(id: string) {
    if (!window.confirm('¿Desactivar este miembro del staff?')) return;
    setError(null);
    try {
      await deactivateStaff(id);
      setMessage('Staff desactivado.');
      if (editingId === id) startCreate();
      await reload();
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo desactivar'));
    }
  }

  async function onRequestReset(id: string) {
    setError(null);
    try {
      await requestStaffPasswordReset(id);
      setMessage('Se encoló el correo de restablecimiento.');
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo pedir el reset'));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-fg">
            Staff
          </h1>
          <p className="mt-1 text-sm text-fg-muted">
            Crear, editar, desactivar y pedir reset de contraseña.
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="rounded-lg bg-brand px-3 py-2 text-sm font-medium text-white"
        >
          + Nuevo miembro
        </button>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {message ? <p className="text-sm text-emerald-700">{message}</p> : null}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="overflow-hidden rounded border border-slate-200 bg-white">
          {loading ? (
            <p className="p-4 text-sm text-slate-600">Cargando…</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-3 py-2 font-medium">Usuario</th>
                    <th className="px-3 py-2 font-medium">Rol</th>
                    <th className="px-3 py-2 font-medium">Estado</th>
                    <th className="px-3 py-2 font-medium">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {staff.map((member) => (
                    <tr
                      key={member.id}
                      className="border-b border-slate-100 last:border-0"
                    >
                      <td className="px-3 py-2">
                        <div className="font-medium">{member.username}</div>
                        <div className="text-xs text-slate-500">
                          {member.email}
                        </div>
                      </td>
                      <td className="px-3 py-2">{member.role}</td>
                      <td className="px-3 py-2">
                        {member.isActive ? (
                          <span className="text-emerald-700">Activo</span>
                        ) : (
                          <span className="text-slate-500">Inactivo</span>
                        )}
                        {!member.isEmailVerified ? (
                          <div className="text-xs text-amber-700">
                            Mail pendiente
                          </div>
                        ) : null}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="underline"
                            onClick={() => startEdit(member)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="underline"
                            onClick={() => void onRequestReset(member.id)}
                          >
                            Reset
                          </button>
                          {member.isActive ? (
                            <button
                              type="button"
                              className="text-red-700 underline"
                              onClick={() => void onDeactivate(member.id)}
                            >
                              Desactivar
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded border border-slate-200 bg-white p-4">
          <h2 className="text-lg font-semibold">
            {editingId ? 'Editar staff' : 'Crear staff'}
          </h2>
          <form className="mt-4 space-y-3" onSubmit={(e) => void onSubmit(e)}>
            {(
              [
                ['username', 'Usuario'],
                ['email', 'Correo'],
                ['name', 'Nombre'],
                ['lastName', 'Apellido'],
                ['country', 'País'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="block space-y-1 text-sm">
                <span className="font-medium text-slate-700">{label}</span>
                <input
                  className="w-full rounded border border-slate-300 px-3 py-2"
                  value={form[key]}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                />
              </label>
            ))}

            <label className="block space-y-1 text-sm">
              <span className="font-medium text-slate-700">WhatsApp</span>
              <WhatsappPhoneInput
                value={form.whatsapp}
                onChange={(whatsapp) =>
                  setForm((prev) => ({ ...prev, whatsapp }))
                }
              />
              <span className="text-xs text-slate-500">
                Elegí el país y anotá solo el número. Se guarda en formato
                internacional.
              </span>
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-medium text-slate-700">Rol</span>
              <select
                className="w-full rounded border border-slate-300 px-3 py-2"
                value={form.role}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    role: e.target.value as FormState['role'],
                  }))
                }
              >
                <option value={USER_ROLES.OPERATOR}>OPERATOR</option>
                <option value={USER_ROLES.ADMIN}>ADMIN</option>
              </select>
            </label>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, isActive: e.target.checked }))
                }
              />
              Activo
            </label>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-60"
            >
              {saving ? 'Guardando…' : editingId ? 'Guardar cambios' : 'Crear'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
