import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';

import { ApiError } from '../../../shared/api/client';
import { lookupGaming, type GamingAccount } from '../api/pgsharp-api';

export function LookupPage() {
  const [q, setQ] = useState('');
  const [result, setResult] = useState<{
    matchedBy: string;
    claimId: string | null;
    account: GamingAccount;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await lookupGaming(q);
      setResult(data);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'No se encontró el reclamo',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <Link className="text-sm underline" to="/app/pgsharp/renovaciones">
          ← Renovaciones
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Buscar KEY / ID reclamos
        </h1>
      </div>

      <form className="flex gap-2" onSubmit={(e) => void onSubmit(e)}>
        <input
          className="flex-1 rounded border border-slate-300 px-3 py-2 text-sm"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="KEY o claimId"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-60"
        >
          Buscar
        </button>
      </form>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      {result ? (
        <div className="rounded border border-slate-200 bg-white p-4 text-sm">
          <p>
            Coincide por <strong>{result.matchedBy}</strong>
            {result.claimId ? (
              <>
                {' '}
                · claimId{' '}
                <span className="font-mono text-xs">{result.claimId}</span>
              </>
            ) : null}
          </p>
          <p className="mt-2 font-mono text-xs">{result.account.pgsharpKey}</p>
          <Link
            className="mt-3 inline-block underline"
            to={`/app/pgsharp/${result.account.id}`}
          >
            Abrir detalle
          </Link>
        </div>
      ) : null}
    </div>
  );
}
