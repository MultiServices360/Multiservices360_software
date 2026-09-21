import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  TOPUP_SKU_KIND_LABELS,
  TopUpSkuKindList,
  type TopUpSkuKind,
} from '@ms360/shared';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button, TextField } from '../../../shared/ui';
import {
  useCreateTopUpSku,
  useTopUpSkus,
  useUpdateTopUpSku,
} from '../hooks/use-topup-queries';

type SkuFormPageProps = {
  mode: 'create' | 'edit';
};

export function TopUpSkuFormPage({ mode }: SkuFormPageProps) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data: skus = [] } = useTopUpSkus();
  const createMutation = useCreateTopUpSku();
  const updateMutation = useUpdateTopUpSku();
  const existing = skus.find((sku) => sku.id === id);

  const [kind, setKind] = useState<TopUpSkuKind>('POKECOINS');
  const [name, setName] = useState('');
  const [baseUnits, setBaseUnits] = useState('100');
  const [bonusUnits, setBonusUnits] = useState('0');
  const [officialUsdHint, setOfficialUsdHint] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (existing) {
      setKind(existing.kind);
      setName(existing.name);
      setBaseUnits(String(existing.baseUnits));
      setBonusUnits(String(existing.bonusUnits));
      setOfficialUsdHint(
        existing.officialUsdHint != null ? String(existing.officialUsdHint) : '',
      );
    }
  }, [existing]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      if (mode === 'create') {
        const payload: {
          kind: TopUpSkuKind;
          name: string;
          baseUnits: number;
          bonusUnits: number;
          officialUsdHint?: number;
        } = {
          kind,
          name: name.trim(),
          baseUnits: Number(baseUnits),
          bonusUnits: Number(bonusUnits),
        };
        if (officialUsdHint.trim()) {
          payload.officialUsdHint = Number(officialUsdHint);
        }
        await createMutation.mutateAsync(payload);
      } else if (id) {
        const payload: {
          kind: TopUpSkuKind;
          name: string;
          baseUnits: number;
          bonusUnits: number;
          officialUsdHint?: number | null;
        } = {
          kind,
          name: name.trim(),
          baseUnits: Number(baseUnits),
          bonusUnits: Number(bonusUnits),
        };
        payload.officialUsdHint = officialUsdHint.trim()
          ? Number(officialUsdHint)
          : null;
        await updateMutation.mutateAsync({ id, dto: payload });
      }
      navigate('/app/topups/skus');
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo guardar el SKU'));
    }
  }

  const saving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="w-full min-w-0 max-w-full space-y-5">
      <div>
        <Link
          to="/app/topups/skus"
          className="text-sm font-medium text-brand hover:opacity-80"
        >
          ← Volver al catálogo
        </Link>
        <h1 className="mt-2 font-display text-[24px] font-semibold tracking-tight text-fg">
          {mode === 'create' ? 'Nuevo SKU' : 'Editar SKU'}
        </h1>
      </div>
      <form
        onSubmit={(event) => void onSubmit(event)}
        className="mx-auto w-full max-w-3xl space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6"
      >
        <label className="block space-y-1">
          <span className="text-sm font-medium text-fg">Tipo</span>
          <select
            className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm"
            value={kind}
            onChange={(e) => setKind(e.target.value as TopUpSkuKind)}
          >
            {TopUpSkuKindList.map((value) => (
              <option key={value} value={value}>
                {TOPUP_SKU_KIND_LABELS[value]}
              </option>
            ))}
          </select>
        </label>
        <TextField
          label="Nombre"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label="Unidades base"
            type="number"
            min="1"
            value={baseUnits}
            onChange={(e) => setBaseUnits(e.target.value)}
            required
          />
          <TextField
            label="Bonus"
            type="number"
            min="0"
            value={bonusUnits}
            onChange={(e) => setBonusUnits(e.target.value)}
          />
        </div>
        <TextField
          label="Precio shop oficial USD (opcional)"
          type="number"
          step="0.01"
          value={officialUsdHint}
          onChange={(e) => setOfficialUsdHint(e.target.value)}
        />
        {error ? <p className="text-sm text-brand">{error}</p> : null}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate('/app/topups/skus')}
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
