import { Link, useNavigate, useParams } from 'react-router-dom';

import { formatBs } from '../../dashboard/lib/dashboard-metrics';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button } from '../../../shared/ui';
import {
  customerHandle,
  formatShortDate,
} from '../components/customer-display';
import { useCustomerProfile } from '../hooks/use-customers-queries';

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
  const { data: profile, isLoading, error } = useCustomerProfile(id);

  if (isLoading && !profile) {
    return <p className="px-1 text-sm text-fg-muted">Cargando…</p>;
  }

  if (!profile) {
    return (
      <div className="w-full min-w-0 max-w-full space-y-4">
        <Link
          to="/app/clientes"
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

  return (
    <div className="w-full min-w-0 max-w-full space-y-6">
      <div>
        <Link
          to="/app/clientes"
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
          <Button
            variant="secondary"
            onClick={() => navigate(`/app/clientes/${profile.id}/editar`)}
          >
            Editar
          </Button>
        </div>
        {profile.notes ? (
          <p className="mt-3 rounded-xl bg-surface-2 px-3 py-2 text-sm text-fg-muted [overflow-wrap:anywhere]">
            {profile.notes}
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Compras" value={String(stats.purchasesCount)} />
        <StatCard label="Total gastado" value={formatBs(stats.totalSpentBs)} />
        <StatCard
          label="Última compra"
          value={formatShortDate(stats.lastPurchaseAt)}
        />
        <StatCard label="Slots activos" value={String(stats.activeSlots)} />
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-fg">Slots activos</h2>
        {profile.activeSlotList.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-surface px-4 py-6 text-center text-sm text-fg-muted">
            Sin slots activos ahora.
          </p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
            {profile.activeSlotList.map((slot) => (
              <li key={slot.deviceId} className="min-w-0">
                <Link
                  to={`/app/pgsharp/${slot.gamingAccountId}`}
                  className="flex min-w-0 flex-col gap-1 px-3 py-3 transition hover:bg-surface-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4"
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono text-sm font-medium text-fg">
                      {slot.pgsharpKey}
                    </p>
                    <p className="truncate text-[12px] text-fg-muted">
                      {slot.deviceLabel}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm text-fg-muted">
                    Vence {formatShortDate(slot.accountEndDate)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-fg">Compras recientes</h2>
        {profile.recentPurchases.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-surface px-4 py-6 text-center text-sm text-fg-muted">
            Todavía no tiene compras registradas.
          </p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
            {profile.recentPurchases.map((purchase) => (
              <li
                key={purchase.saleId}
                className="flex min-w-0 flex-col gap-1 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-fg">
                    {purchase.productName}
                    {purchase.deviceLabel ? (
                      <span className="text-fg-muted">
                        {' '}
                        · {purchase.deviceLabel}
                      </span>
                    ) : null}
                  </p>
                  <p className="truncate text-[12px] text-fg-muted">
                    {formatShortDate(purchase.soldAt)}
                    {purchase.pgsharpKey && purchase.gamingAccountId ? (
                      <>
                        {' · '}
                        <Link
                          to={`/app/pgsharp/${purchase.gamingAccountId}`}
                          className="font-mono text-brand hover:opacity-80"
                        >
                          {purchase.pgsharpKey}
                        </Link>
                      </>
                    ) : null}
                  </p>
                </div>
                <span className="shrink-0 text-sm tabular-nums text-fg">
                  {formatBs(purchase.totalRevenue)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
