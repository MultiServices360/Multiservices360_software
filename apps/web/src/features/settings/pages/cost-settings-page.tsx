import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { computeKeyCostBs, updateAppSettingsSchema } from '@ms360/shared';

import { useAuthStore } from '../../auth/store/auth-store';
import { getErrorMessage, safeParseClient } from '../../../shared/lib/zod-client';
import {
  useAppSettings,
  useUpdateAppSettings,
} from '../hooks/use-app-settings';

export function CostSettingsPage() {
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'ADMIN';

  const { data: settings, isLoading, error: loadError } = useAppSettings();
  const updateMutation = useUpdateAppSettings();

  const [usdBolivianoRate, setUsdBolivianoRate] = useState('');
  const [defaultKeyCostUsd, setDefaultKeyCostUsd] = useState('5');
  const [defaultSlotSalePriceBs, setDefaultSlotSalePriceBs] = useState('22');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const saving = updateMutation.isPending;

  useEffect(() => {
    if (!settings) return;
    setUsdBolivianoRate(
      settings.usdBolivianoRate > 0 ? String(settings.usdBolivianoRate) : '',
    );
    setDefaultKeyCostUsd(String(settings.defaultKeyCostUsd));
    setDefaultSlotSalePriceBs(String(settings.defaultSlotSalePriceBs));
  }, [settings]);

  const previewUsd = Number(defaultKeyCostUsd);
  const previewRate = Number(usdBolivianoRate);
  let previewBs: number | null = null;
  if (
    Number.isFinite(previewUsd) &&
    previewUsd > 0 &&
    Number.isFinite(previewRate) &&
    previewRate > 0
  ) {
    try {
      previewBs = computeKeyCostBs(previewUsd, previewRate);
    } catch {
      previewBs = null;
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!isAdmin) return;
    setError(null);
    setMessage(null);

    const parsed = safeParseClient(updateAppSettingsSchema, {
      usdBolivianoRate: Number(usdBolivianoRate),
      defaultKeyCostUsd: Number(defaultKeyCostUsd),
      defaultSlotSalePriceBs: Number(defaultSlotSalePriceBs),
    });
    if (!parsed.ok) {
      setError(parsed.message);
      return;
    }

    try {
      const updated = await updateMutation.mutateAsync(parsed.data);
      setUsdBolivianoRate(
        updated.usdBolivianoRate > 0 ? String(updated.usdBolivianoRate) : '',
      );
      setDefaultKeyCostUsd(String(updated.defaultKeyCostUsd));
      setDefaultSlotSalePriceBs(String(updated.defaultSlotSalePriceBs));
      setMessage('Costos guardados. Las KEY nuevas usarán estos defaults.');
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo guardar'));
    }
  }

  if (isLoading) {
    return <p className="text-sm text-slate-600">Cargando…</p>;
  }

  const loadErrorMessage = loadError
    ? getErrorMessage(loadError, 'No se pudo cargar los costos')
    : null;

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

        {loadErrorMessage ? (
          <p className="text-sm text-red-600">{loadErrorMessage}</p>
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
