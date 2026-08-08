import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  addCalendarMonths,
  buildPgsharpWhatsAppTemplate,
  PGSHARP_RENEW_MONTHS,
} from '@ms360/shared';

import { useAuthStore } from '../../auth/store/auth-store';
import { getAppSettings } from '../../settings/api/settings-api';
import { computeKeyCostBs } from '../../../shared/lib/key-cost';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import { WhatsappPhoneInput } from '../../../shared/ui/whatsapp-phone-input';
import {
  assignGamingSlot,
  createGamingProduct,
  getGamingAccount,
  listGamingProducts,
  migratePayersToNewKey,
  renewGamingKey,
  type GamingAccount,
  type GamingProduct,
} from '../api/pgsharp-api';

export function AccountDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [account, setAccount] = useState<GamingAccount | null>(null);
  const [products, setProducts] = useState<GamingProduct[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [waCopy, setWaCopy] = useState<string | null>(null);
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerWhatsapp, setCustomerWhatsapp] = useState('');
  const [pricePaid, setPricePaid] = useState('22');
  const [defaultSlotPrice, setDefaultSlotPrice] = useState(22);
  const [productId, setProductId] = useState('');
  const [saving, setSaving] = useState(false);
  const [migrateOpen, setMigrateOpen] = useState(false);
  const [newKey, setNewKey] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');
  const [newCostUsd, setNewCostUsd] = useState('5');
  const [newRate, setNewRate] = useState('');
  const [newCost, setNewCost] = useState('');
  const [newCostManual, setNewCostManual] = useState(false);

  async function reload() {
    if (!id) return;
    const [acc, prods] = await Promise.all([
      getGamingAccount(id),
      listGamingProducts(),
    ]);
    setAccount(acc);
    setProducts(prods);
    if (!productId && prods[0]) setProductId(prods[0].id);
  }

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const settings = await getAppSettings();
        if (cancelled) return;
        setDefaultSlotPrice(settings.defaultSlotSalePriceBs);
        setPricePaid(String(settings.defaultSlotSalePriceBs));
        setNewCostUsd(String(settings.defaultKeyCostUsd));
        setNewRate(String(settings.usdBolivianoRate));
        if (settings.usdBolivianoRate > 0) {
          setNewCost(
            String(
              computeKeyCostBs(
                settings.defaultKeyCostUsd,
                settings.usdBolivianoRate,
              ),
            ),
          );
        }
      } catch {
        // Prefill best-effort
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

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
    let cancelled = false;
    void (async () => {
      try {
        await reload();
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err, 'No se pudo cargar la cuenta'));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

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

  async function ensureProduct() {
    if (products.length > 0) return products[0]!.id;
    if (user?.role !== 'ADMIN') {
      throw new Error('No hay productos GAMING. Pedile a un admin que cree uno.');
    }
    const created = await createGamingProduct({
      name: 'PGSharp slot',
      platform: 'pgsharp',
      costPrice: account?.costPrice ?? defaultSlotPrice,
      salePrice: Number(pricePaid) || defaultSlotPrice,
    });
    setProducts([created]);
    setProductId(created.id);
    return created.id;
  }

  async function onAssign(event: FormEvent) {
    event.preventDefault();
    if (!deviceId || !account) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const resolvedProductId = productId || (await ensureProduct());
      const result = await assignGamingSlot(deviceId, {
        customerName,
        customerWhatsapp,
        pricePaid: Number(pricePaid),
        productId: resolvedProductId,
      });
      setAccount(result.account);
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
      setError(getErrorMessage(err, 'No se pudo asignar el slot'));
    } finally {
      setSaving(false);
    }
  }

  async function onRenew() {
    if (!account || !id) return;
    setSaving(true);
    setError(null);
    try {
      const result = await renewGamingKey(id, {
        renewingDeviceIds: selected,
        redeliver: false,
      });
      setAccount(result.account);
      setMessage(
        `KEY renovada hasta ${new Date(result.account.accountEndDate).toLocaleDateString()}`,
      );
      setSelected([]);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo renovar'));
    } finally {
      setSaving(false);
    }
  }

  async function onMigrate(event: FormEvent) {
    event.preventDefault();
    if (!id || !account) return;
    setSaving(true);
    setError(null);
    try {
      const resolvedProductId = productId || (await ensureProduct());
      const result = await migratePayersToNewKey(id, {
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
      setError(getErrorMessage(err, 'No se pudo migrar'));
    } finally {
      setSaving(false);
    }
  }

  if (!account && !error) {
    return <p className="text-sm text-slate-600">Cargando…</p>;
  }

  if (!account) {
    return <p className="text-sm text-red-600">{error}</p>;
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

      <section className="overflow-hidden rounded border border-slate-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-3 py-2 font-medium">Sel</th>
              <th className="px-3 py-2 font-medium">Slot</th>
              <th className="px-3 py-2 font-medium">Estado</th>
              <th className="px-3 py-2 font-medium">Cliente</th>
              <th className="px-3 py-2 font-medium">Acción</th>
            </tr>
          </thead>
          <tbody>
            {account.devices.map((device) => (
              <tr
                key={device.id}
                className="border-b border-slate-100 last:border-0"
              >
                <td className="px-3 py-2">
                  {device.status === 'OCCUPIED' ? (
                    <input
                      type="checkbox"
                      checked={selected.includes(device.id)}
                      onChange={() => toggleDevice(device.id)}
                    />
                  ) : null}
                </td>
                <td className="px-3 py-2">{device.deviceLabel}</td>
                <td className="px-3 py-2">{device.status}</td>
                <td className="px-3 py-2">
                  {device.customerWhatsapp ?? '—'}
                  {device.pricePaid != null ? (
                    <div className="text-xs text-slate-500">
                      Bs {device.pricePaid}
                    </div>
                  ) : null}
                </td>
                <td className="px-3 py-2">
                  {device.status === 'AVAILABLE' ? (
                    <button
                      type="button"
                      className="underline"
                      onClick={() => setDeviceId(device.id)}
                    >
                      Asignar
                    </button>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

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
        <form
          className="max-w-md space-y-3 rounded border border-slate-200 bg-white p-4"
          onSubmit={(e) => void onAssign(e)}
        >
          <h2 className="text-lg font-semibold">Asignar slot</h2>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Nombre cliente</span>
            <input
              className="w-full rounded border border-slate-300 px-3 py-2"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Juan"
              required
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">WhatsApp</span>
            <WhatsappPhoneInput
              value={customerWhatsapp}
              onChange={setCustomerWhatsapp}
            />
            <span className="text-xs text-slate-500">
              Elegí el país (bandera) y anotá solo el número. Se guarda como
              +591…
            </span>
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Precio cobrado (Bs)</span>
            <input
              type="number"
              className="w-full rounded border border-slate-300 px-3 py-2"
              value={pricePaid}
              onChange={(e) => setPricePaid(e.target.value)}
              required
            />
          </label>
          {products.length > 0 ? (
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Producto</span>
              <select
                className="w-full rounded border border-slate-300 px-3 py-2"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
              >
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} (ref {product.salePrice})
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-60"
            >
              {saving ? 'Asignando…' : 'Confirmar venta'}
            </button>
            <button
              type="button"
              className="rounded border border-slate-300 px-4 py-2 text-sm"
              onClick={() => setDeviceId(null)}
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : null}

      {migrateOpen ? (
        <form
          className="max-w-md space-y-3 rounded border border-slate-200 bg-white p-4"
          onSubmit={(e) => void onMigrate(e)}
        >
          <h2 className="text-lg font-semibold">Migrar a KEY nueva</h2>
          <p className="text-xs text-slate-600">
            La KEY actual no se extiende. Solo pasan los slots seleccionados (
            {selected.length}).
          </p>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Nueva KEY</span>
            <input
              className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-xs"
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
              required
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Password Gmail</span>
            <input
              type="password"
              className="w-full rounded border border-slate-300 px-3 py-2"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Inicio</span>
            <input
              type="date"
              className="w-full rounded border border-slate-300 px-3 py-2"
              value={newStart}
              onChange={(e) => setNewStart(e.target.value)}
              required
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Fin (+1 mes sugerido)</span>
            <input
              type="date"
              className="w-full rounded border border-slate-300 px-3 py-2"
              value={newEnd}
              onChange={(e) => setNewEnd(e.target.value)}
              required
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Costo USD</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                className="w-full rounded border border-slate-300 px-3 py-2"
                value={newCostUsd}
                onChange={(e) => {
                  setNewCostManual(false);
                  setNewCostUsd(e.target.value);
                }}
                required
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Tasa Bs/USD</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                className="w-full rounded border border-slate-300 px-3 py-2"
                value={newRate}
                onChange={(e) => {
                  setNewCostManual(false);
                  setNewRate(e.target.value);
                }}
                required
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Costo Bs</span>
              <input
                type="number"
                step="0.01"
                min="0"
                className="w-full rounded border border-slate-300 px-3 py-2"
                value={newCost}
                onChange={(e) => {
                  setNewCostManual(true);
                  setNewCost(e.target.value);
                }}
                required
              />
            </label>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-60"
            >
              {saving ? 'Migrando…' : 'Crear KEY y migrar'}
            </button>
            <button
              type="button"
              className="rounded border border-slate-300 px-4 py-2 text-sm"
              onClick={() => setMigrateOpen(false)}
            >
              Cancelar
            </button>
          </div>
        </form>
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
