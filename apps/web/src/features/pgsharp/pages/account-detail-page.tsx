import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  addCalendarMonths,
  buildPgsharpWhatsAppTemplate,
  computeKeyCostBs,
  PGSHARP_RENEW_MONTHS,
} from '@ms360/shared';

import { useAuthStore } from '../../auth/store/auth-store';
import { useAppSettings } from '../../settings/hooks/use-app-settings';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import { AccountDevicesTable } from '../components/account-devices-table';
import { AssignSlotForm } from '../components/assign-slot-form';
import { MigrateKeyForm } from '../components/migrate-key-form';
import {
  useAssignGamingSlot,
  useCreateGamingProduct,
  useGamingAccount,
  useGamingProducts,
  useMigratePayers,
  useRenewGamingKey,
} from '../hooks/use-pgsharp-queries';

export function AccountDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const {
    data: account,
    error: accountError,
    isLoading: accountLoading,
  } = useGamingAccount(id);
  const { data: products = [] } = useGamingProducts();
  const { data: settings } = useAppSettings();

  const assignMutation = useAssignGamingSlot();
  const renewMutation = useRenewGamingKey();
  const migrateMutation = useMigratePayers();
  const createProductMutation = useCreateGamingProduct();

  const [actionError, setActionError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [waCopy, setWaCopy] = useState<string | null>(null);
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerWhatsapp, setCustomerWhatsapp] = useState('');
  const [pricePaid, setPricePaid] = useState('22');
  const [defaultSlotPrice, setDefaultSlotPrice] = useState(22);
  const [productId, setProductId] = useState('');
  const [migrateOpen, setMigrateOpen] = useState(false);
  const [newKey, setNewKey] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');
  const [newCostUsd, setNewCostUsd] = useState('5');
  const [newRate, setNewRate] = useState('');
  const [newCost, setNewCost] = useState('');
  const [newCostManual, setNewCostManual] = useState(false);

  const saving =
    assignMutation.isPending ||
    renewMutation.isPending ||
    migrateMutation.isPending ||
    createProductMutation.isPending;

  useEffect(() => {
    if (!settings) return;
    setDefaultSlotPrice(settings.defaultSlotSalePriceBs);
    setPricePaid(String(settings.defaultSlotSalePriceBs));
    setNewCostUsd(String(settings.defaultKeyCostUsd));
    setNewRate(String(settings.usdBolivianoRate));
    if (settings.usdBolivianoRate > 0) {
      setNewCost(
        String(
          computeKeyCostBs(settings.defaultKeyCostUsd, settings.usdBolivianoRate),
        ),
      );
    }
  }, [settings]);

  useEffect(() => {
    if (newCostManual) return;
    const usd = Number(newCostUsd);
    const rate = Number(newRate);
    if (!Number.isFinite(usd) || !Number.isFinite(rate) || usd <= 0 || rate <= 0) {
      return;
    }
    setNewCost(String(computeKeyCostBs(usd, rate)));
  }, [newCostUsd, newRate, newCostManual]);

  useEffect(() => {
    if (!productId && products[0]) {
      setProductId(products[0].id);
    }
  }, [products, productId]);

  const occupied = account?.devices.filter((d) => d.status === 'OCCUPIED') ?? [];
  const allOccupiedSelected =
    occupied.length > 0 &&
    occupied.every((d) => selected.includes(d.id)) &&
    selected.length === occupied.length;

  function toggleDevice(devId: string) {
    setSelected((prev) =>
      prev.includes(devId)
        ? prev.filter((x) => x !== devId)
        : [...prev, devId],
    );
  }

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

  async function onAssign(event: FormEvent) {
    event.preventDefault();
    if (!deviceId || !account) return;
    setActionError(null);
    setMessage(null);
    try {
      const resolvedProductId = productId || (await ensureProduct());
      const result = await assignMutation.mutateAsync({
        deviceId,
        dto: {
          customerName,
          customerWhatsapp,
          pricePaid: Number(pricePaid),
          productId: resolvedProductId,
        },
      });
      setDeviceId(null);
      setCustomerName('');
      setCustomerWhatsapp('');
      setPricePaid(String(defaultSlotPrice));
      setMessage(`Slot asignado. Claim ${result.claimId}`);
      setWaCopy(
        buildPgsharpWhatsAppTemplate({
          pgsharpKey: result.account.pgsharpKey,
          claimId: result.claimId,
          acquiredAt: new Date(),
        }),
      );
    } catch (err) {
      setActionError(getErrorMessage(err, 'No se pudo asignar el slot'));
    }
  }

  async function onRenew() {
    if (!account || !id) return;
    setActionError(null);
    try {
      const result = await renewMutation.mutateAsync({
        id,
        dto: {
          renewingDeviceIds: selected,
          redeliver: false,
        },
      });
      setMessage(
        `KEY renovada hasta ${new Date(result.account.accountEndDate).toLocaleDateString()}`,
      );
      setSelected([]);
    } catch (err) {
      setActionError(getErrorMessage(err, 'No se pudo renovar'));
    }
  }

  async function onMigrate(event: FormEvent) {
    event.preventDefault();
    if (!id || !account) return;
    setActionError(null);
    try {
      const resolvedProductId = productId || (await ensureProduct());
      const result = await migrateMutation.mutateAsync({
        id,
        dto: {
          payerDeviceIds: selected,
          pgsharpKey: newKey,
          password: newPassword,
          accountStartDate: new Date(newStart),
          accountEndDate: new Date(newEnd),
          costUsd: Number(newCostUsd),
          exchangeRateBs: Number(newRate),
          costPrice: Number(newCost),
          productId: resolvedProductId,
          maxDevices: 3,
        },
      });
      setMessage(`Migrado a KEY nueva. Claims: ${result.claimIds.join(', ')}`);
      if (result.claimIds[0]) {
        setWaCopy(
          buildPgsharpWhatsAppTemplate({
            pgsharpKey: result.newAccount.pgsharpKey,
            claimId: result.claimIds[0],
            acquiredAt: new Date(result.newAccount.accountStartDate),
          }),
        );
      }
      navigate(`/app/pgsharp/${result.newAccount.id}`);
    } catch (err) {
      setActionError(getErrorMessage(err, 'No se pudo migrar'));
    }
  }

  const loadError = accountError
    ? getErrorMessage(accountError, 'No se pudo cargar la cuenta')
    : null;
  const error = actionError ?? loadError;

  if (accountLoading && !account) {
    return <p className="text-sm text-slate-600">Cargando…</p>;
  }

  if (!account) {
    return <p className="text-sm text-red-600">{error ?? 'Cuenta no encontrada'}</p>;
  }

  const renewMonths = PGSHARP_RENEW_MONTHS[account.billingCycle] ?? 1;
  const suggestedEnd = addCalendarMonths(
    new Date(account.accountEndDate),
    renewMonths,
  );

  return (
    <div className="space-y-6">
      <div>
        <Link className="text-sm underline" to="/app/pgsharp/renovaciones">
          ← Renovaciones
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight font-mono text-base sm:text-2xl">
          {account.pgsharpKey}
        </h1>
        <p className="text-sm text-slate-600">
          {account.email} · vence{' '}
          {new Date(account.accountEndDate).toLocaleDateString()}
        </p>
      </div>

      {account.hasEmptySlots ? (
        <div className="rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
          Te queda {account.availableSlots} slot(s) pendiente(s) de vender.
        </div>
      ) : null}

      {account.margin ? (
        <div className="space-y-2 rounded border border-slate-200 bg-white p-4 text-sm">
          {account.costUsd != null && account.exchangeRateBs != null ? (
            <p className="text-slate-600">
              Comprada a ${account.costUsd} · tasa {account.exchangeRateBs} · ={' '}
              {account.costPrice} Bs
            </p>
          ) : (
            <p className="text-slate-600">
              Costo histórico: {account.costPrice} Bs (sin snapshot USD/tasa)
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <p className="text-xs uppercase text-slate-500">Costo</p>
              <p className="font-semibold tabular-nums">
                {account.margin.costPrice} Bs
              </p>
            </div>
            <div>
              <p className="text-xs uppercase text-slate-500">Cobrado</p>
              <p className="font-semibold tabular-nums">
                {account.margin.revenue} Bs
              </p>
            </div>
            <div>
              <p className="text-xs uppercase text-slate-500">Ganancia</p>
              <p className="font-semibold tabular-nums">
                {account.margin.profit} Bs
              </p>
            </div>
            <div>
              <p className="text-xs uppercase text-slate-500">Estado</p>
              <p className="font-semibold">
                {account.margin.underfunded ? 'Bajo costo' : 'OK'}
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {message ? <p className="text-sm text-emerald-700">{message}</p> : null}

      <AccountDevicesTable
        account={account}
        selected={selected}
        onToggleDevice={toggleDevice}
        onAssignClick={setDeviceId}
      />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={saving || !allOccupiedSelected}
          onClick={() => void onRenew()}
          className="rounded bg-emerald-700 px-3 py-2 text-sm text-white disabled:opacity-40"
          title={
            allOccupiedSelected
              ? `Sugerido: ${suggestedEnd.toLocaleDateString()}`
              : 'Seleccioná TODOS los slots ocupados'
          }
        >
          Renovar KEY (todos)
        </button>
        <button
          type="button"
          disabled={
            saving ||
            selected.length === 0 ||
            allOccupiedSelected ||
            occupied.length === 0
          }
          onClick={() => {
            setMigrateOpen(true);
            const start = new Date();
            setNewStart(start.toISOString().slice(0, 10));
            setNewEnd(
              addCalendarMonths(start, renewMonths).toISOString().slice(0, 10),
            );
          }}
          className="rounded bg-slate-900 px-3 py-2 text-sm text-white disabled:opacity-40"
        >
          Nueva KEY (migrar parcial)
        </button>
      </div>

      {deviceId ? (
        <AssignSlotForm
          customerName={customerName}
          customerWhatsapp={customerWhatsapp}
          pricePaid={pricePaid}
          productId={productId}
          products={products}
          saving={saving}
          onCustomerNameChange={setCustomerName}
          onCustomerWhatsappChange={setCustomerWhatsapp}
          onPricePaidChange={setPricePaid}
          onProductIdChange={setProductId}
          onSubmit={(e) => void onAssign(e)}
          onCancel={() => setDeviceId(null)}
        />
      ) : null}

      {migrateOpen ? (
        <MigrateKeyForm
          selectedCount={selected.length}
          newKey={newKey}
          newPassword={newPassword}
          newStart={newStart}
          newEnd={newEnd}
          newCostUsd={newCostUsd}
          newRate={newRate}
          newCost={newCost}
          saving={saving}
          onNewKeyChange={setNewKey}
          onNewPasswordChange={setNewPassword}
          onNewStartChange={setNewStart}
          onNewEndChange={setNewEnd}
          onNewCostUsdChange={setNewCostUsd}
          onNewRateChange={setNewRate}
          onNewCostChange={setNewCost}
          onCostManualEdit={() => setNewCostManual(true)}
          onCostAutoEdit={() => setNewCostManual(false)}
          onSubmit={(e) => void onMigrate(e)}
          onCancel={() => setMigrateOpen(false)}
        />
      ) : null}

      {waCopy ? (
        <div className="space-y-2 rounded border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Mensaje WhatsApp</h2>
            <button
              type="button"
              className="text-sm underline"
              onClick={() => void navigator.clipboard.writeText(waCopy)}
            >
              Copiar
            </button>
          </div>
          <pre className="whitespace-pre-wrap text-xs text-slate-700">
            {waCopy}
          </pre>
        </div>
      ) : null}
    </div>
  );
}
