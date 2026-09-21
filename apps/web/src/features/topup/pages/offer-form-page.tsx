import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button, TextField } from '../../../shared/ui';
import {
  useCreateTopUpOffer,
  useTopUpOffers,
  useTopUpSkus,
  useTopUpSuppliers,
  useUpdateTopUpOffer,
} from '../hooks/use-topup-queries';

type OfferFormPageProps = {
  mode: 'create' | 'edit';
};

export function TopUpOfferFormPage({ mode }: OfferFormPageProps) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data: skus = [] } = useTopUpSkus();
  const { data: suppliers = [] } = useTopUpSuppliers();
  const { data: offers = [] } = useTopUpOffers();
  const createMutation = useCreateTopUpOffer();
  const updateMutation = useUpdateTopUpOffer();
  const existing = offers.find((item) => item.id === id);

  const [skuId, setSkuId] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [costUsd, setCostUsd] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (existing) {
      setSkuId(existing.skuId);
      setSupplierId(existing.supplierId);
      setCostUsd(String(existing.costUsd));
    }
  }, [existing]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      if (mode === 'create') {
        await createMutation.mutateAsync({
          skuId,
          supplierId,
          costUsd: Number(costUsd),
        });
      } else if (id) {
        await updateMutation.mutateAsync({
          id,
          dto: { costUsd: Number(costUsd) },
        });
      }
      navigate('/app/topups/ofertas');
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo guardar la oferta'));
    }
  }

  const saving = createMutation.isPending || updateMutation.isPending;
  const activeSkus = skus.filter((sku) => sku.isActive);
  const activeSuppliers = suppliers.filter((supplier) => supplier.isActive);

  return (
    <div className="w-full min-w-0 max-w-full space-y-5">
      <div>
        <Link
          to="/app/topups/ofertas"
          className="text-sm font-medium text-brand hover:opacity-80"
        >
          ← Volver a ofertas
        </Link>
        <h1 className="mt-2 font-display text-[24px] font-semibold tracking-tight text-fg">
          {mode === 'create' ? 'Nueva oferta' : 'Editar oferta'}
        </h1>
      </div>
      <form
        onSubmit={(event) => void onSubmit(event)}
        className="mx-auto w-full max-w-3xl space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6"
      >
        <label className="block space-y-1">
          <span className="text-sm font-medium text-fg">SKU</span>
          <select
            className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm disabled:opacity-60"
            value={skuId}
            disabled={mode === 'edit'}
            onChange={(e) => setSkuId(e.target.value)}
            required
          >
            <option value="">Seleccionar</option>
            {activeSkus.map((sku) => (
              <option key={sku.id} value={sku.id}>
                {sku.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1">
          <span className="text-sm font-medium text-fg">Proveedor</span>
          <select
            className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm disabled:opacity-60"
            value={supplierId}
            disabled={mode === 'edit'}
            onChange={(e) => setSupplierId(e.target.value)}
            required
          >
            <option value="">Seleccionar</option>
            {activeSuppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </select>
        </label>
        <TextField
          label="Costo USD"
          type="number"
          step="0.01"
          min="0.01"
          value={costUsd}
          onChange={(e) => setCostUsd(e.target.value)}
          required
        />
        {error ? <p className="text-sm text-brand">{error}</p> : null}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate('/app/topups/ofertas')}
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
