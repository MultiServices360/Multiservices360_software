import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ZodError } from 'zod';
import {
  addCalendarMonth,
  buildPgsharpWhatsAppTemplate,
} from '@ms360/shared';

import { useAuthStore } from '../../auth/store/auth-store';
import { ApiError } from '../../../shared/api/client';
import { firstZodErrorMessage } from '../../../shared/lib/zod-error';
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
  const [customerWhatsapp, setCustomerWhatsapp] = useState('+');
  const [pricePaid, setPricePaid] = useState('22');
  const [productId, setProductId] = useState('');
  const [saving, setSaving] = useState(false);
  const [migrateOpen, setMigrateOpen] = useState(false);
  const [newKey, setNewKey] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');
  const [newCost, setNewCost] = useState('66');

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
        await reload();
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : 'No se pudo cargar la cuenta',
          );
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
      costPrice: account?.costPrice ?? 22,
      salePrice: Number(pricePaid) || 22,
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
      setCustomerWhatsapp('+');
      setPricePaid('22');
      setMessage(`Slot asignado. Claim ${result.claimId}`);
      setWaCopy(
        buildPgsharpWhatsAppTemplate({
          pgsharpKey: result.account.pgsharpKey,
          claimId: result.claimId,
          acquiredAt: new Date(),
        }),
      );
    } catch (err) {
      if (err instanceof ZodError) {
        setError(firstZodErrorMessage(err));
      } else {
        setError(
          err instanceof Error ? err.message : 'No se pudo asignar el slot',
        );
      }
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
      setError(err instanceof Error ? err.message : 'No se pudo renovar');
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
      if (err instanceof ZodError) {
        setError(firstZodErrorMessage(err));
      } else {
        setError(err instanceof Error ? err.message : 'No se pudo migrar');
      }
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

  const suggestedEnd = addCalendarMonth(new Date(account.accountEndDate));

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
        <div className="grid gap-3 sm:grid-cols-4 rounded border border-slate-200 bg-white p-4 text-sm">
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
            setNewEnd(addCalendarMonth(start).toISOString().slice(0, 10));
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
              required
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">WhatsApp</span>
            <input
              className="w-full rounded border border-slate-300 px-3 py-2"
              value={customerWhatsapp}
              onChange={(e) => setCustomerWhatsapp(e.target.value)}
              required
            />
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
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Costo KEY (Bs)</span>
            <input
              type="number"
              className="w-full rounded border border-slate-300 px-3 py-2"
              value={newCost}
              onChange={(e) => setNewCost(e.target.value)}
              required
            />
          </label>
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
