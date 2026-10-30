import { NotificationStatus } from '@ms360/shared';
import { RenewalNotification } from '../entities/renewal-notification.entity';

export interface DueRenewalSlotInfo {
  deviceId: string;
  accountId: string;
  deviceLabel: string;
  customerWhatsapp: string;
  customerName?: string | undefined;
  accountEndDate: Date;
  pricePaid: number;
  pgsharpKey: string;
}

export abstract class RenewalNotificationRepository {
  abstract save(
    notification: RenewalNotification,
  ): Promise<RenewalNotification>;

  abstract findByDeviceAndCycle(
    deviceId: string,
    cycleEndDate: Date,
  ): Promise<RenewalNotification | null>;

  abstract findRecentByDevice(
    deviceId: string,
  ): Promise<RenewalNotification | null>;

  abstract findRecentByDevices(
    deviceIds: string[],
  ): Promise<Map<string, RenewalNotification>>;

  abstract findDueSlotsForDateRange(
    start: Date,
    end: Date,
  ): Promise<DueRenewalSlotInfo[]>;

  abstract updateStatusByProviderMsgId(
    providerMsgId: string,
    status: NotificationStatus,
    timestamp?: Date,
  ): Promise<void>;
}
