import type { GamingAccount, GamingDevice } from '../api/pgsharp-api';
import { formatBs } from '../../dashboard/lib/dashboard-metrics';
import { ActionMenu } from '../../../shared/ui';
import { regionFromWhatsapp } from '../lib/whatsapp-region';
import { PrepaidBadge, PendingPriceBadge } from './slot-action-dialogs';
import { buildPgsharpRenewalReminderTemplate } from '@ms360/shared';

type AccountDevicesTableProps = {
  account: GamingAccount;
  selected: string[];
  onToggleDevice: (deviceId: string) => void;
  onAssignClick: (deviceId: string) => void;
  onEditClick: (deviceId: string) => void;
  onReleaseClick: (device: GamingDevice) => void;
  onDeleteClick: (device: GamingDevice) => void;
  onDeliveryMessageClick: (device: GamingDevice) => void;
  onReportPriceClick: (device: GamingDevice) => void;
  onNotifyRenewalClick?: (device: GamingDevice) => void;
};

type SlotActionHandlers = {
  onEditClick: (deviceId: string) => void;
  onReleaseClick: (device: GamingDevice) => void;
  onDeleteClick: (device: GamingDevice) => void;
  onDeliveryMessageClick: (device: GamingDevice) => void;
  onReportPriceClick: (device: GamingDevice) => void;
  onNotifyRenewalClick?: (device: GamingDevice) => void;
};

function SlotStatusBadge({ device }: { device: GamingDevice }) {
  if (device.notes?.includes('Migrado')) {
    return (
      <span className="inline-flex rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
        Migrado
      </span>
    );
  }
  const occupied = device.status === 'OCCUPIED';
  return (
    <span
      className={[
        'inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold',
        occupied
          ? 'bg-brand-soft text-brand'
          : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
      ].join(' ')}
    >
      {occupied ? 'Ocupado' : 'Libre'}
    </span>
  );
}

function IconWhatsApp({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M9.2 9.3c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .5.4l.7 1.7c.1.2 0 .4-.1.6l-.4.5c-.1.1-.1.3 0 .4.4.7 1.1 1.4 1.9 1.9.1.1.3.1.4 0l.5-.4c.2-.1.4-.2.6-.1l1.7.7c.3.1.4.3.4.5v.5c0 .3 0 .5-.4.7A3.6 3.6 0 0 1 14 16a6.2 6.2 0 0 1-4.8-4.8 3.6 3.6 0 0 1 .1-1.9Z"
        fill="currentColor"
      />
    </svg>
  );
}

