import type { AccountHealth } from '../../dashboard/lib/dashboard-metrics';

const STYLES: Record<AccountHealth, { tone: string; dot: string }> = {
  activo: {
    tone: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
    dot: 'bg-emerald-500',
  },
  pendiente: {
    tone: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
    dot: 'bg-amber-500',
  },
  expirado: {
    tone: 'bg-red-500/15 text-red-600 dark:text-red-400',
    dot: 'bg-red-500',
  },
};

const LABELS: Record<AccountHealth, string> = {
  activo: 'Activo',
  pendiente: 'Por vencer',
  expirado: 'Expirado',
};

export function AccountStatusBadge({ estado }: { estado: AccountHealth }) {
  const config = STYLES[estado];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold ${config.tone}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} aria-hidden />
      {LABELS[estado]}
    </span>
  );
}
