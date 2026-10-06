import { FormEvent, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PLATFORM_DEFAULT_DURATION_DAYS,
  PLATFORM_SUPPLIER_KIND_LABELS,
  PLATFORM_TRANSACTION_SOURCES,
  PLATFORM_TRANSACTION_SOURCE_LABELS,
  buildPersonalClaimCode,
  durationFromEndDate,
  endDateFromDuration,
  normalizeCustomerUsername,
  type CreatePlatformOrderDto,
  type PlatformTransactionSource,
} from '@ms360/shared';

import { CustomerPicker } from '../../customers/components/customer-picker';
import type { CustomerListItem } from '../../customers/api/customers-api';
import { useCreateCustomer } from '../../customers/hooks/use-customers-queries';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button, SegmentedControl, TextField, WhatsappPhoneInput, inputBaseClass } from '../../../shared/ui';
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

function hasSubscriberNumber(e164: string): boolean {
  return e164.replace(/\D/g, '').length > 4;
}

function InlineCustomerRegister({
  onCreated,
  onCancel,
}: {
  onCreated: (customer: CustomerListItem) => void;
  onCancel: () => void;
}) {
  const createCustomer = useCreateCustomer();
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const normalizedUsername = normalizeCustomerUsername(username);

  async function onSave() {
    setError(null);
    if (!hasSubscriberNumber(whatsapp)) {
      setError('Indicá el WhatsApp con el país y el número.');
      return;
    }
    try {
      const created = await createCustomer.mutateAsync({
        username,
        name: name.trim(),
        whatsapp,
      });
      onCreated(created);
    } catch (saveError) {
      setError(getErrorMessage(saveError, 'No se pudo registrar el cliente'));
    }
  }

  return (
    <div
      className="space-y-3 rounded-xl border border-border bg-surface-2 p-3"
      onKeyDown={(event) => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        void onSave();
      }}
    >
      <p className="text-sm font-medium text-fg">Nuevo cliente</p>
      <TextField
        label="Usuario"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
        placeholder="ej. juanperez"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        startAdornment={<span className="text-sm">@</span>}
        hint={
          normalizedUsername
            ? `Se guarda como @${normalizedUsername}`
            : '3 a 30 caracteres: letras, números, punto o guion bajo'
        }
      />
      <TextField
        label="Nombre"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Juan Pérez"
      />
      <label className="block space-y-1 text-sm">
        <span className="font-medium text-fg">WhatsApp</span>
        <WhatsappPhoneInput value={whatsapp} onChange={setWhatsapp} />
      </label>
      {error ? <p className="text-sm text-brand">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button
          className="px-2.5 py-1 text-xs"
          disabled={createCustomer.isPending}
          onClick={() => void onSave()}
        >
          {createCustomer.isPending ? 'Guardando…' : 'Guardar cliente'}
        </Button>
        <Button
          variant="secondary"
          className="px-2.5 py-1 text-xs"
          disabled={createCustomer.isPending}
          onClick={onCancel}
        >
          Cancelar
        </Button>
      </div>
    </div>
  );
}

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
  const [source, setSource] = useState<PlatformTransactionSource>(
    PLATFORM_TRANSACTION_SOURCES.PERSONAL,
  );
  const [codeTouched, setCodeTouched] = useState(false);
  const [txn, setTxn] = useState(() =>
    buildPersonalClaimCode({ startsAt: todayInLaPaz(), productName: 'PLAN' }),
  );
  const [startsAt, setStartsAt] = useState(todayInLaPaz);
  const [durationDays, setDurationDays] = useState(
    String(PLATFORM_DEFAULT_DURATION_DAYS),
  );
  const [endsAt, setEndsAt] = useState(() =>
    endDateFromDuration(todayInLaPaz(), PLATFORM_DEFAULT_DURATION_DAYS),
  );
  const [costBs, setCostBs] = useState('');
  const [salePriceBs, setSalePriceBs] = useState('');
  const [customer, setCustomer] = useState<CustomerListItem | null>(null);
  const [registerOpen, setRegisterOpen] = useState(false);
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
  const showWhatsappField = !customer?.whatsapp && !registerOpen;

  function selectCustomer(next: CustomerListItem) {
    setCustomer(next);
    setRegisterOpen(false);
    setWhatsapp('');
  }

  function fillPersonalCode(productName: string, start: string) {
    setTxn(buildPersonalClaimCode({ startsAt: start, productName }));
    setCodeTouched(false);
  }

  function onSkuChange(nextId: string) {
    setSkuId(nextId);
    const sku = activeSkus.find((item) => item.id === nextId);
    if (!sku) return;
    setDurationDays(String(sku.defaultDurationDays));
    if (/^\d{4}-\d{2}-\d{2}$/.test(startsAt)) {
      setEndsAt(endDateFromDuration(startsAt, sku.defaultDurationDays));
    }
    if (source === PLATFORM_TRANSACTION_SOURCES.PERSONAL && !codeTouched) {
      fillPersonalCode(sku.name, startsAt);
    }
  }

  function onSourceChange(next: PlatformTransactionSource) {
    setSource(next);
    if (next === PLATFORM_TRANSACTION_SOURCES.PERSONAL) {
      fillPersonalCode(selectedSku?.name ?? 'PLAN', startsAt);
      return;
    }
    setTxn('');
    setCodeTouched(false);
  }

  function onStartChange(value: string) {
    setStartsAt(value);
    const days = Number(durationDays);
    if (/^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isInteger(days) && days >= 1) {
      setEndsAt(endDateFromDuration(value, days));
    }
    if (
      source === PLATFORM_TRANSACTION_SOURCES.PERSONAL &&
      !codeTouched &&
      /^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
      fillPersonalCode(selectedSku?.name ?? 'PLAN', value);
    }
  }

  function onDurationChange(value: string) {
    setDurationDays(value);
    const days = Number(value);
    if (/^\d{4}-\d{2}-\d{2}$/.test(startsAt) && Number.isInteger(days) && days >= 1) {
      setEndsAt(endDateFromDuration(startsAt, days));
    }
  }

  function onEndChange(value: string) {
    setEndsAt(value);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startsAt) || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return;
    }
    const days = durationFromEndDate(startsAt, value);
    if (days >= 1) {
      setDurationDays(String(days));
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (registerOpen) return;
    setError(null);
    const days = durationFromEndDate(startsAt, endsAt);
    if (!Number.isInteger(days) || days < 1) {
      setError('La fecha final tiene que ser igual o posterior al inicio.');
      return;
    }
    const dto: CreatePlatformOrderDto = {
      skuId,
      supplierId,
      supplierTransactionRef: txn.trim(),
      transactionSource: source,
      startsAt,
      durationDays: days,
      costBs: costNum,
      salePriceBs: saleNum,
    };
    if (customer) {
      dto.customerId = customer.id;
    }
    if (showWhatsappField && hasSubscriberNumber(whatsapp)) {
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
          Si el proveedor te dio un número, usalo. Si no, queda un código propio
          para encontrar esta venta después.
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
        <div className="space-y-2">
          <span className="text-sm font-medium text-fg">Código de la venta</span>
          <SegmentedControl
            ariaLabel="Origen del código"
            size="sm"
            value={source}
            onChange={onSourceChange}
            options={[
              {
                value: PLATFORM_TRANSACTION_SOURCES.PERSONAL,
                label: PLATFORM_TRANSACTION_SOURCE_LABELS.PERSONAL,
              },
              {
                value: PLATFORM_TRANSACTION_SOURCES.SUPPLIER,
                label: PLATFORM_TRANSACTION_SOURCE_LABELS.SUPPLIER,
              },
            ]}
          />
          <TextField
            label={
              source === PLATFORM_TRANSACTION_SOURCES.PERSONAL
                ? 'Código propio'
                : 'Nro. transacción proveedor'
            }
            value={txn}
            onChange={(event) => {
              setCodeTouched(true);
              setTxn(event.target.value);
            }}
            hint={
              source === PLATFORM_TRANSACTION_SOURCES.PERSONAL
                ? 'Es tuyo, no del proveedor. Incluye la fecha y el producto. Podés editarlo o generar otro.'
                : 'El número del comprobante. Es el dato para reclamar si el acceso falla.'
            }
            required
            autoComplete="off"
          />
          {source === PLATFORM_TRANSACTION_SOURCES.PERSONAL ? (
            <Button
              variant="secondary"
              className="px-2.5 py-1 text-xs"
              onClick={() => fillPersonalCode(selectedSku?.name ?? 'PLAN', startsAt)}
            >
              Generar otro
            </Button>
          ) : null}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Fecha de inicio"
            type="date"
            value={startsAt}
            onChange={(event) => onStartChange(event.target.value)}
            required
          />
          <TextField
            label="Fecha final"
            type="date"
            value={endsAt}
            onChange={(event) => onEndChange(event.target.value)}
            required
          />
          <TextField
            className="sm:col-span-2"
            label="Duración (días)"
            type="number"
            min={1}
            value={durationDays}
            onChange={(event) => onDurationChange(event.target.value)}
            hint={
              selectedSku
                ? `El producto propone ${selectedSku.defaultDurationDays} días. 30 es un mes, 90 un trimestre, 365 un año. El día de inicio cuenta.`
                : '30 es un mes, 90 un trimestre, 365 un año. El día de inicio cuenta.'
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
          onSelect={selectCustomer}
          onClear={() => {
            setCustomer(null);
            setWhatsapp('');
          }}
        />
        {!customer && !registerOpen ? (
          <Button
            variant="secondary"
            className="px-2.5 py-1 text-xs"
            onClick={() => setRegisterOpen(true)}
          >
            Registrar cliente
          </Button>
        ) : null}
        {!customer && registerOpen ? (
          <InlineCustomerRegister
            onCreated={selectCustomer}
            onCancel={() => setRegisterOpen(false)}
          />
        ) : null}
        {showWhatsappField ? (
          <div className="space-y-1">
            <span className="text-sm font-medium text-fg">WhatsApp</span>
            <WhatsappPhoneInput value={whatsapp} onChange={setWhatsapp} />
            {!customer ? (
              <span className="block text-[12px] text-fg-muted">
                Si no lo registrás, este número alcanza para esta venta.
              </span>
            ) : null}
          </div>
        ) : null}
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
