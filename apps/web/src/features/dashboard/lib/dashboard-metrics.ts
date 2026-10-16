import type { GamingAccount } from '../../pgsharp/api/pgsharp-api';

export type AccountHealth = 'activo' | 'pendiente' | 'expirado';

export type DashboardRow = {
  id: string;
  accountDbId: string;
  usuario: string;
  plan: string;
  monto: number | null;
  region: string;
  estado: AccountHealth;
  fecha: string;
};

const MONTH_SHORT = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
] as const;

const WEEKDAY_SHORT = [
  'Lun',
  'Mar',
  'Mié',
  'Jue',
  'Vie',
  'Sáb',
  'Dom',
] as const;

export function accountHealth(
  account: GamingAccount,
  now = new Date(),
): AccountHealth {
  const end = new Date(account.accountEndDate);
  const ms = end.getTime() - now.getTime();
  if (ms < 0) return 'expirado';
  const days = ms / (1000 * 60 * 60 * 24);
  if (days <= 4) return 'pendiente';
  return 'activo';
}

export function formatBs(value: number, decimals = 0): string {
  return new Intl.NumberFormat('es-BO', {
    style: 'currency',
    currency: 'BOB',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatCompactBs(value: number): string {
  if (value >= 1000) {
    const k = value / 1000;
    return `Bs ${k.toFixed(k >= 10 ? 0 : 1)}K`;
  }
  return formatBs(value);
}

export function totalSlots(metrics: {
  availableSlots: number;
  occupiedSlots: number;
}): number {
  return metrics.availableSlots + metrics.occupiedSlots;
}

export function accountRevenue(account: GamingAccount): number {
  if (account.margin) return account.margin.revenue;
  const occupied = account.devices.filter((d) => d.status === 'OCCUPIED');
  return occupied.reduce((s, d) => s + (d.pricePaid ?? 0), 0);
}

export function sumRevenue(accounts: GamingAccount[]): number {
  return accounts.reduce((sum, account) => sum + accountRevenue(account), 0);
}

function monthKeyOf(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}`;
}

export type MonthRevenueSummary = {
  current: number;
  currentRevenue: number;
  currentCost: number;
  currentProfit: number;
  previous: number;
  previousRevenue: number;
  previousCost: number;
  previousProfit: number;
  currentAccounts: number;
};

export function summarizeMonthRevenue(
  accounts: GamingAccount[],
  now = new Date(),
): MonthRevenueSummary {
  const currentKey = monthKeyOf(now);
  const previousKey = monthKeyOf(
    new Date(now.getFullYear(), now.getMonth() - 1, 1),
  );

  const summary: MonthRevenueSummary = {
    current: 0,
    currentRevenue: 0,
    currentCost: 0,
    currentProfit: 0,
    previous: 0,
    previousRevenue: 0,
    previousCost: 0,
    previousProfit: 0,
    currentAccounts: 0,
  };

  for (const account of accounts) {
    const start = new Date(account.accountStartDate || account.createdAt);
    const key = monthKeyOf(start);
    const rev = accountRevenue(account);
    const cost = Number(account.costPrice ?? 0);
    const profit = rev - cost;

    if (key === currentKey) {
      summary.current += rev;
      summary.currentRevenue += rev;
      summary.currentCost += cost;
      summary.currentProfit += profit;
      summary.currentAccounts += 1;
    } else if (key === previousKey) {
      summary.previous += rev;
      summary.previousRevenue += rev;
      summary.previousCost += cost;
      summary.previousProfit += profit;
    }
  }

  return summary;
}

export function buildMonthlySeries(accounts: GamingAccount[], months = 7) {
  const now = new Date();
  const buckets: {
    key: string;
    label: string;
    ingresos: number;
    ganancia: number;
    costo: number;
    usuarios: number;
  }[] = [];

  for (let i = months - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    buckets.push({
      key,
      label: MONTH_SHORT[d.getMonth()] ?? '',
      ingresos: 0,
      ganancia: 0,
      costo: 0,
      usuarios: 0,
    });
  }

  const index = new Map(buckets.map((b, i) => [b.key, i]));

  for (const account of accounts) {
    const start = new Date(account.accountStartDate || account.createdAt);
    const key = `${start.getFullYear()}-${start.getMonth()}`;
    const idx = index.get(key);
    if (idx === undefined) continue;
    const bucket = buckets[idx];
    if (!bucket) continue;

    const occupied = account.devices.filter((d) => d.status === 'OCCUPIED');
    bucket.usuarios += occupied.length || (account.isActive ? 1 : 0);

    const rev = accountRevenue(account);
    const cost = Number(account.costPrice ?? 0);
    bucket.ingresos += rev;
    bucket.costo += cost;
    bucket.ganancia += rev - cost;
  }

  return buckets;
}

export function buildWeeklyRenewals(accounts: GamingAccount[]) {
  const now = new Date();
  const startOfWeek = new Date(now);
  const day = (now.getDay() + 6) % 7; // Monday=0
  startOfWeek.setHours(0, 0, 0, 0);
  startOfWeek.setDate(now.getDate() - day);

  const counts = WEEKDAY_SHORT.map((label) => ({ label, value: 0 }));

  for (const account of accounts) {
    const end = new Date(account.accountEndDate);
    if (end < startOfWeek) continue;
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);
    if (end >= endOfWeek) continue;
    const weekday = (end.getDay() + 6) % 7;
    const bucket = counts[weekday];
    if (bucket) bucket.value += 1;
  }

  // Fallback: if no endings this week, show assignment activity by clientStartDate
  if (counts.every((c) => c.value === 0)) {
    for (const account of accounts) {
      for (const device of account.devices) {
        if (!device.clientStartDate) continue;
        const start = new Date(device.clientStartDate);
        if (start < startOfWeek) continue;
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 7);
        if (start >= endOfWeek) continue;
        const weekday = (start.getDay() + 6) % 7;
        const bucket = counts[weekday];
        if (bucket) bucket.value += 1;
      }
    }
  }

  return counts;
}

export function buildRecentRows(
  accounts: GamingAccount[],
  limit = 6,
): DashboardRow[] {
  const sorted = [...accounts].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );

  const rows: DashboardRow[] = [];

  for (const account of sorted) {
    const occupied = account.devices.filter((d) => d.status === 'OCCUPIED');
    const sample = occupied[0];
    const estado = accountHealth(account);
    const renewal = formatRenewalDate(account.accountEndDate);
    const fecha = `${renewal.label} · ${renewal.relative}`;

    rows.push({
      id: account.accountId,
      accountDbId: account.id,
      usuario:
        sample?.customerWhatsapp ??
        sample?.deviceLabel ??
        account.email.split('@')[0] ??
        '—',
      plan: account.groupLabel ?? account.platform,
      monto:
        sample?.pricePaid ??
        (occupied.length
          ? occupied.reduce((s, d) => s + (d.pricePaid ?? 0), 0) /
            occupied.length
          : null),
      region: account.platform,
      estado,
      fecha,
    });

    if (rows.length >= limit) break;
  }

  return rows;
}

export function monthRangeLabel(monthsBack = 6): string {
  const end = new Date();
  const start = new Date(end.getFullYear(), end.getMonth() - monthsBack, 1);
  return `${MONTH_SHORT[start.getMonth()]} — ${MONTH_SHORT[end.getMonth()]} ${end.getFullYear()}`;
}

const HEALTH_RANK: Record<AccountHealth, number> = {
  pendiente: 0,
  activo: 1,
  expirado: 2,
};

function calendarLocalDate(iso: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  const yearStr = match?.[1];
  const monthStr = match?.[2];
  const dayStr = match?.[3];
  if (yearStr && monthStr && dayStr) {
    return new Date(Number(yearStr), Number(monthStr) - 1, Number(dayStr));
  }
  const date = new Date(iso);
  if (
    date.getUTCHours() === 0 &&
    date.getUTCMinutes() === 0 &&
    date.getUTCSeconds() === 0
  ) {
    return new Date(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
    );
  }
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function formatRenewalDate(
  iso: string,
  now = new Date(),
): { label: string; relative: string } {
  const date = calendarLocalDate(iso);
  const label = date.toLocaleDateString('es-BO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const startDate = Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
  const startNow = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((startDate - startNow) / 86_400_000);

  let relative: string;
  if (days === 0) relative = 'Hoy';
  else if (days === -1) relative = 'Ayer';
  else if (days === 1) relative = 'Mañana';
  else if (days < 0) relative = `hace ${-days} días`;
  else relative = `en ${days} días`;

  return { label, relative };
}

export function compareRenewalsByFilter(
  aEnd: string,
  bEnd: string,
  aHealth: AccountHealth,
  bHealth: AccountHealth,
  filter: 'todos' | AccountHealth,
): number {
  if (filter === 'todos' && aHealth !== bHealth) {
    return HEALTH_RANK[aHealth] - HEALTH_RANK[bHealth];
  }

  const health = filter === 'todos' ? aHealth : filter;
  const diff = new Date(aEnd).getTime() - new Date(bEnd).getTime();
  return health === 'expirado' ? -diff : diff;
}
