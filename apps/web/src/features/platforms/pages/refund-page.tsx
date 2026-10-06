import { FormEvent, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  PLATFORM_ORDER_STATUS_LABELS,
  parseDateOnly,
  proratePlatformPlan,
} from '@ms360/shared';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button, TextField } from '../../../shared/ui';
import {
  useFailPlatformOrder,
  usePlatformOrder,
  useRefundPlatformOrder,
} from '../hooks/use-platform-queries';
import {
  formatPlatformBs,
  platformBase,
  todayInLaPaz,
  type PlatformRouteMenu,
} from '../lib/platform-menu';

export function PlatformRefundPage({ menu }: { menu: PlatformRouteMenu }) {
  const navigate = useNavigate();
  const { id = '' } = useParams();
  const base = platformBase(menu);
  const { data: order, isLoading, error: queryError } = usePlatformOrder(id);
  const refundMutation = useRefundPlatformOrder();
  const failMutation = useFailPlatformOrder();
  const [asOf, setAsOf] = useState(todayInLaPaz);
  const [error, setError] = useState<string | null>(null);

  const preview = useMemo(() => {
    if (!order || order.status === 'REFUNDED') return order?.progress ?? null;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(asOf)) return order.progress;
    return proratePlatformPlan({
      salePriceBs: order.salePriceBs,
      durationDays: order.durationDays,
      startsAt: parseDateOnly(order.startsAt),
      asOf: parseDateOnly(asOf),
    });
  }, [asOf, order]);

  async function onRefund(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await refundMutation.mutateAsync({ id, dto: { asOf } });
      navigate(base);
    } catch (submitError) {
      setError(getErrorMessage(submitError, 'No se pudo registrar el reembolso'));
    }
  }

  async function onFail() {
    setError(null);
    try {
      await failMutation.mutateAsync(id);
    } catch (submitError) {
      setError(getErrorMessage(submitError, 'No se pudo marcar la falla'));
    }
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl space-y-5">
      <Link to={base} className="text-sm text-fg-muted hover:text-fg">
        ← Volver a pedidos
      </Link>
      <div>
        <h1 className="font-display text-[24px] font-semibold tracking-tight text-fg">
          Reembolso
        </h1>
        <p className="mt-1.5 text-sm text-fg-muted">
          La venta en Cobros QR se queda. Al confirmar, el dinero que sale queda
          como gasto.
        </p>
      </div>
      {isLoading ? <p className="text-sm text-fg-muted">Cargando…</p> : null}
      {queryError ? (
        <p className="text-sm text-brand">
          {getErrorMessage(queryError, 'No se encontró el pedido')}
        </p>
      ) : null}
      {order && preview ? (
        <form
          onSubmit={(event) => void onRefund(event)}
          className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6"
        >
          <p className="text-sm font-semibold text-fg">{order.skuName}</p>
          <p className="break-all font-mono text-[12px] text-fg-muted">
            {order.supplierTransactionRef}
          </p>
          <p className="text-sm text-fg">
            Estado: {PLATFORM_ORDER_STATUS_LABELS[order.status]}
          </p>
          <dl className="grid gap-2 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-fg-muted">Días usados</dt>
              <dd className="font-mono tabular-nums">
                {preview.daysUsed}/{preview.durationDays}
              </dd>
            </div>
            <div>
              <dt className="text-fg-muted">Consumido</dt>
              <dd className="font-mono tabular-nums">
                {formatPlatformBs(preview.consumedBs)}
              </dd>
            </div>
            <div>
              <dt className="text-fg-muted">A devolver</dt>
              <dd className="font-mono tabular-nums">
                {formatPlatformBs(preview.refundBs)}
              </dd>
            </div>
          </dl>
          {order.status === 'REFUNDED' ? (
            <p className="text-sm text-fg-muted">
              Este pedido ya tiene el reembolso registrado.
            </p>
          ) : (
            <>
              <TextField
                label="Fecha de la falla"
                type="date"
                value={asOf}
                onChange={(event) => setAsOf(event.target.value)}
                hint="El día de inicio cuenta como día 1. Cambiá la fecha si registrás la falla más tarde."
                required
              />
              <p className="text-[12px] text-fg-muted">
                El día de inicio cuenta. Con 30 Bs y 30 días, el día 3 devuelve
                27 Bs. Confirmá para que el gasto entre en la caja.
              </p>
              {error ? <p className="text-sm text-brand">{error}</p> : null}
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={refundMutation.isPending}>
                  {refundMutation.isPending
                    ? 'Registrando…'
                    : 'Registrar reembolso'}
                </Button>
                <Button
                  variant="secondary"
                  disabled={failMutation.isPending || order.status === 'FAILED'}
                  onClick={() => void onFail()}
                >
                  {order.status === 'FAILED' ? 'Marcado como fallido' : 'Marcar falla'}
                </Button>
              </div>
            </>
          )}
        </form>
      ) : null}
    </div>
  );
}
