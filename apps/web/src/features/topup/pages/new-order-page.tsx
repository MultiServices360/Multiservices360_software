import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  computeTopUpCostBs,
  computeTopUpCostPerUnit,
  createTopUpOrderSchema,
  TOPUP_SKU_KIND_LABELS,
  TOPUP_SUPPLIER_KIND_LABELS,
} from '@ms360/shared';

import { CustomerPicker } from '../../customers/components/customer-picker';
import type { CustomerListItem } from '../../customers/api/customers-api';
import { formatBs } from '../../dashboard/lib/dashboard-metrics';
import { useAppSettings } from '../../settings/hooks/use-app-settings';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button, TextField, WhatsappPhoneInput } from '../../../shared/ui';
import { listTopUpOrders } from '../api/topup-api';
import { TopUpSectionNav } from '../components/topup-section-nav';
import {
  useCreateTopUpOrder,
  useTopUpOffers,
  useTopUpSkus,
  useTopUpSuppliers,
} from '../hooks/use-topup-queries';

function formatUsd(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

export function NewTopUpOrderPage() {
  const navigate = useNavigate();
  const { data: settings } = useAppSettings();
  const { data: skus = [] } = useTopUpSkus();
  const { data: offers = [] } = useTopUpOffers();
  const { data: suppliers = [] } = useTopUpSuppliers();
  const createMutation = useCreateTopUpOrder();

  const activeSkus = skus.filter((sku) => sku.isActive);
  const activeSuppliers = suppliers.filter((supplier) => supplier.isActive);
  const [skuId, setSkuId] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [costUsd, setCostUsd] = useState('');
  const [fxRateBs, setFxRateBs] = useState('');
  const [salePriceBs, setSalePriceBs] = useState('');
  const [paid, setPaid] = useState(false);
  const [delivered, setDelivered] = useState(false);
  const [customer, setCustomer] = useState<CustomerListItem | null>(null);
  const [whatsapp, setWhatsapp] = useState('');
  const [trainerNickname, setTrainerNickname] = useState('');
  const [ptcUsername, setPtcUsername] = useState('');
  const [paymentLabel, setPaymentLabel] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (settings && fxRateBs === '' && settings.usdBolivianoRate > 0) {
      setFxRateBs(String(settings.usdBolivianoRate));
    }
  }, [settings, fxRateBs]);

  const skuOffers = useMemo(
    () =>
      offers
        .filter((offer) => offer.skuId === skuId && offer.isActive)
        .sort((a, b) => a.costUsd - b.costUsd),
    [offers, skuId],
  );

  useEffect(() => {
    const cheapest = skuOffers[0];
    if (!cheapest) {
      setCostUsd('');
      return;
    }
    setSupplierId(cheapest.supplierId);
    setCostUsd(String(cheapest.costUsd));
  }, [skuOffers]);

  const selectedSku = activeSkus.find((sku) => sku.id === skuId);
  const costUsdNum = Number(costUsd);
  const fxNum = Number(fxRateBs);
  const saleNum = Number(salePriceBs);
  const costBs =
    costUsdNum > 0 && fxNum > 0 ? computeTopUpCostBs(costUsdNum, fxNum) : 0;
  const profit = saleNum > 0 ? saleNum - costBs : 0;
  const perUnit =
    selectedSku && costUsdNum > 0
      ? computeTopUpCostPerUnit(
          costUsdNum,
          selectedSku.baseUnits,
          selectedSku.bonusUnits,
        )
      : null;

  async function selectCustomer(next: CustomerListItem) {
    setCustomer(next);
    const phone = next.whatsapp ?? '';
    setWhatsapp(phone);
    if (!phone) {
      setTrainerNickname('');
      setPtcUsername('');
      return;
    }
    try {
      const page = await listTopUpOrders({ page: 1, pageSize: 8, q: phone });
      const digits = phone.replace(/\D/g, '');
      const previous = page.items.find(
        (order) => order.customerWhatsapp.replace(/\D/g, '') === digits,
      );
      setTrainerNickname(previous?.trainerNickname ?? '');
      setPtcUsername(previous?.ptcUsername ?? '');
    } catch {
      setTrainerNickname('');
      setPtcUsername('');
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const payload: Record<string, unknown> = {
      skuId,
      supplierId,
      customerWhatsapp: whatsapp,
      costUsd: costUsdNum,
      fxRateBs: fxNum,
      salePriceBs: saleNum,
      paid,
      delivered,
    };
    if (trainerNickname.trim()) payload.trainerNickname = trainerNickname.trim();
    if (ptcUsername.trim()) payload.ptcUsername = ptcUsername.trim();
    if (paymentLabel.trim()) payload.paymentLabel = paymentLabel.trim();
    if (notes.trim()) payload.notes = notes.trim();
    if (customer) payload.customerId = customer.id;

    const parsed = createTopUpOrderSchema.safeParse(payload);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Revisá los datos');
      return;
    }

    try {
      await createMutation.mutateAsync(parsed.data);
      navigate('/app/topups');
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo registrar la venta'));
    }
  }

  return (
    <div className="w-full min-w-0 max-w-full space-y-5">
      <div>
        <Link
          to="/app/topups"
          className="text-sm font-medium text-brand hover:opacity-80"
        >
          ← Volver a pedidos
        </Link>
        <h1 className="mt-2 font-display text-[24px] leading-none font-semibold tracking-tight text-fg sm:text-[28px]">
          Nueva venta Top-Up
        </h1>
        <p className="mt-1.5 text-sm text-fg-muted">
          Anotá el pedido. El cobro entra a caja solo si ya te pagó. Las
          monedas se marcan aparte. No guardamos la contraseña.
        </p>
      </div>

      <TopUpSectionNav mode="sales" />

      <form
        onSubmit={(event) => void onSubmit(event)}
        className="mx-auto w-full max-w-3xl space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6"
      >
        <label className="block space-y-1">
          <span className="text-sm font-medium text-fg">Producto</span>
          <select
            className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm text-fg"
            value={skuId}
            onChange={(e) => setSkuId(e.target.value)}
            required
          >
            <option value="">Seleccionar producto</option>
            {activeSkus.map((sku) => (
              <option key={sku.id} value={sku.id}>
                {sku.name} · {TOPUP_SKU_KIND_LABELS[sku.kind]}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-fg">Proveedor</span>
          <select
            className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm text-fg"
            value={supplierId}
            onChange={(e) => {
              const next = e.target.value;
              setSupplierId(next);
              const offer = skuOffers.find((item) => item.supplierId === next);
              setCostUsd(offer ? String(offer.costUsd) : '');
            }}
            required
          >
            <option value="">Seleccionar proveedor</option>
            {activeSuppliers.map((supplier) => {
              const offer = skuOffers.find(
                (item) => item.supplierId === supplier.id,
              );
              return (
                <option key={supplier.id} value={supplier.id}>
                  {supplier.name} (
                  {TOPUP_SUPPLIER_KIND_LABELS[supplier.kind]})
                  {offer ? ` · ${formatUsd(offer.costUsd)}` : ''}
                  {offer && offer === skuOffers[0] ? ' · más barato' : ''}
                </option>
              );
            })}
          </select>
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label="Costo USD"
            type="number"
            step="0.01"
            min="0.01"
            value={costUsd}
            onChange={(e) => setCostUsd(e.target.value)}
            {...(skuId && skuOffers.length === 0
              ? {
                  hint: 'Este producto no tiene precio cargado. Escribilo a mano.',
                }
              : {})}
            required
          />
          <TextField
            label="Tipo de cambio (Bs por USD)"
            type="number"
            step="0.01"
            min="0.01"
            value={fxRateBs}
            onChange={(e) => setFxRateBs(e.target.value)}
            hint="Sale de Configuración; podés cambiarlo si el dólar ya se movió."
            required
          />
          <TextField
            label="Precio de venta (Bs)"
            type="number"
            step="0.01"
            min="0.01"
            value={salePriceBs}
            onChange={(e) => setSalePriceBs(e.target.value)}
            required
          />
          <TextField
            label="Tarjeta / medio (opcional)"
            value={paymentLabel}
            onChange={(e) => setPaymentLabel(e.target.value)}
            placeholder="Tarjeta 1"
            hint="Con qué tarjeta pagaste al proveedor. No es cómo te pagó el cliente."
          />
        </div>

        <div className="rounded-xl border border-border bg-[color-mix(in_srgb,var(--brand)_6%,var(--surface))] px-3 py-3 text-sm">
          <p className="text-fg">
            Costo: <span className="font-semibold tabular-nums">{formatBs(costBs)}</span>
            {' · '}
            Margen:{' '}
            <span className="font-semibold tabular-nums">{formatBs(profit)}</span>
            {perUnit != null ? (
              <>
                {' · '}
                {formatUsd(perUnit)} / unidad
              </>
            ) : null}
          </p>
        </div>

        <CustomerPicker
          selected={customer}
          onSelect={(next) => void selectCustomer(next)}
          onClear={() => {
            setCustomer(null);
            setWhatsapp('');
          }}
        />
        {customer?.whatsapp ? null : (
          <label className="block space-y-1 text-sm">
            <span className="font-medium text-fg">WhatsApp del cliente</span>
            <WhatsappPhoneInput value={whatsapp} onChange={setWhatsapp} />
          </label>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label="Apodo de entrenador"
            value={trainerNickname}
            onChange={(e) => setTrainerNickname(e.target.value)}
            hint="Si ya compró un Top-Up, sale del último pedido."
          />
          <TextField
            label="Usuario PTC (sin contraseña)"
            value={ptcUsername}
            onChange={(e) => setPtcUsername(e.target.value)}
            autoComplete="off"
          />
        </div>

        <TextField
          label="Notas"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm text-fg">
            <input
              type="checkbox"
              className="size-4 rounded border-border"
              checked={paid}
              onChange={(e) => setPaid(e.target.checked)}
            />
            Ya me pagó
          </label>
          <label className="flex items-center gap-2 text-sm text-fg">
            <input
              type="checkbox"
              className="size-4 rounded border-border"
              checked={delivered}
              onChange={(e) => setDelivered(e.target.checked)}
            />
            Ya le entregué las monedas
          </label>
        </div>

        {error ? <p className="text-sm text-brand">{error}</p> : null}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate('/app/topups')}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending
              ? 'Guardando…'
              : paid
                ? 'Registrar cobro'
                : 'Guardar pedido'}
          </Button>
        </div>
      </form>
    </div>
  );
}
