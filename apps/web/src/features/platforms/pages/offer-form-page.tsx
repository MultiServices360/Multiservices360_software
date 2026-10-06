import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button, TextField, inputBaseClass } from '../../../shared/ui';
import {
  useCreatePlatformOffer,
  usePlatformSkus,
  usePlatformSuppliers,
} from '../hooks/use-platform-queries';
import {
  platformBase,
  routeMenuToApi,
  type PlatformRouteMenu,
} from '../lib/platform-menu';

export function PlatformOfferFormPage({ menu }: { menu: PlatformRouteMenu }) {
  const navigate = useNavigate();
  const base = platformBase(menu);
  const apiMenu = routeMenuToApi(menu);
  const { data: skus = [] } = usePlatformSkus(apiMenu);
  const { data: suppliers = [] } = usePlatformSuppliers();
  const createMutation = useCreatePlatformOffer();
  const [skuId, setSkuId] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [referenceCostBs, setReferenceCostBs] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await createMutation.mutateAsync({
        skuId,
        supplierId,
        referenceCostBs: Number(referenceCostBs),
      });
      navigate(`${base}/catalogo`);
    } catch (submitError) {
      setError(getErrorMessage(submitError, 'No se pudo guardar la referencia'));
    }
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl space-y-5">
      <Link to={`${base}/catalogo`} className="text-sm text-fg-muted hover:text-fg">
        ← Volver al catálogo
      </Link>
      <div>
        <h1 className="font-display text-[24px] font-semibold tracking-tight text-fg">
          Costo de referencia
        </h1>
        <p className="mt-1.5 text-sm text-fg-muted">
          No bloquea la venta. El comprobante puede traer otro precio.
        </p>
      </div>
      <form
        onSubmit={(event) => void onSubmit(event)}
        className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6"
      >
        <label className="block space-y-1">
          <span className="text-sm font-medium text-fg">Producto</span>
          <select
            className={`${inputBaseClass} h-10 px-3`}
            value={skuId}
            onChange={(event) => setSkuId(event.target.value)}
            required
          >
            <option value="">Elegí un producto</option>
            {skus.map((sku) => (
              <option key={sku.id} value={sku.id}>
                {sku.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1">
          <span className="text-sm font-medium text-fg">Proveedor</span>
          <select
            className={`${inputBaseClass} h-10 px-3`}
            value={supplierId}
            onChange={(event) => setSupplierId(event.target.value)}
            required
          >
            <option value="">Elegí un proveedor</option>
            {suppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </select>
        </label>
        <TextField
          label="Costo de referencia (Bs)"
          type="number"
          min={0.01}
          step="0.01"
          value={referenceCostBs}
          onChange={(event) => setReferenceCostBs(event.target.value)}
          required
        />
        {error ? <p className="text-sm text-brand">{error}</p> : null}
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? 'Guardando…' : 'Guardar'}
        </Button>
      </form>
    </div>
  );
}
