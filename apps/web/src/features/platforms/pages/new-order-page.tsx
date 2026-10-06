import { FormEvent, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PLATFORM_DEFAULT_DURATION_DAYS,
  PLATFORM_SUPPLIER_KIND_LABELS,
  type CreatePlatformOrderDto,
} from '@ms360/shared';

import { CustomerPicker } from '../../customers/components/customer-picker';
import type { CustomerListItem } from '../../customers/api/customers-api';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button, TextField, WhatsappPhoneInput, inputBaseClass } from '../../../shared/ui';
import {
  useCreatePlatformOrder,
  usePlatformOffers,
  usePlatformSkus,
  usePlatformSuppliers,
} from '../hooks/use-platform-queries';
import {
  formatPlatformBs,
  platformBase,
  routeMenuToApi,
  todayInLaPaz,
  type PlatformRouteMenu,
} from '../lib/platform-menu';

export function NewPlatformOrderPage({ menu }: { menu: PlatformRouteMenu }) {
  const navigate = useNavigate();
  const apiMenu = routeMenuToApi(menu);
  const base = platformBase(menu);
  const {
    data: skus = [],
    isLoading: skusLoading,
    isError: skusError,
  } = usePlatformSkus(apiMenu);
  const { data: suppliers = [] } = usePlatformSuppliers();
  const { data: offers = [] } = usePlatformOffers();
  const createMutation = useCreatePlatformOrder();

  const activeSkus = skus.filter((sku) => sku.isActive);
  const activeSuppliers = suppliers.filter((supplier) => supplier.isActive);
  const [skuId, setSkuId] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [txn, setTxn] = useState('');
  const [startsAt, setStartsAt] = useState(todayInLaPaz);
  const [durationDays, setDurationDays] = useState(
    String(PLATFORM_DEFAULT_DURATION_DAYS),
  );
  const [costBs, setCostBs] = useState('');
  const [salePriceBs, setSalePriceBs] = useState('');
  const [customer, setCustomer] = useState<CustomerListItem | null>(null);
  const [whatsapp, setWhatsapp] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const selectedSku = activeSkus.find((sku) => sku.id === skuId);
  const reference = useMemo(
    () =>
      offers.find(
        (offer) =>
          offer.skuId === skuId &&
          offer.supplierId === supplierId &&
          offer.isActive,
      ),
    [offers, skuId, supplierId],
  );

  const costNum = Number(costBs);
  const saleNum = Number(salePriceBs);
  const profit = saleNum > 0 && costNum > 0 ? saleNum - costNum : 0;

  function onSkuChange(nextId: string) {
    setSkuId(nextId);
    const sku = activeSkus.find((item) => item.id === nextId);
    if (sku) {
      setDurationDays(String(sku.defaultDurationDays));
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const dto: CreatePlatformOrderDto = {
      skuId,
      supplierId,
      supplierTransactionRef: txn.trim(),
      startsAt,
      costBs: costNum,
      salePriceBs: saleNum,
    };
    const days = Number(durationDays);
    if (Number.isInteger(days) && days >= 1) {
      dto.durationDays = days;
    }
    if (customer) {
      dto.customerId = customer.id;
    }
    if (whatsapp.trim()) {
      dto.whatsapp = whatsapp.trim();
    }
    if (notes.trim()) {
      dto.notes = notes.trim();
    }
    try {
      await createMutation.mutateAsync(dto);
      navigate(base);
    } catch (submitError) {
      setError(getErrorMessage(submitError, 'No se pudo registrar la venta'));
    }
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl space-y-5">
      <Link to={base} className="text-sm text-fg-muted hover:text-fg">
        ← Volver a pedidos
      </Link>
      <div>
        <h1 className="font-display text-[24px] font-semibold tracking-tight text-fg">
          Nueva venta
        </h1>
        <p className="mt-1.5 text-sm text-fg-muted">
          Cargá el comprobante del proveedor. El número de transacción queda
          copiable para el reclamo.
        </p>
      </div>
      {skusLoading ? (
        <p className="text-sm text-fg-muted">Cargando…</p>
      ) : skusError ? (
        <p className="text-sm text-brand">No se pudo cargar el catálogo.</p>
      ) : activeSkus.length === 0 ? (
        <div className="space-y-3 rounded-2xl border border-border bg-surface p-4 sm:p-6">
          <p className="text-sm text-fg">
            Todavía no hay productos. Creá el primero en el catálogo y volvé a
            vender.
          </p>
          <Button onClick={() => navigate(`${base}/catalogo`)}>
            Ir al catálogo
          </Button>
        </div>
      ) : (
      <form
        onSubmit={(event) => void onSubmit(event)}
        className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6"
      >
        <label className="block space-y-1">
          <span className="text-sm font-medium text-fg">Producto</span>
          <select
            className={`${inputBaseClass} h-10 px-3`}
            value={skuId}
            onChange={(event) => onSkuChange(event.target.value)}
            required
          >
            <option value="">Elegí un producto</option>
            {activeSkus.map((sku) => (
              <option key={sku.id} value={sku.id}>
                {sku.name}
                {sku.screenCount ? ` · ${sku.screenCount} pantalla` : ''}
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
            {activeSuppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name} · {PLATFORM_SUPPLIER_KIND_LABELS[supplier.kind]}
              </option>
            ))}
          </select>
        </label>
        {reference ? (
          <p className="text-[12px] text-fg-muted">
            Costo de referencia:{' '}
            <span className="font-mono tabular-nums text-fg">
              {formatPlatformBs(reference.referenceCostBs)}
            </span>
            . El comprobante manda.
          </p>
        ) : null}
        <TextField
          label="Nro. transacción proveedor"
          value={txn}
          onChange={(event) => setTxn(event.target.value)}
          required
          autoComplete="off"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Fecha de inicio"
            type="date"
            value={startsAt}
            onChange={(event) => setStartsAt(event.target.value)}
            required
          />
          <TextField
            label="Duración (días)"
            type="number"
            min={1}
            value={durationDays}
            onChange={(event) => setDurationDays(event.target.value)}
            hint={
              selectedSku
                ? `Por defecto del producto: ${selectedSku.defaultDurationDays}`
                : 'Por defecto 30'
            }
            required
          />
          <TextField
            label="Precio de compra (Bs)"
            type="number"
            min={0.01}
            step="0.01"
            value={costBs}
            onChange={(event) => setCostBs(event.target.value)}
            required
          />
          <TextField
            label="Precio de venta (Bs)"
            type="number"
            min={0.01}
            step="0.01"
            value={salePriceBs}
            onChange={(event) => setSalePriceBs(event.target.value)}
            required
          />
        </div>
        <p className="font-mono text-sm tabular-nums text-fg">
          Ganancia {formatPlatformBs(profit)}
        </p>
        <CustomerPicker
          selected={customer}
          onSelect={setCustomer}
          onClear={() => setCustomer(null)}
        />
        <div className="space-y-1">
          <span className="text-sm font-medium text-fg">
            {customer ? 'WhatsApp (opcional si hay cliente)' : 'WhatsApp'}
          </span>
          <WhatsappPhoneInput value={whatsapp} onChange={setWhatsapp} />
        </div>
        <TextField
          label="Notas"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
        {error ? <p className="text-sm text-brand">{error}</p> : null}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending ? 'Guardando…' : 'Guardar venta'}
          </Button>
          <Button variant="secondary" onClick={() => navigate(base)}>
            Cancelar
          </Button>
        </div>
      </form>
      )}
    </div>
  );
}
