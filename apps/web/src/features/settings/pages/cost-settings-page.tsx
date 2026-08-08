import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { useAuthStore } from '../../auth/store/auth-store';
import { computeKeyCostBs } from '../../../shared/lib/key-cost';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import { getAppSettings, updateAppSettings } from '../api/settings-api';

function parsePositive(value: string): number | null {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n;
}

function parseNonNegative(value: string): number | null {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}

export function CostSettingsPage() {
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'ADMIN';

  const [usdBolivianoRate, setUsdBolivianoRate] = useState('');
  const [defaultKeyCostUsd, setDefaultKeyCostUsd] = useState('5');
  const [defaultSlotSalePriceBs, setDefaultSlotSalePriceBs] = useState('22');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const settings = await getAppSettings();
        if (cancelled) return;
        setUsdBolivianoRate(
          settings.usdBolivianoRate > 0 ? String(settings.usdBolivianoRate) : '',
        );
        setDefaultKeyCostUsd(String(settings.defaultKeyCostUsd));
        setDefaultSlotSalePriceBs(String(settings.defaultSlotSalePriceBs));
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err, 'No se pudo cargar los costos'));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const previewUsd = parsePositive(defaultKeyCostUsd);
  const previewRate = parsePositive(usdBolivianoRate);
  let previewBs: number | null = null;
  if (previewUsd != null && previewRate != null) {
    try {
      previewBs = computeKeyCostBs(previewUsd, previewRate);
    } catch {
      previewBs = null;
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!isAdmin) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const rate = parseNonNegative(usdBolivianoRate);
      const keyUsd = parsePositive(defaultKeyCostUsd);
      const slotBs = parsePositive(defaultSlotSalePriceBs);
      if (rate == null || keyUsd == null || slotBs == null) {
        setError('Revisá tasa, costo KEY (USD) y precio del slot');
        return;
      }

      const settings = await updateAppSettings({
        usdBolivianoRate: rate,
        defaultKeyCostUsd: keyUsd,
        defaultSlotSalePriceBs: slotBs,
      });
      setUsdBolivianoRate(
        settings.usdBolivianoRate > 0 ? String(settings.usdBolivianoRate) : '',
      );
      setDefaultKeyCostUsd(String(settings.defaultKeyCostUsd));
      setDefaultSlotSalePriceBs(String(settings.defaultSlotSalePriceBs));
      setMessage('Costos guardados. Las KEY nuevas usarán estos defaults.');
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo guardar'));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-slate-600">Cargando…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link className="text-sm underline" to="/app/settings">
            ← Empresa
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            Costos KEY
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Tasa del día y defaults al crear o migrar. El costo histórico se
            congela en cada KEY.
          </p>
        </div>
      </div>

      <form
        className="max-w-xl space-y-3 rounded border border-slate-200 bg-white p-4"
        onSubmit={(e) => void onSubmit(e)}
      >
        <label className="block space-y-1 text-sm">
          <span className="font-medium text-slate-700">
            Tasa Bs / USD (del día)
          </span>
          <input
            className="w-full rounded border border-slate-300 px-3 py-2"
            type="number"
            step="0.01"
            min="0"
            value={usdBolivianoRate}
            onChange={(e) => setUsdBolivianoRate(e.target.value)}
            disabled={!isAdmin}
            placeholder="ej. 11.86"
            required
          />
        </label>

        <label className="block space-y-1 text-sm">
          <span className="font-medium text-slate-700">
            Costo default KEY (USD)
          </span>
          <input
            className="w-full rounded border border-slate-300 px-3 py-2"
            type="number"
            step="0.01"
            min="0.01"
            value={defaultKeyCostUsd}
            onChange={(e) => setDefaultKeyCostUsd(e.target.value)}
            disabled={!isAdmin}
            required
          />
        </label>

        <label className="block space-y-1 text-sm">
          <span className="font-medium text-slate-700">
            Precio default slot (Bs)
          </span>
          <input
            className="w-full rounded border border-slate-300 px-3 py-2"
            type="number"
            step="0.01"
            min="0.01"
            value={defaultSlotSalePriceBs}
            onChange={(e) => setDefaultSlotSalePriceBs(e.target.value)}
            disabled={!isAdmin}
            required
          />
        </label>

        {previewBs != null ? (
          <p className="rounded bg-slate-50 px-3 py-2 text-sm text-slate-700">
            Prefill al crear KEY:{' '}
            <span className="font-semibold tabular-nums">
              ${previewUsd} × {previewRate} = {previewBs} Bs
            </span>
          </p>
        ) : null}

        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        {message ? <p className="text-sm text-emerald-700">{message}</p> : null}

        {isAdmin ? (
          <button
            type="submit"
            disabled={saving}
            className="rounded bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-60"
          >
            {saving ? 'Guardando…' : 'Guardar costos'}
          </button>
        ) : (
          <p className="text-xs text-slate-500">
            Solo ADMIN puede editar. Los valores se usan al prellenar nuevas KEY.
          </p>
        )}
      </form>
    </div>
  );
}
