import { FormEvent, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { buildPgsharpRenewalReminderTemplate } from '@ms360/shared';

import { formatBs } from '../../dashboard/lib/dashboard-metrics';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import { readReturnTo } from '../../../shared/hooks/use-listing-search-params';
import { Button, Pagination, SearchField, TextField } from '../../../shared/ui';
import {
  customerHandle,
  formatShortDate,
} from '../components/customer-display';
import {
  useAddCustomerAdvance,
  useClearCustomerAdvance,
  useCustomerProfile,
} from '../hooks/use-customers-queries';

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-2xl border border-border/80 bg-surface p-4 shadow-[0_8px_24px_rgba(40,10,10,0.04)]">
      <p className="text-[12px] font-medium text-fg-muted">{label}</p>
      <p className="mt-1 truncate font-display text-xl font-semibold tabular-nums text-fg">
        {value}
      </p>
    </div>
  );
}

export function CustomerProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = readReturnTo(location.state, '/app/clientes');
  const [slotsDraft, setSlotsDraft] = useState('');
  const [slotsQ, setSlotsQ] = useState('');
  const [slotsPage, setSlotsPage] = useState(1);
  const [purchasesDraft, setPurchasesDraft] = useState('');
  const [purchasesQ, setPurchasesQ] = useState('');
  const [purchasesPage, setPurchasesPage] = useState(1);
  const [advanceAmount, setAdvanceAmount] = useState('25');
  const [advanceError, setAdvanceError] = useState<string | null>(null);
  const [copiedReminder, setCopiedReminder] = useState(false);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const next = slotsDraft.trim();
      setSlotsQ((current) => (current === next ? current : next));
      if (next !== slotsQ) setSlotsPage(1);
    }, 250);
    return () => window.clearTimeout(handle);
  }, [slotsDraft, slotsQ]);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const next = purchasesDraft.trim();
      setPurchasesQ((current) => (current === next ? current : next));
      if (next !== purchasesQ) setPurchasesPage(1);
    }, 250);
    return () => window.clearTimeout(handle);
  }, [purchasesDraft, purchasesQ]);

  const { data: profile, isLoading, error } = useCustomerProfile(id, {
    slotsPage,
    purchasesPage,
    ...(slotsQ ? { slotsQ } : {}),
    ...(purchasesQ ? { purchasesQ } : {}),
  });
  const addAdvance = useAddCustomerAdvance();
  const clearAdvance = useClearCustomerAdvance();
  const soonSlot = profile?.soonestSlot ?? null;

  if (isLoading && !profile) {
    return <p className="px-1 text-sm text-fg-muted">Cargando…</p>;
  }

  if (!profile) {
    return (
      <div className="w-full min-w-0 max-w-full space-y-4">
        <Link
          to={returnTo}
          className="text-sm font-medium text-brand hover:opacity-80"
        >
          ← Volver a clientes
        </Link>
        <p className="text-sm text-brand">
          {error
            ? getErrorMessage(error, 'No se pudo cargar el cliente')
            : 'Cliente no encontrado'}
        </p>
      </div>
    );
  }

  const { stats } = profile;

  async function onAddAdvance(event: FormEvent) {
    event.preventDefault();
    if (!profile) return;
    setAdvanceError(null);
    const amount = Number(advanceAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setAdvanceError('Ingresá un monto válido');
      return;
    }
    try {
      await addAdvance.mutateAsync({ id: profile.id, dto: { amount } });
      setAdvanceAmount('25');
    } catch (err) {
      setAdvanceError(getErrorMessage(err, 'No se pudo registrar el adelanto'));
    }
  }

  async function onClearAdvance() {
    if (!profile) return;
    setAdvanceError(null);
    try {
      await clearAdvance.mutateAsync(profile.id);
    } catch (err) {
      setAdvanceError(getErrorMessage(err, 'No se pudo quitar el adelanto'));
    }
  }

  async function copyReminder() {
    if (!profile || !soonSlot) return;
    const text = buildPgsharpRenewalReminderTemplate({
      customerName: profile.name,
      ...(profile.username ? { customerUsername: profile.username } : {}),
      expiresOn: soonSlot.accountEndDate,
    });
    await navigator.clipboard.writeText(text);
    setCopiedReminder(true);
    window.setTimeout(() => setCopiedReminder(false), 1600);
  }

  return (
    <div className="w-full min-w-0 max-w-full space-y-6">
      <div>
        <Link
          to={returnTo}
          className="text-sm font-medium text-brand hover:opacity-80"
        >
          ← Volver a clientes
        </Link>
        <div className="mt-2 flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="truncate font-display text-[24px] leading-tight font-semibold tracking-tight text-fg sm:text-[28px]">
              {profile.name}
            </h1>
            <p className="mt-1 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm text-fg-muted">
              <span
                className={
                  profile.username ? 'font-semibold text-brand' : undefined
                }
              >
                {customerHandle(profile.username)}
              </span>
              <span aria-hidden>·</span>
              <span className="break-all">
                {profile.whatsapp ?? 'Sin WhatsApp'}
              </span>
              <span aria-hidden>·</span>
              <span>Cliente desde {formatShortDate(profile.createdAt)}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.advanceBalance > 0 ? (
              <Button
                onClick={() =>
                  navigate(`/app/clientes/${profile.id}/asignar-key`)
                }
              >
                Asignar KEY
              </Button>
            ) : null}
            {soonSlot ? (
              <Button
                variant="secondary"
                onClick={() => void copyReminder()}
              >
                {copiedReminder ? 'Recordatorio copiado' : 'Copiar recordatorio'}
              </Button>
            ) : null}
            <Button
              variant="secondary"
              onClick={() => navigate(`/app/clientes/${profile.id}/editar`)}
            >
              Editar
            </Button>
          </div>
        </div>
        {profile.notes ? (
          <p className="mt-3 rounded-xl bg-surface-2 px-3 py-2 text-sm text-fg-muted [overflow-wrap:anywhere]">
            {profile.notes}
          </p>
        ) : null}
      </div>

      <section className="rounded-2xl border border-border/80 bg-surface p-4 shadow-[0_8px_24px_rgba(40,10,10,0.04)] sm:p-5">
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-fg">Adelanto a favor</h2>
            <p className="mt-1 text-[12px] text-fg-muted">
              Crédito suelto: no suma Cobros QR hasta que asignes una KEY. Ahí se
              usa y se registra la venta.
            </p>
            <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-brand">
              {formatBs(profile.advanceBalance)}
            </p>
            {profile.advanceUpdatedAt ? (
              <p className="mt-0.5 text-[12px] text-fg-muted">
                Actualizado {formatShortDate(profile.advanceUpdatedAt)}
              </p>
            ) : null}
          </div>
          <form
            onSubmit={(e) => void onAddAdvance(e)}
            className="flex min-w-0 w-full max-w-xs flex-col gap-2"
          >
            <TextField
              label="Registrar adelanto (Bs)"
              type="number"
              value={advanceAmount}
              onChange={(e) => setAdvanceAmount(e.target.value)}
              min={1}
              step="0.01"
              required
            />
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={addAdvance.isPending}>
                {addAdvance.isPending ? 'Guardando…' : 'Sumar adelanto'}
              </Button>
              {profile.advanceBalance > 0 ? (
                <Button
                  type="button"
                  variant="secondary"
                  disabled={clearAdvance.isPending}
                  onClick={() => void onClearAdvance()}
                >
                  Quitar adelanto
                </Button>
              ) : null}
            </div>
            {advanceError ? (
              <p className="text-sm text-brand">{advanceError}</p>
            ) : null}
          </form>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Compras" value={String(stats.purchasesCount)} />
        <StatCard label="Total gastado" value={formatBs(stats.totalSpentBs)} />
        <StatCard
          label="Última compra"
          value={formatShortDate(stats.lastPurchaseAt)}
        />
        <StatCard label="KEYS que usa ahora" value={String(stats.activeSlots)} />
      </div>

      <section className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-fg">KEYS que usa ahora</h2>
          <p className="mt-0.5 text-[12px] text-fg-muted">
            Licencias de Pokémon GO ocupadas hoy.
          </p>
        </div>
        {stats.activeSlots > 0 || slotsQ ? (
          <SearchField
            label="Buscar KEYS"
            placeholder="Código o slot"
            value={slotsDraft}
            onChange={(event) => setSlotsDraft(event.target.value)}
            size="sm"
          />
        ) : null}
        {profile.activeSlotList.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-surface px-4 py-6 text-center text-sm text-fg-muted">
            {slotsQ
              ? 'Ninguna KEY coincide con la búsqueda.'
              : 'Todavía no usa ninguna KEY.'}
          </p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
            {profile.activeSlotList.map((slot) => (
              <li key={slot.deviceId} className="min-w-0">
                <Link
                  to={`/app/pgsharp/${slot.gamingAccountId}`}
                  className="block min-w-0 px-3 py-3 transition hover:bg-surface-2 sm:px-4"
                >
                  <p className="truncate font-mono text-sm font-medium text-fg">
                    {slot.pgsharpKey}
                  </p>
                  <p className="mt-0.5 truncate text-[12px] text-fg-muted">
                    {slot.deviceLabel} · Vence el{' '}
                    {formatShortDate(slot.accountEndDate)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {profile.slotsPage.total > 0 ? (
          <Pagination
            page={profile.slotsPage.page}
            pageSize={profile.slotsPage.pageSize}
            total={profile.slotsPage.total}
            onPageChange={setSlotsPage}
          />
        ) : null}
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-fg">Cobros en caja</h2>
          <p className="mt-0.5 text-[12px] text-fg-muted">
            Dinero que ya entró por QR. Sigue en la lista aunque la KEY ya no
            esté en uso.
          </p>
        </div>
        {stats.purchasesCount > 0 || purchasesQ ? (
          <SearchField
            label="Buscar cobros"
            placeholder="Producto, KEY o fecha"
            value={purchasesDraft}
            onChange={(event) => setPurchasesDraft(event.target.value)}
            size="sm"
          />
        ) : null}
        {profile.recentPurchases.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-surface px-4 py-6 text-center text-sm text-fg-muted">
            {purchasesQ
              ? 'Ningún cobro coincide con la búsqueda.'
              : 'Todavía no hay cobros en caja.'}
          </p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
            {profile.recentPurchases.map((purchase) => (
              <li key={purchase.saleId} className="min-w-0 px-3 py-3 sm:px-4">
                <div className="flex min-w-0 items-baseline justify-between gap-3">
                  <p className="text-sm font-medium text-fg">
                    {formatShortDate(purchase.soldAt)}
                  </p>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-fg">
                    {formatBs(purchase.totalRevenue)}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[12px] text-fg-muted">
                  {purchase.productName}
                  {purchase.deviceLabel ? ` · ${purchase.deviceLabel}` : ''}
                </p>
                {purchase.pgsharpKey && purchase.gamingAccountId ? (
                  <Link
                    to={`/app/pgsharp/${purchase.gamingAccountId}`}
                    className="mt-0.5 block truncate font-mono text-[12px] text-brand hover:opacity-80"
                  >
                    {purchase.pgsharpKey}
                  </Link>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {profile.purchasesPage.total > 0 ? (
          <Pagination
            page={profile.purchasesPage.page}
            pageSize={profile.purchasesPage.pageSize}
            total={profile.purchasesPage.total}
            onPageChange={setPurchasesPage}
          />
        ) : null}
      </section>
    </div>
  );
}
