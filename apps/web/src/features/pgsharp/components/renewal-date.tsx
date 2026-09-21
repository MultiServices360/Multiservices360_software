import { formatRenewalDate } from '../../dashboard/lib/dashboard-metrics';

export function RenewalDate({
  iso,
  stacked = false,
}: {
  iso: string;
  stacked?: boolean;
}) {
  const { label, relative } = formatRenewalDate(iso);
  if (stacked) {
    return (
      <span className="inline-flex min-w-0 flex-col sm:items-end">
        <span className="tabular-nums">{label}</span>
        <span className="text-[11px] font-medium text-fg-muted">
          {relative}
        </span>
      </span>
    );
  }
  return (
    <span className="min-w-0">
      <span className="tabular-nums">{label}</span>
      <span className="text-fg-muted"> · {relative}</span>
    </span>
  );
}
