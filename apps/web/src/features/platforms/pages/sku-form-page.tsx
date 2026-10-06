import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  PLATFORM_FAMILIES,
  PLATFORM_FAMILY_LABELS,
  familiesForMenu,
  type CreatePlatformSkuDto,
  type PlatformFamily,
} from '@ms360/shared';

import { getErrorMessage } from '../../../shared/lib/zod-client';
import { Button, TextField, inputBaseClass } from '../../../shared/ui';
import {
  useCreatePlatformSku,
  usePlatformSkus,
  useUpdatePlatformSku,
} from '../hooks/use-platform-queries';
import {
  platformBase,
  routeMenuToApi,
  type PlatformRouteMenu,
} from '../lib/platform-menu';

export function PlatformSkuFormPage({
  menu,
  mode,
}: {
  menu: PlatformRouteMenu;
  mode: 'create' | 'edit';
}) {
  const navigate = useNavigate();
  const { id = '' } = useParams();
  const base = platformBase(menu);
  const apiMenu = routeMenuToApi(menu);
  const families = familiesForMenu(apiMenu);
  const { data: skus = [] } = usePlatformSkus();
  const existing = skus.find((sku) => sku.id === id);
  const createMutation = useCreatePlatformSku();
  const updateMutation = useUpdatePlatformSku();
  const [family, setFamily] = useState<PlatformFamily>(
    families[0] ?? PLATFORM_FAMILIES.STREAMING,
  );
  const [name, setName] = useState('');
  const [screenCount, setScreenCount] = useState('');
  const [durationDays, setDurationDays] = useState('30');
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const showScreens = menu === 'streaming';
  const familyHint =
    menu === 'streaming'
      ? 'El tipo ya está armado. No se crea una categoría aparte.'
      : 'El tipo ya está armado. No se crea una categoría aparte. IA es para Gemini, ChatGPT y similares.';

  useEffect(() => {
    if (!existing) return;
    setFamily(existing.family);
    setName(existing.name);
    setScreenCount(existing.screenCount ? String(existing.screenCount) : '');
    setDurationDays(String(existing.defaultDurationDays));
    setIsActive(existing.isActive);
  }, [existing]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const screens = screenCount.trim() ? Number(screenCount) : undefined;
    try {
      if (mode === 'create') {
        const dto: CreatePlatformSkuDto = {
          family,
          name: name.trim(),
          defaultDurationDays: Number(durationDays),
        };
        if (showScreens && screens !== undefined) dto.screenCount = screens;
        await createMutation.mutateAsync(dto);
      } else {
        const dto = {
          family,
          name: name.trim(),
          defaultDurationDays: Number(durationDays),
          isActive,
        };
        await updateMutation.mutateAsync({
          id,
          dto: showScreens ? { ...dto, screenCount: screens ?? null } : dto,
        });
      }
      navigate(`${base}/catalogo`);
    } catch (submitError) {
      setError(getErrorMessage(submitError, 'No se pudo guardar el producto'));
    }
  }

  const pending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl space-y-5">
      <Link to={`${base}/catalogo`} className="text-sm text-fg-muted hover:text-fg">
        ← Volver al catálogo
      </Link>
      <h1 className="font-display text-[24px] font-semibold tracking-tight text-fg">
        {mode === 'create' ? 'Nuevo producto' : 'Editar producto'}
      </h1>
      <form
        onSubmit={(event) => void onSubmit(event)}
        className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6"
      >
        <label className="block space-y-1">
          <span className="text-sm font-medium text-fg">Familia</span>
          <select
            className={`${inputBaseClass} h-10 px-3`}
            value={family}
            onChange={(event) => setFamily(event.target.value as PlatformFamily)}
          >
            {families.map((item) => (
              <option key={item} value={item}>
                {PLATFORM_FAMILY_LABELS[item]}
              </option>
            ))}
          </select>
          <span className="text-[12px] text-fg-muted">{familyHint}</span>
        </label>
        <TextField
          label="Nombre que vendés"
          value={name}
          onChange={(event) => setName(event.target.value)}
          hint="Por ejemplo Gemini o Netflix."
          required
        />
        {showScreens ? (
          <TextField
            label="Pantallas o perfiles"
            type="number"
            min={1}
            value={screenCount}
            onChange={(event) => setScreenCount(event.target.value)}
            hint="Cuántas pantallas incluye. Netflix de 1, un combo de 2."
          />
        ) : null}
        <TextField
          label="Días que dura el acceso"
          type="number"
          min={1}
          value={durationDays}
          onChange={(event) => setDurationDays(event.target.value)}
          hint="30 es un mes. 365 es un año. Al vender, este número se propone solo y se puede cambiar."
          required
        />
        {mode === 'edit' ? (
          <label className="flex items-center gap-2 text-sm text-fg">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
            />
            Activo
          </label>
        ) : null}
        {error ? <p className="text-sm text-brand">{error}</p> : null}
        <Button type="submit" disabled={pending}>
          {pending ? 'Guardando…' : 'Guardar'}
        </Button>
      </form>
    </div>
  );
}
