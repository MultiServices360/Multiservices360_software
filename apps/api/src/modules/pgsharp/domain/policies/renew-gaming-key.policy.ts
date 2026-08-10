import type { GamingAccount } from '../entities/gaming-account.entity';
import {
  ProductNotFoundError,
  RenewRequiresAllOccupiedError,
} from '../errors/pgsharp.errors';

export function assertAllOccupiedDevicesRenew(
  account: GamingAccount,
  renewingDeviceIds: string[],
): void {
  const occupied = account.devices.filter((d) => d.status === 'OCCUPIED');
  const occupiedIds = new Set(occupied.map((d) => d.id));
  const renewing = new Set(renewingDeviceIds);

  if (
    occupiedIds.size === 0 ||
    occupiedIds.size !== renewing.size ||
    [...occupiedIds].some((id) => !renewing.has(id))
  ) {
    throw new RenewRequiresAllOccupiedError();
  }
}

export function assertRedeliverProductProvided(
  redeliver: boolean,
  productId: string | undefined,
): void {
  if (redeliver && !productId) {
    throw new ProductNotFoundError('missing');
  }
}
