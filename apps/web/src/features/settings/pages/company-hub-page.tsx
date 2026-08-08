import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { useAuthStore } from '../../auth/store/auth-store';
import { getErrorMessage } from '../../../shared/lib/zod-client';
import { useThemeStore } from '../../../shared/lib/theme-store';
import { Button } from '../../../shared/ui/button';
import {
  getAppSettings,
  updateAppSettings,
  type AppSettings,
} from '../api/settings-api';

function companyInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MS';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase();
}

export function CompanyHubPage() {
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'ADMIN';
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);

  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [companyName, setCompanyName] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function reload() {
    const data = await getAppSettings();
    setSettings(data);
    setCompanyName(data.companyName ?? '');
    setLogoUrl(data.logoUrl ?? '');
  }

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        await reload();
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err, 'No se pudo cargar la configuración'));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function onSaveCompany(event: FormEvent) {
    event.preventDefault();
    if (!isAdmin) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const data = await updateAppSettings({
        companyName: companyName.trim() || null,
        logoUrl: logoUrl.trim() || null,
      });
      setSettings(data);
      setCompanyName(data.companyName ?? '');
      setLogoUrl(data.logoUrl ?? '');
      setEditing(false);
      setMessage('Datos de la empresa guardados');
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo guardar'));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-slate-600">Cargando…</p>;
  }

  const displayName = settings?.companyName?.trim() || 'Tu empresa';
  const displayLogo = settings?.logoUrl?.trim() || '';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-white text-sm font-semibold text-slate-700">
            {displayLogo ? (
              <img
                src={displayLogo}
                alt={displayName}
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              companyInitials(displayName)
            )}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-semibold tracking-tight">
              {displayName}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Identidad de la empresa y accesos de configuración.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/app/settings/costos"
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-fg"
          >
            Costos KEY
          </Link>
          {isAdmin ? (
            <Button
              variant={editing ? 'secondary' : 'primary'}
              onClick={() => {
                setEditing((v) => !v);
                setMessage(null);
                setError(null);
              }}
            >
              {editing ? 'Cancelar' : 'Editar empresa'}
            </Button>
          ) : null}
        </div>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {message ? <p className="text-sm text-emerald-700">{message}</p> : null}

      {editing ? (
        <form
          className="max-w-xl space-y-3 rounded border border-slate-200 bg-white p-4"
          onSubmit={(e) => void onSaveCompany(e)}
        >
          <h2 className="text-lg font-semibold">Datos de la empresa</h2>
          <label className="block space-y-1 text-sm">
            <span className="font-medium text-slate-700">Nombre</span>
            <input
              className="w-full rounded border border-slate-300 px-3 py-2"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Multiservices360"
              maxLength={120}
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium text-slate-700">URL del logo</span>
            <input
              className="w-full rounded border border-slate-300 px-3 py-2"
              type="text"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="https://…"
              maxLength={500}
            />            <span className="text-xs text-slate-500">
              Por ahora solo URL; la subida de archivo llega después.
            </span>
          </label>
          <button
            type="submit"
            disabled={saving}
            className="rounded bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-60"
          >
            {saving ? 'Guardando…' : 'Guardar empresa'}
          </button>
        </form>
      ) : (
        <section className="overflow-hidden rounded border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-800">Empresa</h2>
            <p className="text-xs text-slate-500">
              Nombre y logo visibles en el panel.
            </p>
          </div>
          <dl className="divide-y divide-slate-100 text-sm">
            <div className="grid gap-1 px-4 py-3 sm:grid-cols-[10rem_1fr] sm:items-center">
              <dt className="text-slate-500">Nombre</dt>
              <dd className="font-medium text-slate-900">
                {settings?.companyName?.trim() || '— Sin nombre —'}
              </dd>
            </div>
            <div className="grid gap-1 px-4 py-3 sm:grid-cols-[10rem_1fr] sm:items-center">
              <dt className="text-slate-500">Logo</dt>
              <dd className="truncate font-mono text-xs text-slate-700">
                {settings?.logoUrl?.trim() || '— Sin logo —'}
              </dd>
            </div>
          </dl>
        </section>
      )}

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          to="/app/settings/costos"
          className="rounded-xl border border-border bg-surface p-4 transition hover:border-brand/40"
        >
          <p className="text-xs uppercase tracking-wide text-fg-muted">
            Operación
          </p>
          <p className="mt-2 text-lg font-semibold text-fg">Costos KEY</p>
          <p className="mt-1 text-sm text-fg-muted">
            Tasa del día, USD de la KEY y precio default del slot.
          </p>
          {settings ? (
            <p className="mt-3 text-xs tabular-nums text-fg-muted">
              Tasa {settings.usdBolivianoRate || '—'} · KEY $
              {settings.defaultKeyCostUsd} · Slot {settings.defaultSlotSalePriceBs}{' '}
              Bs
            </p>
          ) : null}
        </Link>

        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase tracking-wide text-fg-muted">
            Apariencia
          </p>
          <p className="mt-2 text-lg font-semibold text-fg">Modo oscuro</p>
          <p className="mt-1 text-sm text-fg-muted">
            Tema guindo de la marca (no negro puro).
          </p>
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-sm text-fg">
              {theme === 'dark' ? 'Oscuro guindo' : 'Claro'}
            </span>
            <Button
              variant="secondary"
              className="!py-1.5"
              onClick={toggleTheme}
              aria-pressed={theme === 'dark'}
            >
              {theme === 'dark' ? 'Pasar a claro' : 'Pasar a oscuro'}
            </Button>
          </div>
        </div>

        <div className="rounded-xl border border-dashed border-border bg-surface-2 p-4">
          <p className="text-xs uppercase tracking-wide text-fg-muted">
            Próximamente
          </p>
          <p className="mt-2 text-lg font-semibold text-fg">Contacto</p>
          <p className="mt-1 text-sm text-fg-muted">
            WhatsApp, correo y dirección de la empresa.
          </p>
        </div>
      </section>
    </div>
  );
}
