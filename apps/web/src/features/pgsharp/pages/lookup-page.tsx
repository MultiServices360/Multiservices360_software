import { FormEvent, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button } from '../../../shared/ui/button';
import { AccountStatusBadge } from '../components/account-status-badge';
import { RenewalDate } from '../components/renewal-date';
import { accountHealth } from '../../dashboard/lib/dashboard-metrics';
import { lookupGaming, type GamingAccount } from '../api/pgsharp-api';

export function LookupPage() {
  const [params] = useSearchParams();
  const [q, setQ] = useState(() => params.get('q') ?? '');
  const [result, setResult] = useState<{
    matchedBy: string;
    claimId: string | null;
    deviceId: string | null;
    account: GamingAccount;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function runLookup(query: string) {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await lookupGaming(query);
      setResult(data);
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'No se encontró ninguna KEY asociada al término de búsqueda',
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const initial = params.get('q')?.trim();
    if (!initial) return;
    void runLookup(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    await runLookup(q);
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-2xl space-y-6">
      <div>
        <Link
          className="text-sm font-medium text-brand hover:opacity-80"
          to="/app/pgsharp"
        >
          ← Volver a PGSharp
        </Link>
        <h1 className="mt-2 font-display text-[24px] font-semibold tracking-tight text-fg sm:text-[28px]">
          Búsqueda Global de Licencias
        </h1>
        <p className="mt-1 text-sm text-fg-muted">
          Busca instantáneamente por licencia KEY, número de WhatsApp, nombre
          del cliente, correo Gmail o ID de reclamo.
        </p>
      </div>

      <form className="flex gap-2" onSubmit={(e) => void onSubmit(e)}>
        <input
          className="flex-1 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-fg placeholder:text-fg-muted/60 focus:border-brand focus:outline-hidden focus:ring-1 focus:ring-brand"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ej: Licencia KEY, WhatsApp (+591...), Nombre de cliente, o Gmail..."
          autoFocus
        />
        <Button type="submit" disabled={loading || !q.trim()}>
          {loading ? 'Buscando…' : 'Buscar'}
        </Button>
      </form>

      {error ? (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-brand">
          {error}
        </div>
      ) : null}

      {result ? (
        <div className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase text-fg-muted">
                Coincidencia encontrada por:
              </span>
              <span className="rounded-md bg-brand-soft px-2 py-0.5 text-xs font-bold text-brand">
                {result.matchedBy.toUpperCase()}
              </span>
            </div>
            <AccountStatusBadge estado={accountHealth(result.account)} />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-fg-muted uppercase">
              Licencia KEY
            </p>
            <p className="font-mono text-sm font-semibold text-fg break-all">
              {result.account.pgsharpKey}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
            <div>
              <span className="text-fg-muted">Correo Gmail:</span>
              <p className="font-mono font-medium text-fg">
                {result.account.email}
              </p>
            </div>
            <div>
              <span className="text-fg-muted">Vencimiento:</span>
              <p className="font-medium text-fg">
                <RenewalDate iso={result.account.accountEndDate} />
              </p>
            </div>
          </div>

          {result.claimId ? (
            <div className="rounded-lg bg-surface-muted p-2.5 text-xs">
              <span className="text-fg-muted">ID Reclamo: </span>
              <span className="font-mono font-semibold text-fg">
                {result.claimId}
              </span>
            </div>
          ) : null}

          <div className="pt-2">
            <Link
              className="inline-flex items-center justify-center rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white transition hover:brightness-110"
              to={`/app/pgsharp/${result.account.id}`}
            >
              Abrir detalle de la KEY →
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
