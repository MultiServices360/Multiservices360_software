import { FormEvent, useEffect, useState } from 'react';
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { USER_ROLES } from '@ms360/shared';

import { useAuthStore } from '../../auth/store/auth-store';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import { readReturnTo } from '../../../shared/hooks/use-listing-search-params';
import { Button, CountrySelect, TextField, WhatsappPhoneInput } from '../../../shared/ui';
import type { StaffMember } from '../api/staff-api';
import {
  useCreateStaff,
  useStaff,
  useUpdateStaff,
} from '../hooks/use-staff-queries';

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
  country: 'bo',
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
    country: member.country ?? 'bo',
    role: member.role === 'ADMIN' ? 'ADMIN' : 'OPERATOR',
    isActive: member.isActive,
  };
}

type StaffFormPageProps = {
  mode: 'create' | 'edit';
};

export function StaffFormPage({ mode }: StaffFormPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = readReturnTo(location.state, '/app/staff');
  const { id } = useParams<{ id: string }>();
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'ADMIN';

  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);

  const {
    data: member,
    isLoading,
    error: loadError,
  } = useStaff(id, mode === 'edit' && isAdmin);
  const createMutation = useCreateStaff();
  const updateMutation = useUpdateStaff();

  const saving = createMutation.isPending || updateMutation.isPending;
  const loading = mode === 'edit' && isLoading;

  useEffect(() => {
    if (member) {
      setForm(toForm(member));
    }
  }, [member]);

  if (!isAdmin) {
    return <Navigate to="/app" replace />;
  }

  const loadErrorMessage =
    loadError && mode === 'edit'
      ? getErrorMessage(loadError, 'No se pudo cargar el miembro')
      : null;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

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
      if (mode === 'edit' && id) {
        await updateMutation.mutateAsync({ id, dto: payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      navigate(returnTo);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo guardar el staff'));
    }
  }

  const title = mode === 'edit' ? 'Editar miembro' : 'Nuevo miembro';
  const subtitle =
    mode === 'edit'
      ? 'Actualizá los datos del staff. La contraseña se gestiona por separado.'
      : 'Completá el perfil. Se enviará el correo de verificación al crear.';

  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl space-y-6">
      <div>
        <Link
          to={returnTo}
          className="text-sm font-medium text-brand transition hover:opacity-80"
        >
          ← Volver a Staff
        </Link>
        <h1 className="mt-2 font-display text-[1.75rem] font-semibold tracking-tight text-fg sm:text-[2rem]">
          {title}
        </h1>
        <p className="mt-1.5 text-sm text-fg-muted">{subtitle}</p>
      </div>

      {loading ? (
        <p className="text-sm text-fg-muted">Cargando…</p>
      ) : (
        <form
          onSubmit={(e) => void onSubmit(e)}
          className="rounded-2xl border border-border/80 bg-surface p-4 shadow-[0_8px_28px_rgba(40,10,10,0.06)] sm:p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Usuario"
              value={form.username}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, username: e.target.value }))
              }
              required
              autoComplete="username"
            />
            <TextField
              label="Correo"
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, email: e.target.value }))
              }
              required
              autoComplete="email"
            />
            <TextField
              label="Nombre"
              value={form.name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, name: e.target.value }))
              }
              required
              autoComplete="given-name"
            />
            <TextField
              label="Apellido"
              value={form.lastName}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, lastName: e.target.value }))
              }
              autoComplete="family-name"
            />
            <CountrySelect
              label="País"
              value={form.country}
              onChange={(country) =>
                setForm((prev) => ({ ...prev, country }))
              }
            />
            <label className="block space-y-1 text-sm">
              <span className="font-medium text-fg">Rol</span>
              <select
                className="h-10 w-full cursor-pointer rounded-xl border border-border bg-surface px-3 text-sm outline-none transition focus:border-brand/40 focus:ring-2 focus:ring-brand/15"
                value={form.role}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    role: e.target.value as FormState['role'],
                  }))
                }
              >
                <option value={USER_ROLES.OPERATOR}>Operador</option>
                <option value={USER_ROLES.ADMIN}>Super Admin</option>
              </select>
            </label>
          </div>

          <div className="mt-4 space-y-4">
            <label className="block space-y-1 text-sm">
              <span className="font-medium text-fg">WhatsApp</span>
              <WhatsappPhoneInput
                value={form.whatsapp}
                onChange={(whatsapp) =>
                  setForm((prev) => ({ ...prev, whatsapp }))
                }
              />
            </label>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-fg">
              <input
                type="checkbox"
                className="cursor-pointer accent-(--brand)"
                checked={form.isActive}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    isActive: e.target.checked,
                  }))
                }
              />
              Miembro activo
            </label>
          </div>

          {loadErrorMessage ? (
            <p className="mt-4 text-sm text-brand">{loadErrorMessage}</p>
          ) : null}
          {error ? <p className="mt-4 text-sm text-brand">{error}</p> : null}

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="ghost"
              onClick={() => navigate('/app/staff')}
              className="rounded-xl"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={saving}
              className="rounded-xl px-5 shadow-[0_8px_20px_rgba(235,3,9,0.22)]"
            >
              {saving
                ? 'Guardando…'
                : mode === 'edit'
                  ? 'Guardar cambios'
                  : 'Crear miembro'}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
