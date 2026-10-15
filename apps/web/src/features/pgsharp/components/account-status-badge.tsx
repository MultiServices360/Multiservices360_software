import type { AccountHealth } from '../../dashboard/lib/dashboard-metrics';

const STYLES: Record<AccountHealth, string> = {
  activo: 'bg-surface-2 text-fg',
  pendiente: 'bg-brand-soft text-brand',
  expirado: 'bg-brand text-white',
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
