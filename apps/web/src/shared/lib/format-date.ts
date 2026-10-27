const SPANISH_MONTHS_SHORT = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
] as const;

const SPANISH_MONTHS_LONG = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const;

/**
 * Safely parses any date representation (ISO, YYYY-MM-DD, or Date object)
 * preserving local calendar days for YYYY-MM-DD strings.
 */
export function parseCalendarDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  if (value instanceof Date) {
    return isNaN(value.getTime()) ? null : value;
  }

  // Handle YYYY-MM-DD cleanly to avoid timezone shifting
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    return new Date(year, month, day);
  }

  const parsed = new Date(value);
  return isNaN(parsed.getTime()) ? null : parsed;
}

export type DateFormatStyle = 'short' | 'long' | 'full';

/**
 * Formats a date cleanly in Spanish:
 * - 'short': "15 nov 2026"
 * - 'long': "15 de noviembre de 2026"
 * - 'full': "15 nov 2026, 14:30"
 */
export function formatDate(
  value: string | Date | null | undefined,
  style: DateFormatStyle = 'short',
): string {
  const date = parseCalendarDate(value);
  if (!date) return typeof value === 'string' ? value : '—';

  const day = date.getDate();
  const monthIdx = date.getMonth();
  const year = date.getFullYear();

  if (style === 'long') {
    return `${day} de ${SPANISH_MONTHS_LONG[monthIdx]} de ${year}`;
  }

  const shortMonth = SPANISH_MONTHS_SHORT[monthIdx];
  const dateStr = `${day} ${shortMonth} ${year}`;

  if (style === 'full') {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${dateStr}, ${hours}:${minutes}`;
  }

  return dateStr;
}

/**
 * Returns a human-friendly relative label, e.g. "en 25 días", "vence hoy", "hace 3 días".
 */
export function formatRelativeDate(
  value: string | Date | null | undefined,
  now = new Date(),
): string {
  const date = parseCalendarDate(value);
  if (!date) return '';

  const startOfNow = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diffDays = Math.round((startOfTarget - startOfNow) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'vence hoy';
  if (diffDays === 1) return 'en 1 día';
  if (diffDays > 1) return `en ${diffDays} días`;
  if (diffDays === -1) return 'venció ayer';
  return `hace ${Math.abs(diffDays)} días`;
}

/**
 * Convenience helper returning both the canonical label and the relative label:
 * { label: "15 nov 2026", relative: "en 30 días" }
 */
export function formatDateWithRelative(
  value: string | Date | null | undefined,
  now = new Date(),
): { label: string; relative: string } {
  return {
    label: formatDate(value, 'short'),
    relative: formatRelativeDate(value, now),
  };
}
