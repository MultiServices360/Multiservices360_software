import type { GamingAccount } from '../api/pgsharp-api';

type AccountDevicesTableProps = {
  account: GamingAccount;
  selected: string[];
  onToggleDevice: (deviceId: string) => void;
  onAssignClick: (deviceId: string) => void;
};

export function AccountDevicesTable({
  account,
  selected,
  onToggleDevice,
  onAssignClick,
}: AccountDevicesTableProps) {
  return (
    <section className="overflow-hidden rounded border border-slate-200 bg-white">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-3 py-2 font-medium">Sel</th>
            <th className="px-3 py-2 font-medium">Slot</th>
            <th className="px-3 py-2 font-medium">Estado</th>
            <th className="px-3 py-2 font-medium">Cliente</th>
            <th className="px-3 py-2 font-medium">Acción</th>
          </tr>
        </thead>
        <tbody>
          {account.devices.map((device) => (
            <tr
              key={device.id}
              className="border-b border-slate-100 last:border-0"
            >
              <td className="px-3 py-2">
                {device.status === 'OCCUPIED' ? (
                  <input
                    type="checkbox"
                    checked={selected.includes(device.id)}
                    onChange={() => onToggleDevice(device.id)}
                  />
                ) : null}
              </td>
              <td className="px-3 py-2">{device.deviceLabel}</td>
              <td className="px-3 py-2">{device.status}</td>
              <td className="px-3 py-2">
                {device.customerWhatsapp ?? '—'}
                {device.pricePaid != null ? (
                  <div className="text-xs text-slate-500">
                    Bs {device.pricePaid}
                  </div>
                ) : null}
              </td>
              <td className="px-3 py-2">
                {device.status === 'AVAILABLE' ? (
                  <button
                    type="button"
                    className="underline"
                    onClick={() => onAssignClick(device.id)}
                  >
                    Asignar
                  </button>
                ) : (
                  <span className="text-slate-400">—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
