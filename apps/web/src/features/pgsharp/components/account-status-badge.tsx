import type { AccountHealth } from '../../dashboard/lib/dashboard-metrics';

const STYLES: Record<AccountHealth, string> = {
  activo:
    'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
  pendiente:
    'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200',
  expirado: 'bg-brand-soft text-brand',
};

const LABELS: Record<AccountHealth, string> = {
  activo: 'Activo',
  pendiente: 'Por vencer',
  expirado: 'Expirado',
};

export function AccountStatusBadge({ estado }: { estado: AccountHealth }) {
  return (
    <span
      className={[
        'inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold',
        STYLES[estado],
      ].join(' ')}
    >
      {LABELS[estado]}
    </span>
  );
}
