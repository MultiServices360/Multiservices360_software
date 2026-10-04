import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  buildPgsharpDirectKeyTemplate,
  buildPgsharpWhatsAppTemplate,
  type AssignGamingSlotDto,
} from '@ms360/shared';

import { useAuthStore } from '../../auth/store/auth-store';
import type { CustomerListItem } from '../../customers';
import { useCustomerProfile } from '../../customers/hooks/use-customers-queries';
import { useAppSettings } from '../../settings/hooks/use-app-settings';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button } from '../../../shared/ui';
import { AssignSlotForm } from '../components/assign-slot-form';
import {
  useAssignGamingSlot,
  useCreateGamingProduct,
  useGamingAccount,
  useGamingProducts,
} from '../hooks/use-pgsharp-queries';

export function AssignSlotPage() {
  const { id, deviceId } = useParams<{ id: string; deviceId: string }>();
  const [searchParams] = useSearchParams();
  const prefillCustomerId = searchParams.get('customerId') ?? undefined;
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const {
    data: account,
    isLoading: accountLoading,
    error: accountError,
  } = useGamingAccount(id);
  const { data: products = [] } = useGamingProducts();
  const { data: settings } = useAppSettings();
  const { data: prefillProfile } = useCustomerProfile(prefillCustomerId);

  const assignMutation = useAssignGamingSlot();
  const createProductMutation = useCreateGamingProduct();

  const [selectedCustomer, setSelectedCustomer] =
    useState<CustomerListItem | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerWhatsapp, setCustomerWhatsapp] = useState('');
  const [customerUsername, setCustomerUsername] = useState('');
  const [pricePaid, setPricePaid] = useState('');
  const [clientStartDate, setClientStartDate] = useState('');
  const [defaultSlotPrice, setDefaultSlotPrice] = useState(22);
  const [productId, setProductId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [claimId, setClaimId] = useState<string | null>(null);
  const [rawKey, setRawKey] = useState<string | null>(null);
  const [directKeyCopy, setDirectKeyCopy] = useState<string | null>(null);
  const [waCopy, setWaCopy] = useState<string | null>(null);
  const [copiedWa, setCopiedWa] = useState(false);
  const [copiedDirect, setCopiedDirect] = useState(false);
  const [copiedRawKey, setCopiedRawKey] = useState(false);
  const [prefilledFromQuery, setPrefilledFromQuery] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setDefaultSlotPrice(settings.defaultSlotSalePriceBs);
  }, [settings]);

  useEffect(() => {
    if (!settings || selectedCustomer) return;
    setPricePaid(String(settings.defaultSlotSalePriceBs));
  }, [settings, selectedCustomer]);

  useEffect(() => {
    if (account?.accountStartDate) {
      setClientStartDate(
        new Date(account.accountStartDate).toISOString().slice(0, 10),
      );
    }
  }, [account]);

  useEffect(() => {
    if (!productId && products[0]) {
      setProductId(products[0].id);
    }
  }, [products, productId]);

  const device = account?.devices.find((d) => d.id === deviceId) ?? null;
  const saving = assignMutation.isPending || createProductMutation.isPending;
  const backHref = `/app/pgsharp/${id}`;

  async function ensureProduct(): Promise<string> {
    if (products.length > 0) return products[0]!.id;
    if (user?.role !== 'ADMIN') {
      throw new Error('No hay productos GAMING. Pedile a un admin que cree uno.');
    }
    const created = await createProductMutation.mutateAsync({
      name: 'PGSharp slot',
      platform: 'pgsharp',
      costPrice: account?.costPrice ?? defaultSlotPrice,
      salePrice: Number(pricePaid) || defaultSlotPrice,
    });
    setProductId(created.id);
    return created.id;
  }

  function selectCustomer(customer: CustomerListItem) {
    setSelectedCustomer(customer);
    setCustomerName(customer.name);
    setCustomerWhatsapp(customer.whatsapp ?? '');
    setCustomerUsername(customer.username ?? '');
    if (customer.advanceBalance > 0) {
      setPricePaid(String(customer.advanceBalance));
    } else {
      setPricePaid(String(defaultSlotPrice));
    }
  }

  function clearCustomer() {
    setSelectedCustomer(null);
    setCustomerName('');
    setCustomerWhatsapp('');
    setCustomerUsername('');
    setPricePaid(String(defaultSlotPrice));
    setPrefilledFromQuery(false);
  }

  useEffect(() => {
    if (!prefillProfile || prefilledFromQuery) return;
    selectCustomer({
      id: prefillProfile.id,
      username: prefillProfile.username,
      name: prefillProfile.name,
      whatsapp: prefillProfile.whatsapp,
      notes: prefillProfile.notes,
      advanceBalance: prefillProfile.advanceBalance,
      purchasesCount: prefillProfile.stats.purchasesCount,
      createdAt: prefillProfile.createdAt,
    });
    setPrefilledFromQuery(true);
  }, [prefillProfile, prefilledFromQuery, defaultSlotPrice]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!deviceId || !account) return;
    setError(null);
    try {
      const resolvedProductId = productId || (await ensureProduct());
      const dto: AssignGamingSlotDto = {
        customerName,
        customerWhatsapp,
        pricePaid: Number(pricePaid),
        productId: resolvedProductId,
      };
      if (clientStartDate) dto.clientStartDate = new Date(clientStartDate);
      if (selectedCustomer) dto.customerId = selectedCustomer.id;
      if (customerUsername.trim()) dto.customerUsername = customerUsername;
      const result = await assignMutation.mutateAsync({ deviceId, dto });
      setClaimId(result.claimId);
      setRawKey(result.account.pgsharpKey);
      setDirectKeyCopy(buildPgsharpDirectKeyTemplate(result.account.pgsharpKey));
      const acquiredDate = clientStartDate
        ? clientStartDate
        : result.account.accountStartDate;
      const durationLabel =
        result.account.billingCycle === 'QUARTERLY' ? '3 Meses' : '1 Mes';
      const assignedDevice = result.account.devices.find(
        (item) => item.id === result.deviceId,
      );
      const templateInput: Parameters<typeof buildPgsharpWhatsAppTemplate>[0] =
        {
          pgsharpKey: result.account.pgsharpKey,
          claimId: result.claimId,
          acquiredAt: acquiredDate,
          durationLabel,
        };
      if (assignedDevice?.customerUsername) {
        templateInput.customerUsername = assignedDevice.customerUsername;
      }
      setWaCopy(buildPgsharpWhatsAppTemplate(templateInput));
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo asignar el slot'));
    }
  }

  async function copyWaMessage() {
    if (!waCopy) return;
    await navigator.clipboard.writeText(waCopy);
    setCopiedWa(true);
    window.setTimeout(() => setCopiedWa(false), 1600);
  }

  async function copyDirectKey() {
    if (!directKeyCopy) return;
    await navigator.clipboard.writeText(directKeyCopy);
    setCopiedDirect(true);
    window.setTimeout(() => setCopiedDirect(false), 1600);
  }

  async function copyRawKey() {
    if (!rawKey) return;
    await navigator.clipboard.writeText(rawKey);
    setCopiedRawKey(true);
    window.setTimeout(() => setCopiedRawKey(false), 1600);
  }

  if (accountLoading && !account) {
    return <p className="px-1 text-sm text-fg-muted">Cargando…</p>;
  }

  if (!account || !device) {
    return (
      <div className="mx-auto w-full min-w-0 max-w-3xl space-y-6">
        <Link
          to={backHref}
          className="text-sm font-medium text-brand transition hover:opacity-80"
        >
          ← Volver a la KEY
        </Link>
        <p className="text-sm text-brand">
          {accountError
            ? getErrorMessage(accountError, 'No se pudo cargar la cuenta')
            : 'Slot no encontrado'}
        </p>
      </div>
    );
  }

  const planLabel = account.billingCycle === 'QUARTERLY' ? 'Trimestral' : 'Mensual';

  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl space-y-6">
      <div>
        <Link
          to={backHref}
          className="text-sm font-medium text-brand transition hover:opacity-80"
        >
          ← Volver a la KEY
        </Link>
        <h1 className="mt-2 font-display text-[1.75rem] font-semibold tracking-tight text-fg sm:text-[2rem]">
          Asignar {device.deviceLabel.toLowerCase()}
        </h1>
        <p className="mt-1.5 text-sm text-fg-muted">
          {account.email} · {planLabel}
        </p>
      </div>

      {error ? <p className="text-sm text-brand">{error}</p> : null}

      {claimId && waCopy && directKeyCopy ? (
        <div className="w-full min-w-0 space-y-5 rounded-2xl border border-border/80 bg-surface p-4 shadow-[0_8px_28px_rgba(40,10,10,0.06)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-300">
            <span className="font-semibold">¡Slot asignado con éxito!</span>
            <span className="font-mono text-xs opacity-90">ID Reclamo: {claimId}</span>
          </div>

          {/* Bloque 1: Key Directo (Operación Rápida) */}
          <div className="space-y-2 rounded-xl border border-brand/20 bg-brand-soft/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-brand">
                ⚡ KEY Directo (Entrega Rápida)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  className="px-2.5 py-1 text-xs"
                  onClick={() => void copyRawKey()}
                >
                  {copiedRawKey ? 'KEY Copiada' : 'Copiar solo KEY'}
                </Button>
                <Button
                  type="button"
                  className="px-3 py-1 text-xs"
                  onClick={() => void copyDirectKey()}
                >
                  {copiedDirect ? 'Copiado' : 'Copiar "key directo ->"'}
                </Button>
              </div>
            </div>
            <p className="font-mono text-sm font-semibold text-fg break-all select-all">
              {directKeyCopy}
            </p>
          </div>

          {/* Bloque 2: Mensaje WhatsApp Completo */}
          <div className="space-y-2 rounded-xl border border-border bg-surface-muted/60 p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-fg-muted">
                📱 Mensaje WhatsApp Completo
              </h2>
              <Button
                type="button"
                variant="secondary"
                className="px-3 py-1 text-xs"
                onClick={() => void copyWaMessage()}
              >
                {copiedWa ? 'Mensaje Copiado' : 'Copiar Mensaje Completo'}
              </Button>
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap font-sans text-xs text-fg select-all">
              {waCopy}
            </pre>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <Link
              to={backHref}
              className="inline-flex items-center justify-center rounded-lg border border-brand bg-surface px-4 py-2 text-sm font-medium text-fg transition hover:bg-brand-soft"
            >
              ← Volver a la KEY
            </Link>
          </div>
        </div>
      ) : device.status === 'OCCUPIED' ? (
        <div className="w-full min-w-0 space-y-4 rounded-2xl border border-border/80 bg-surface p-4 shadow-[0_8px_28px_rgba(40,10,10,0.06)] sm:p-6">
          <p className="text-sm text-fg-muted">
            Este slot ya está ocupado. Si querés reasignarlo, primero liberá el
            slot desde el detalle de la KEY.
          </p>
          <Link
            to={backHref}
            className="inline-flex items-center justify-center rounded-lg border border-brand bg-surface px-3 py-2 text-sm font-medium text-fg transition hover:bg-brand-soft"
          >
            ← Volver a la KEY
          </Link>
        </div>
      ) : (
        <AssignSlotForm
          selectedCustomer={selectedCustomer}
          customerName={customerName}
          customerWhatsapp={customerWhatsapp}
          customerUsername={customerUsername}
          pricePaid={pricePaid}
          clientStartDate={clientStartDate}
          productId={productId}
          products={products}
          saving={saving}
          onSelectCustomer={selectCustomer}
          onClearCustomer={clearCustomer}
          onCustomerNameChange={setCustomerName}
          onCustomerWhatsappChange={setCustomerWhatsapp}
          onCustomerUsernameChange={setCustomerUsername}
          onPricePaidChange={setPricePaid}
          onClientStartDateChange={setClientStartDate}
          onProductIdChange={setProductId}
          onSubmit={(e) => void onSubmit(e)}
          onCancel={() => navigate(backHref)}
        />
      )}
    </div>
  );
}
