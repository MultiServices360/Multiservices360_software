import type { GamingAccount } from '../entities/gaming-account.entity';
import {
  MigrateInvalidPayerError,
  MigrateRequiresPartialPayersError,
} from '../errors/pgsharp.errors';

export function assertValidPayerDevices(
  account: GamingAccount,
  payerDeviceIds: string[],
): void {
  const occupied = account.devices.filter((d) => d.status === 'OCCUPIED');
  const occupiedIds = new Set(occupied.map((d) => d.id));

  if (payerDeviceIds.length === 0) {
    throw new MigrateInvalidPayerError();
  }
  if (payerDeviceIds.some((id) => !occupiedIds.has(id))) {
    throw new MigrateInvalidPayerError();
  }
}

export function assertPartialMigration(
  account: GamingAccount,
  payerDeviceIds: string[],
): void {
  const occupiedCount = account.devices.filter(
    (d) => d.status === 'OCCUPIED',
  ).length;
  if (payerDeviceIds.length === occupiedCount) {
    throw new MigrateRequiresPartialPayersError();
  }
}
