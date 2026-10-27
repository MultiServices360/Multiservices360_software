import type { PlatformMenu } from '@ms360/shared';
import { formatDate } from '../../../shared/lib/format-date';

export type PlatformRouteMenu = 'streaming' | 'herramientas';

export function routeMenuToApi(menu: PlatformRouteMenu): PlatformMenu {
  return menu === 'streaming' ? 'streaming' : 'tools';
}

export function isPlatformRouteMenu(value: string | undefined): value is PlatformRouteMenu {
  return value === 'streaming' || value === 'herramientas';
}

export function platformBase(menu: PlatformRouteMenu): string {
  return `/app/plataformas/${menu}`;
}

export function formatPlatformBs(value: number): string {
  return `${new Intl.NumberFormat('es-BO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)} Bs`;
}

export function formatPlatformDate(iso: string): string {
  return formatDate(iso, 'short');
}

export function todayInLaPaz(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/La_Paz',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}
