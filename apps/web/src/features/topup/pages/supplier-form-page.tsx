import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  TOPUP_SUPPLIER_KIND_LABELS,
  TOPUP_SUPPLIER_KINDS,
  TopUpSupplierKindList,
  type TopUpSupplierKind,
} from '@ms360/shared';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button, TextField } from '../../../shared/ui';
import {
  useCreateTopUpSupplier,
  useTopUpSuppliers,
  useUpdateTopUpSupplier,
} from '../hooks/use-topup-queries';

type SupplierFormPageProps = {
  mode: 'create' | 'edit';
};

export function TopUpSupplierFormPage({ mode }: SupplierFormPageProps) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data: suppliers = [] } = useTopUpSuppliers();
  const createMutation = useCreateTopUpSupplier();
  const updateMutation = useUpdateTopUpSupplier();
  const existing = suppliers.find((item) => item.id === id);

  const [name, setName] = useState('');
  const [kind, setKind] = useState<TopUpSupplierKind>(
    TOPUP_SUPPLIER_KINDS.MARKETPLACE,
  );
  const [regionCode, setRegionCode] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (existing) {
      setName(existing.name);
      setKind(existing.kind);
      setRegionCode(existing.regionCode ?? '');
      setNotes(existing.notes ?? '');
    }
  }, [existing]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      if (mode === 'create') {
        const payload: {
          name: string;
          kind: TopUpSupplierKind;
          regionCode?: string;
          notes?: string;
        } = { name: name.trim(), kind };
        if (regionCode.trim()) payload.regionCode = regionCode.trim();
        if (notes.trim()) payload.notes = notes.trim();
        await createMutation.mutateAsync(payload);
      } else if (id) {
        await updateMutation.mutateAsync({
          id,
          dto: {
            name: name.trim(),
            kind,
            regionCode: regionCode.trim() ? regionCode.trim() : null,
            notes: notes.trim() ? notes.trim() : null,
          },
        });
      }
      navigate('/app/topups/proveedores');
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo guardar el proveedor'));
    }
  }

  const saving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="w-full min-w-0 max-w-full space-y-5">
      <div>
        <Link
          to="/app/topups/proveedores"
          className="text-sm font-medium text-brand hover:opacity-80"
        >
          ← Volver a proveedores
        </Link>
        <h1 className="mt-2 font-display text-[24px] font-semibold tracking-tight text-fg">
          {mode === 'create' ? 'Nuevo proveedor' : 'Editar proveedor'}
        </h1>
      </div>
      <form
        onSubmit={(event) => void onSubmit(event)}
        className="mx-auto w-full max-w-3xl space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6"
      >
        <TextField
          label="Nombre"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <label className="block space-y-1">
          <span className="text-sm font-medium text-fg">Tipo</span>
          <select
            className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm"
            value={kind}
            onChange={(e) => setKind(e.target.value as TopUpSupplierKind)}
          >
            {TopUpSupplierKindList.map((value) => (
              <option key={value} value={value}>
                {TOPUP_SUPPLIER_KIND_LABELS[value]}
              </option>
            ))}
          </select>
        </label>
        <TextField
          label="Región (ID, IN, TR, BR…)"
          value={regionCode}
          onChange={(e) => setRegionCode(e.target.value)}
        />
        <TextField
          label="Notas"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        {error ? <p className="text-sm text-brand">{error}</p> : null}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate('/app/topups/proveedores')}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            Guardar
          </Button>
        </div>
      </form>
    </div>
  );
}