function IconCopy({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect
        x="8"
        y="8"
        width="11"
        height="11"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M6.5 15H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function waLink(whatsapp: string): string {
  const digits = whatsapp.replace(/\D/g, '');
  return `https://wa.me/${digits}`;
}

function SlotActions({
  device,
  account,
  onAssignClick,
  onEditClick,
  onReleaseClick,
  onDeleteClick,
  onDeliveryMessageClick,
  onReportPriceClick,
  onNotifyRenewalClick,
}: {
  device: GamingDevice;
  account: GamingAccount;
  onAssignClick: (deviceId: string) => void;
} & SlotActionHandlers) {
  const isMigrated = device.notes?.includes('Migrado');
  if (isMigrated) {
    return (
      <div className="flex items-center gap-1.5 whitespace-nowrap">
        {device.customerWhatsapp ? (
          <>
            <a
              href={waLink(device.customerWhatsapp)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-emerald-700 transition hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
              title="Abrir WhatsApp"
              aria-label="Abrir WhatsApp"
            >
              <IconWhatsApp className="h-4 w-4" />
            </a>
            <button
              type="button"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-fg-muted transition hover:bg-brand-soft hover:text-brand"
              title="Copiar número"
              aria-label="Copiar número"
              onClick={() =>
                void navigator.clipboard.writeText(device.customerWhatsapp!)
              }
            >
              <IconCopy className="h-3.5 w-3.5" />
            </button>
          </>
        ) : null}
        <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
          Migrado
        </span>
      </div>
    );
  }

  if (device.status === 'AVAILABLE') {
    return (
      <div className="flex items-center gap-1.5 whitespace-nowrap">
        <button
          type="button"
          onClick={() => onAssignClick(device.id)}
          className="inline-flex items-center rounded-lg bg-brand px-2.5 py-1.5 text-[12px] font-medium text-white transition hover:brightness-110"
        >
          Asignar
        </button>
        <ActionMenu
          label={`Acciones de ${device.deviceLabel}`}
          items={[
            {
              id: 'delete',
              label: 'Eliminar slot',
              tone: 'danger',
              onSelect: () => onDeleteClick(device),
            },
          ]}
        />
      </div>
    );
  }

  if (!device.customerWhatsapp) {
    return <span className="text-fg-muted">—</span>;
  }

  const hasAdvance = device.customerAdvanceBalance > 0;

  return (
    <div className="flex items-center gap-1.5 whitespace-nowrap">
      {onNotifyRenewalClick ? (
        <button
          type="button"
          onClick={() => onNotifyRenewalClick(device)}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-50/50 px-2 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100/70 dark:border-emerald-500/20 dark:bg-emerald-950/30 dark:text-emerald-300 dark:hover:bg-emerald-950/60"
          title="Notificar renovación por WhatsApp (Green-API)"
        >
          <IconWhatsApp className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Notificar</span>
        </button>
      ) : null}
      <a
        href={waLink(device.customerWhatsapp)}
        target="_blank"
        rel="noreferrer"
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-emerald-700 transition hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
        title="Abrir WhatsApp"
        aria-label="Abrir WhatsApp"
      >
        <IconWhatsApp className="h-4 w-4" />
      </a>
      <button
        type="button"
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-fg-muted transition hover:bg-brand-soft hover:text-brand"
        title="Copiar número"
        aria-label="Copiar número"
        onClick={() =>
          void navigator.clipboard.writeText(device.customerWhatsapp!)
        }
      >
        <IconCopy className="h-3.5 w-3.5" />
      </button>
      <ActionMenu
        label={`Acciones de ${device.deviceLabel}`}
        items={[
          {
            id: 'edit',
            label: 'Editar datos',
            onSelect: () => onEditClick(device.id),
          },
          {
            id: 'report-price',
            label: device.pendingPriceCorrection
              ? 'Informe de precio enviado'
              : 'Reportar precio',
            onSelect: () => onReportPriceClick(device),
            disabled: device.pendingPriceCorrection,
          },
          {
            id: 'delivery-message',
            label: 'Ver mensaje',
            onSelect: () => onDeliveryMessageClick(device),
          },
          {
            id: 'copy-reminder',
            label: 'Copiar recordatorio',
            onSelect: () => {
              const text = buildPgsharpRenewalReminderTemplate({
                ...(device.customerName
                  ? { customerName: device.customerName }
                  : {}),
                ...(device.customerUsername
                  ? { customerUsername: device.customerUsername }
                  : {}),
                expiresOn: account.accountEndDate,
              });
              void navigator.clipboard.writeText(text);
            },
          },
          ...(device.customerId
            ? [
                {
                  id: 'customer-profile',
                  label: hasAdvance
                    ? 'Ver adelanto en Clientes'
                    : 'Ver cliente',
                  onSelect: () => {
                    window.location.assign(`/app/clientes/${device.customerId}`);
                  },
                },
              ]
            : []),
          {
            id: 'release',
            label: 'Liberar slot',
            tone: 'danger' as const,
            onSelect: () => onReleaseClick(device),
          },
        ]}
      />
    </div>
  );
}

function ClientCell({ device }: { device: GamingDevice }) {
  if (!device.customerWhatsapp) {
    return <span className="text-fg-muted">—</span>;
  }
  const region = regionFromWhatsapp(device.customerWhatsapp);
  const isMigrated = device.notes?.includes('Migrado');
  return (
    <div className="min-w-0">
      <p className="flex min-w-0 items-center gap-1.5 font-semibold text-fg">
        <span className="shrink-0 text-base leading-none" title={region.label}>
          {region.flag}
        </span>
        <span className="truncate font-mono text-[13px]">
          {device.customerWhatsapp}
        </span>
      </p>
      <p className="mt-0.5 text-[11px] text-fg-muted">
        {region.iso} · {region.label}
        {isMigrated ? (
          <span className="ml-1.5 font-medium text-blue-600 dark:text-blue-400">
            · Migrado
          </span>
        ) : null}
      </p>
    </div>
  );
}

function SlotMobileCard({
  device,
  account,
  selected,
  onToggleDevice,
  onAssignClick,
  onEditClick,
  onReleaseClick,
  onDeleteClick,
  onDeliveryMessageClick,
  onReportPriceClick,
  onNotifyRenewalClick,
}: {
  device: GamingDevice;
  account: GamingAccount;
  selected: boolean;
  onToggleDevice: (deviceId: string) => void;
  onAssignClick: (deviceId: string) => void;
} & SlotActionHandlers) {
  return (
    <article className="min-w-0 max-w-full rounded-xl border border-border/80 bg-surface p-3 shadow-[0_6px_16px_rgba(40,10,10,0.04)]">
      <div className="flex min-w-0 items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {device.status === 'OCCUPIED' ? (
            <input
              type="checkbox"
              className="mt-0.5 size-4 accent-(--brand)"
              checked={selected}
              onChange={() => onToggleDevice(device.id)}
              aria-label={`Seleccionar ${device.deviceLabel}`}
            />
          ) : (
            <span className="size-4 shrink-0" aria-hidden />
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-fg">{device.deviceLabel}</p>
            {device.pricePaid != null ? (
              <p className="text-[12px] tabular-nums text-fg-muted">
                {formatBs(device.pricePaid)}
              </p>
            ) : null}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <SlotStatusBadge device={device} />
          <PrepaidBadge device={device} />
          <PendingPriceBadge device={device} />
        </div>
      </div>

      <div className="mt-2.5 min-w-0">
        <p className="text-[11px] tracking-wide text-fg-muted uppercase">
          Cliente
        </p>
        <div className="mt-1">
          <ClientCell device={device} />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-end border-t border-border/70 pt-2.5">
        <SlotActions
          device={device}
          account={account}
          onAssignClick={onAssignClick}
          onEditClick={onEditClick}
          onReleaseClick={onReleaseClick}
          onDeleteClick={onDeleteClick}
          onDeliveryMessageClick={onDeliveryMessageClick}
          onReportPriceClick={onReportPriceClick}
          onNotifyRenewalClick={onNotifyRenewalClick}
        />
      </div>
    </article>
  );
}

export function AccountDevicesTable({
  account,
  selected,
  onToggleDevice,
  onAssignClick,
  onEditClick,
  onReleaseClick,
  onDeleteClick,
  onDeliveryMessageClick,
  onReportPriceClick,
  onNotifyRenewalClick,
}: AccountDevicesTableProps) {
  const devices = [...account.devices].sort((a, b) =>
    a.deviceLabel.localeCompare(b.deviceLabel, 'es'),
  );

  return (
    <section className="w-full min-w-0 rounded-2xl border border-border/80 bg-surface shadow-[0_8px_24px_rgba(40,10,10,0.04)]">
      <div className="flex items-center justify-between gap-2 border-b border-border/70 px-4 py-3 sm:px-5">
        <h2 className="font-display text-base font-semibold text-fg">Slots</h2>
        <p className="text-[12px] text-fg-muted">
          {account.availableSlots} libre
          {account.availableSlots === 1 ? '' : 's'} · {account.maxDevices} total
        </p>
      </div>

      <ul className="grid w-full min-w-0 grid-cols-1 gap-2.5 p-3 lg:hidden">
        {devices.map((device) => (
          <li key={device.id} className="min-w-0">
            <SlotMobileCard
              device={device}
              account={account}
              selected={selected.includes(device.id)}
              onToggleDevice={onToggleDevice}
              onAssignClick={onAssignClick}
              onEditClick={onEditClick}
              onReleaseClick={onReleaseClick}
              onDeleteClick={onDeleteClick}
              onDeliveryMessageClick={onDeliveryMessageClick}
              onReportPriceClick={onReportPriceClick}
              onNotifyRenewalClick={onNotifyRenewalClick}
            />
          </li>
        ))}
      </ul>

      <div className="hidden w-full min-w-0 lg:block">
        <table className="w-full table-fixed text-left text-sm">
          <thead>
            <tr className="bg-[color-mix(in_srgb,var(--brand)_7%,var(--surface))] text-[11px] font-semibold tracking-wide text-[#9a4a4a] uppercase dark:text-[#e0a8a8]">
              <th className="w-12 px-4 py-3.5 font-semibold xl:px-5">Sel</th>
              <th className="w-[12%] px-3 py-3.5 font-semibold">Slot</th>
              <th className="w-[26%] px-3 py-3.5 font-semibold">Cliente</th>
              <th className="w-[12%] px-3 py-3.5 font-semibold">Precio</th>
              <th className="w-[12%] px-3 py-3.5 font-semibold">Estado</th>
              <th className="w-[210px] xl:w-[220px] px-3 py-3.5 font-semibold xl:px-5">
                Acción
              </th>
            </tr>
          </thead>
          <tbody>
            {devices.map((device) => (
              <tr
                key={device.id}
                className="border-t border-border/70 transition hover:bg-brand-soft/30"
              >
                <td className="px-4 py-3.5 xl:px-5">
                  {device.status === 'OCCUPIED' ? (
                    <input
                      type="checkbox"
                      className="size-4 accent-(--brand)"
                      checked={selected.includes(device.id)}
                      onChange={() => onToggleDevice(device.id)}
                      aria-label={`Seleccionar ${device.deviceLabel}`}
                    />
                  ) : null}
                </td>
                <td className="px-3 py-3.5 font-semibold text-fg">
                  {device.deviceLabel}
                </td>
                <td className="px-3 py-3.5">
                  <ClientCell device={device} />
                </td>
                <td className="px-3 py-3.5 font-semibold tabular-nums text-fg">
                  {device.pricePaid != null ? formatBs(device.pricePaid) : '—'}
                </td>
                <td className="px-3 py-3.5">
                  <div className="flex flex-col items-start gap-1">
                    <SlotStatusBadge device={device} />
                    <PrepaidBadge device={device} />
                    <PendingPriceBadge device={device} />
                  </div>
                </td>
                <td className="px-3 py-3.5 xl:px-5 whitespace-nowrap">
                  <SlotActions
                    device={device}
                    account={account}
                    onAssignClick={onAssignClick}
                    onEditClick={onEditClick}
                    onReleaseClick={onReleaseClick}
                    onDeleteClick={onDeleteClick}
                    onDeliveryMessageClick={onDeliveryMessageClick}
                    onReportPriceClick={onReportPriceClick}
                    onNotifyRenewalClick={onNotifyRenewalClick}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
