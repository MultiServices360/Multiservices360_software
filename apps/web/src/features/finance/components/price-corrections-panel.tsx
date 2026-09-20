import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button } from '../../../shared/ui';
import { formatBs } from '../../dashboard/lib/dashboard-metrics';
import {
  usePriceCorrections,
  useReviewPriceCorrection,
} from '../../pgsharp/hooks/use-pgsharp-queries';

export function PriceCorrectionsPanel() {
  const location = useLocation();
  const { data: items, isLoading, error } = usePriceCorrections('PENDING');
  const reviewMutation = useReviewPriceCorrection();

  useEffect(() => {
    if (location.hash !== '#correcciones') return;
    const node = document.getElementById('correcciones');
    node?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [location.hash, items?.length]);

  async function onReview(id: string, action: 'apply' | 'reject') {
    const dto =
      action === 'reject'
        ? { action, note: 'Rechazado desde Finanzas' }
        : { action };
    await reviewMutation.mutateAsync({ id, dto });
  }

  return (
    <section
      id="correcciones"
      className="scroll-mt-6 rounded-2xl border border-border/80 bg-surface p-5 shadow-xs"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-fg">
            Correcciones de precio
          </h2>
          <p className="mt-1 text-sm text-fg-muted">
            El operador reporta un error; solo un administrador aplica la
            corrección en el slot y en la venta.
          </p>
        </div>
      </div>

      {isLoading ? (
        <p className="mt-4 text-sm text-fg-muted">Cargando correcciones…</p>
      ) : null}

      {error ? (
        <p className="mt-4 text-sm text-brand">
          {getErrorMessage(error, 'No se pudieron cargar las correcciones')}
        </p>
      ) : null}

      {!isLoading && (items?.length ?? 0) === 0 ? (
        <p className="mt-4 text-sm text-fg-muted">
          No hay correcciones pendientes.
        </p>
      ) : null}

      <ul className="mt-4 space-y-3">
        {items?.map((item) => (
          <li
            key={item.id}
            className="rounded-xl border border-border/80 bg-surface-2/40 p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-fg">
                  {item.deviceLabel} · {item.customerName ?? 'Sin nombre'}
                </p>
                <p className="mt-0.5 font-mono text-[12px] text-fg-muted">
                  KEY {item.pgsharpKey}
                </p>
                <p className="mt-2 text-sm tabular-nums text-fg">
                  {formatBs(item.currentPrice)} →{' '}
                  <span className="font-semibold">
                    {formatBs(item.proposedPrice)}
                  </span>
                </p>
                <p className="mt-1 text-sm text-fg-muted">{item.reason}</p>
                <p className="mt-1 text-[12px] text-fg-muted">
                  Reportó {item.requestedByUsername}
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <Button
                  type="button"
                  className="rounded-xl"
                  disabled={reviewMutation.isPending}
                  onClick={() => void onReview(item.id, 'apply')}
                >
                  Aplicar
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="rounded-xl"
                  disabled={reviewMutation.isPending}
                  onClick={() => void onReview(item.id, 'reject')}
                >
                  Rechazar
                </Button>
                <Link
                  to={`/app/pgsharp/${item.gamingAccountId}`}
                  className="text-center text-[12px] font-medium text-brand hover:opacity-80"
                >
                  Ver KEY
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
