import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  PLATFORM_SUPPLIER_KIND_LABELS,
  PLATFORM_SUPPLIER_KINDS,
  PlatformSupplierKindList,
  type PlatformSupplierKind,
} from '@ms360/shared';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button, TextField, inputBaseClass } from '../../../shared/ui';
import {
  useCreatePlatformSupplier,
  usePlatformSuppliers,
  useUpdatePlatformSupplier,
} from '../hooks/use-platform-queries';
import { platformBase, type PlatformRouteMenu } from '../lib/platform-menu';

export function PlatformSupplierFormPage({
  menu,
  mode,
}: {
  menu: PlatformRouteMenu;
  mode: 'create' | 'edit';
}) {
  const navigate = useNavigate();
  const { id = '' } = useParams();
  const base = platformBase(menu);
  const { data: suppliers = [] } = usePlatformSuppliers();
  const existing = suppliers.find((supplier) => supplier.id === id);
  const createMutation = useCreatePlatformSupplier();
  const updateMutation = useUpdatePlatformSupplier();
  const [name, setName] = useState('');
  const [kind, setKind] = useState<PlatformSupplierKind>(
    PLATFORM_SUPPLIER_KINDS.MARKETPLACE,
  );
  const [notes, setNotes] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!existing) return;
    setName(existing.name);
    setKind(existing.kind);
    setNotes(existing.notes ?? '');
    setIsActive(existing.isActive);
  }, [existing]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      if (mode === 'create') {
        await createMutation.mutateAsync({
          name: name.trim(),
          kind,
          ...(notes.trim() ? { notes: notes.trim() } : {}),
        });
      } else {
        await updateMutation.mutateAsync({
          id,
          dto: {
            name: name.trim(),
            kind,
            notes: notes.trim() ? notes.trim() : null,
            isActive,
          },
        });
      }
      navigate(`${base}/catalogo`);
    } catch (submitError) {
      setError(getErrorMessage(submitError, 'No se pudo guardar el proveedor'));
    }
  }

  const pending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl space-y-5">
      <Link to={`${base}/catalogo`} className="text-sm text-fg-muted hover:text-fg">
        ← Volver al catálogo
      </Link>
      <div>
        <h1 className="font-display text-[24px] font-semibold tracking-tight text-fg">
          {mode === 'create' ? 'Nuevo proveedor' : 'Editar proveedor'}
        </h1>
        <p className="mt-1.5 text-sm text-fg-muted">
          Compra directa usa el mismo formulario. El número de transacción pasa
          a ser el de tu propia compra.
        </p>
      </div>
      <form
        onSubmit={(event) => void onSubmit(event)}
        className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6"
      >
        <TextField
          label="Nombre"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
        <label className="block space-y-1">
          <span className="text-sm font-medium text-fg">Tipo</span>
          <select
            className={`${inputBaseClass} h-10 px-3`}
            value={kind}
            onChange={(event) =>
              setKind(event.target.value as PlatformSupplierKind)
            }
          >
            {PlatformSupplierKindList.map((item) => (
              <option key={item} value={item}>
                {PLATFORM_SUPPLIER_KIND_LABELS[item]}
              </option>
            ))}
          </select>
        </label>
        <TextField
          label="Notas"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
        {mode === 'edit' ? (
          <label className="flex items-center gap-2 text-sm text-fg">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
            />
            Activo
          </label>
        ) : null}
        {error ? <p className="text-sm text-brand">{error}</p> : null}
        <Button type="submit" disabled={pending}>
          {pending ? 'Guardando…' : 'Guardar'}
        </Button>
      </form>
    </div>
  );
}
