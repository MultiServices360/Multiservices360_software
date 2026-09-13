import {
  useMemo,
  type ReactNode,
} from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import {
  buildMonthlySeries,
  buildRecentRows,
  buildWeeklyRenewals,
  formatBs,
  formatCompactBs,
  monthRangeLabel,
  summarizeMonthRevenue,
  totalSlots,
  type AccountHealth,
} from '../../features/dashboard/lib/dashboard-metrics';
import { useAuthStore } from '../../features/auth/store/auth-store';
import { useDashboardHome } from '../../features/pgsharp/hooks/use-pgsharp-queries';
import { getErrorMessage } from '../../shared/lib/zod-client';

function IconUsers({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M3.5 19c.7-3 2.8-4.5 5.5-4.5S14 16 14.5 19"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="16.5" cy="9" r="2.25" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M15.2 14.5c1.8.3 3.2 1.5 3.8 3.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconTrend({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 16.5 9.5 11l3.5 3.5L20 7.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.5 7.5H20V13"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconRenew({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M20 12a8 8 0 1 1-2.3-5.6"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M20 4v5h-5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconPulse({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M3 12h3.5l2-5 3.5 10 2.5-5H21"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StatusBadge({ estado }: { estado: AccountHealth }) {
  const styles: Record<AccountHealth, string> = {
    activo: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
    pendiente: 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200',
    expirado: 'bg-brand-soft text-brand',
  };
  const label: Record<AccountHealth, string> = {
    activo: 'Activo',
    pendiente: 'Por vencer',
    expirado: 'Expirado',
  };
  return (
    <span
      className={[
        'inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold',
        styles[estado],
      ].join(' ')}
    >
      {label[estado]}
    </span>
  );
}

function KpiCard({
  label,
  value,
  detail,
  trend,
  trendUp,
  icon,
  featured,
  to,
}: {
  label: string;
  value: string;
  detail: string;
  trend: string;
  trendUp: boolean;
  icon: ReactNode;
  featured?: boolean;
  to?: string;
}) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-fg-muted">{label}</p>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
          {icon}
        </span>
      </div>
      <p className="mt-3 font-display text-[2rem] leading-none font-semibold tracking-tight text-fg tabular-nums">
        {value}
      </p>
      <p className="mt-2 text-[13px] text-fg-muted">{detail}</p>
      <p
        className={[
          'mt-3 text-[12px] font-medium',
          trendUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-brand',
        ].join(' ')}
      >
        {trendUp ? '▲' : '▼'} {trend}
      </p>
    </>
  );

  const className = [
    'block rounded-2xl border bg-surface p-5 transition duration-300',
    featured
      ? 'border-brand/25 shadow-[0_10px_30px_rgba(235,3,9,0.12)] ring-1 ring-brand/15'
      : 'border-border/80 shadow-[0_8px_24px_rgba(40,10,10,0.04)] hover:border-brand/30 hover:shadow-[0_12px_28px_rgba(235,3,9,0.08)]',
  ].join(' ');

  if (to) {
    return (
      <Link to={to} className={className}>
        {body}
      </Link>
    );
  }

  return <div className={className}>{body}</div>;
}

function ChartCard({
  title,
  subtitle,
  badge,
  children,
}: {
  title: string;
  subtitle: string;
  badge?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border/80 bg-surface p-5 shadow-[0_8px_24px_rgba(40,10,10,0.04)]">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-fg">{title}</h2>
          <p className="text-[13px] text-fg-muted">{subtitle}</p>
        </div>
        {badge ? (
          <span className="rounded-full border border-border bg-sidebar px-3 py-1 text-[11px] font-medium text-fg-muted">
            {badge}
          </span>
        ) : null}
      </div>
      <div className="h-55 w-full">{children}</div>
    </section>
  );
}

export function HomePage() {
  const user = useAuthStore((s) => s.user);
  const { data, error: queryError } = useDashboardHome();

  const metrics = data?.metrics ?? null;
  const accounts = data?.accounts ?? [];
  const expiring = data?.expiring ?? [];
  const expired = data?.expired ?? [];
  const error = queryError
    ? getErrorMessage(queryError, 'No se pudieron cargar las métricas')
    : null;

  const monthly = useMemo(() => buildMonthlySeries(accounts), [accounts]);
  const weekly = useMemo(
    () => buildWeeklyRenewals([...expiring, ...expired, ...accounts]),
    [accounts, expiring, expired],
  );
  const recentRows = useMemo(
    () => buildRecentRows([...expiring, ...expired, ...accounts], 6),
    [accounts, expiring, expired],
  );

  const monthRevenue = useMemo(
    () => summarizeMonthRevenue(accounts),
    [accounts],
  );
  const monthTrend = useMemo(() => {
    if (monthRevenue.previous > 0) {
      const delta =
        ((monthRevenue.current - monthRevenue.previous) /
          monthRevenue.previous) *
        100;
      return {
        text: `${delta >= 0 ? '+' : ''}${delta.toFixed(0)}% vs mes anterior`,
        up: delta >= 0,
      };
    }
    if (monthRevenue.current > 0) {
      return { text: 'sin ingresos el mes anterior', up: true };
    }
    return { text: 'sin ingresos registrados', up: true };
  }, [monthRevenue]);
  const slotsTotal = metrics ? totalSlots(metrics) : 0;
  const occupied = metrics?.occupiedSlots ?? 0;
  const pendingMail = user ? !user.isEmailVerified : false;

  if (!user) return null;

  const today = new Date().toLocaleDateString('es-BO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const healthPct =
    metrics == null
      ? null
      : Math.max(
          0,
          Math.min(
            100,
            100 - Math.min(8, metrics.accountsExpiringSoon) * 0.8,
          ),
        );

  return (
    <div className="relative space-y-6 animate-[dashIn_420ms_ease-out]">
      <style>{`
        @keyframes dashIn {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div>
        <h1 className="font-display text-[2rem] leading-tight font-semibold tracking-tight text-fg sm:text-[2.15rem]">
          Panel de Control
        </h1>
        <p className="mt-1 text-sm text-fg-muted">
          Resumen general — {today}
        </p>
      </div>

      {pendingMail ? (
        <div className="rounded-xl border border-amber-400/50 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
          Tu correo todavía no está verificado. Revisá tu bandeja o usá las
          notificaciones (campana) para reenviar el mensaje.
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          featured
          to="/app/pgsharp"
          label="Slots ocupados"
          value={metrics ? occupied.toLocaleString('es-BO') : '…'}
          detail={`de ${slotsTotal || '…'} totales`}
          trend={`${metrics?.activeAccounts ?? '…'} KEY activas`}
          trendUp
          icon={<IconUsers className="size-4.5" />}
        />
        <KpiCard
          to="/app/finanzas"
          label={`Facturación — ${new Date().toLocaleDateString('es-BO', { month: 'short' }).toUpperCase()}`}
          value={metrics ? formatCompactBs(monthRevenue.currentRevenue) : '…'}
          detail={
            metrics
              ? `Ganancia neta: ${formatCompactBs(monthRevenue.currentProfit)} • Costo: ${formatCompactBs(monthRevenue.currentCost)}`
              : '…'
          }
          trend={`${monthRevenue.currentProfit >= 0 ? '+' : ''}${formatBs(monthRevenue.currentProfit)} neta (${monthTrend.text})`}
          trendUp={monthRevenue.currentProfit >= 0}
          icon={<IconTrend className="size-4.5" />}
        />
        <KpiCard
          to="/app/pgsharp/renovaciones"
          label="Renovaciones"
          value={metrics ? String(metrics.accountsExpiringSoon) : '…'}
          detail={`${expired.length} expiradas en tablero`}
          trend="ventana 4 días"
          trendUp={(metrics?.accountsExpiringSoon ?? 0) === 0}
          icon={<IconRenew className="size-4.5" />}
        />
        <KpiCard
          label="Health del sistema"
          value={healthPct != null ? `${healthPct.toFixed(1)}%` : '…'}
          detail={
            (metrics?.accountsExpiringSoon ?? 0) > 0
              ? `${metrics?.accountsExpiringSoon} KEY por renovar`
              : 'Servicios operativos'
          }
          trend={
            (metrics?.accountsExpiringSoon ?? 0) > 0
              ? 'atención en renovaciones'
              : 'sin degradación'
          }
          trendUp={(metrics?.accountsExpiringSoon ?? 0) === 0}
          icon={<IconPulse className="size-4.5" />}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <ChartCard
          title="Facturación & Ganancia Neta"
          subtitle="Últimos 7 meses (Cobrado vs Ganancia real)"
          badge={monthRangeLabel(6)}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthly} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="ingresosFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#EB0309" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#EB0309" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="gananciaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#10B981" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" strokeDasharray="4 6" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: 'var(--fg-muted)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: 'var(--fg-muted)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={45}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid var(--border)',
                  background: 'var(--surface)',
                  fontSize: 12,
                }}
                formatter={(value, name) => {
                  const n = typeof value === 'number' ? value : Number(value);
                  if (name === 'ingresos') return [formatBs(n), 'Facturación'];
                  if (name === 'ganancia') return [formatBs(n), 'Ganancia Neta'];
                  if (name === 'costo') return [formatBs(n), 'Costo KEYs'];
                  return [n, 'Usuarios'];
                }}
              />
              <Area
                type="monotone"
                dataKey="ingresos"
                stroke="#EB0309"
                strokeWidth={2.5}
                fill="url(#ingresosFill)"
                animationDuration={700}
                name="ingresos"
              />
              <Area
                type="monotone"
                dataKey="ganancia"
                stroke="#10B981"
                strokeWidth={2.5}
                fill="url(#gananciaFill)"
                animationDuration={700}
                name="ganancia"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Renovaciones / Semana" subtitle="Esta semana">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weekly} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="4 6" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: 'var(--fg-muted)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: 'var(--fg-muted)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={28}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid var(--border)',
                  background: 'var(--surface)',
                  fontSize: 12,
                }}
                formatter={(value) => [value, 'Cuentas']}
              />
              <Bar
                dataKey="value"
                fill="#EB0309"
                radius={[6, 6, 0, 0]}
                animationDuration={700}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <section className="overflow-hidden rounded-2xl border border-border/80 bg-surface shadow-[0_8px_24px_rgba(40,10,10,0.04)]">
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <h2 className="font-display text-lg font-semibold text-fg">
            Renovaciones recientes
          </h2>
          <Link
            to="/app/pgsharp/renovaciones"
            className="text-sm font-medium text-brand transition hover:opacity-80"
          >
            Ver todas →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-180 text-left text-sm">
            <thead>
              <tr className="bg-[color-mix(in_srgb,var(--brand)_7%,var(--surface))] text-[11px] font-semibold tracking-wide text-fg-muted uppercase">
                <th className="px-5 py-3 font-semibold">ID</th>
                <th className="px-3 py-3 font-semibold">Usuario</th>
                <th className="px-3 py-3 font-semibold">Plan</th>
                <th className="px-3 py-3 font-semibold">Monto</th>
                <th className="px-3 py-3 font-semibold">Plataforma</th>
                <th className="px-3 py-3 font-semibold">Estado</th>
                <th className="px-5 py-3 font-semibold">Vence</th>
              </tr>
            </thead>
            <tbody>
              {recentRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-fg-muted">
                    Todavía no hay cuentas para mostrar
                  </td>
                </tr>
              ) : (
                recentRows.map((row) => (
                  <tr
                    key={row.accountDbId}
                    className="border-t border-border/70 transition hover:bg-brand-soft/30"
                  >
                    <td className="px-5 py-3.5 font-mono text-[12px] text-fg-muted">
                      <Link
                        to={`/app/pgsharp/${row.accountDbId}`}
                        className="hover:text-brand"
                      >
                        {row.id}
                      </Link>
                    </td>
                    <td className="px-3 py-3.5 font-semibold text-fg">
                      {row.usuario}
                    </td>
                    <td className="px-3 py-3.5 text-[#9a4a4a] dark:text-[#e0a8a8]">
                      {row.plan}
                    </td>
                    <td className="px-3 py-3.5 font-semibold tabular-nums text-fg">
                      {row.monto != null ? formatBs(row.monto) : '—'}
                    </td>
                    <td className="px-3 py-3.5 text-fg-muted">{row.region}</td>
                    <td className="px-3 py-3.5">
                      <StatusBadge estado={row.estado} />
                    </td>
                    <td className="px-5 py-3.5 text-fg-muted">{row.fecha}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {error ? <p className="text-sm text-brand">{error}</p> : null}

      <Link
        to="/app/settings"
        className="fixed right-6 bottom-6 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-lg text-fg-muted shadow-[0_8px_24px_rgba(40,10,10,0.12)] transition hover:border-brand/40 hover:text-brand"
        title="Ayuda / Configuración"
        aria-label="Ayuda"
      >
        ?
      </Link>
    </div>
  );
}
