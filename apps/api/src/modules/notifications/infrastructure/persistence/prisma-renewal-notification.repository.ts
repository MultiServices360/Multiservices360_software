import { Injectable } from '@nestjs/common';
import { NotificationStatus, Prisma, SlotStatus } from '@ms360/database';

import { PostgresqlService } from '../../../../core/database';
import { RenewalNotification } from '../../domain/entities/renewal-notification.entity';
import {
  DueRenewalSlotInfo,
  RenewalNotificationRepository,
} from '../../domain/repositories/renewal-notification.repository';
import {
  NotificationLogRow,
  PrismaRenewalNotificationMapper,
} from './prisma-renewal-notification.mapper';

@Injectable()
export class PrismaRenewalNotificationRepository implements RenewalNotificationRepository {
  constructor(private readonly prisma: PostgresqlService) {}

  async save(notification: RenewalNotification): Promise<RenewalNotification> {
    const raw: NotificationLogRow =
      await this.prisma.renewalNotificationLog.upsert({
        where: {
          gamingDeviceId_accountEndDate: {
            gamingDeviceId: notification.gamingDeviceId,
            accountEndDate: notification.accountEndDate,
          },
        },
        create: {
          gamingDeviceId: notification.gamingDeviceId,
          gamingAccountId: notification.gamingAccountId,
          recipientPhone: notification.recipientPhone,
          accountEndDate: notification.accountEndDate,
          amountBs: new Prisma.Decimal(notification.amountBs),
          messageContent: notification.messageContent,
          providerMsgId: notification.providerMsgId,
          status: notification.status,
          errorMessage: notification.errorMessage,
          sentAt: notification.sentAt,
          deliveredAt: notification.deliveredAt,
          readAt: notification.readAt,
        },
        update: {
          recipientPhone: notification.recipientPhone,
          amountBs: new Prisma.Decimal(notification.amountBs),
          messageContent: notification.messageContent,
          providerMsgId: notification.providerMsgId,
          status: notification.status,
          errorMessage: notification.errorMessage,
          sentAt: notification.sentAt,
          deliveredAt: notification.deliveredAt,
          readAt: notification.readAt,
        },
      });

    return PrismaRenewalNotificationMapper.toDomain(raw);
  }

  async findByDeviceAndCycle(
    deviceId: string,
    cycleEndDate: Date,
  ): Promise<RenewalNotification | null> {
    const raw: NotificationLogRow | null =
      await this.prisma.renewalNotificationLog.findUnique({
        where: {
          gamingDeviceId_accountEndDate: {
            gamingDeviceId: deviceId,
            accountEndDate: cycleEndDate,
          },
        },
      });

    return raw ? PrismaRenewalNotificationMapper.toDomain(raw) : null;
  }

  async findRecentByDevice(
    deviceId: string,
  ): Promise<RenewalNotification | null> {
    const raw: NotificationLogRow | null =
      await this.prisma.renewalNotificationLog.findFirst({
        where: { gamingDeviceId: deviceId },
        orderBy: { sentAt: 'desc' },
      });

    return raw ? PrismaRenewalNotificationMapper.toDomain(raw) : null;
  }

  async findRecentByDevices(
    deviceIds: string[],
  ): Promise<Map<string, RenewalNotification>> {
    if (deviceIds.length === 0) {
      return new Map();
    }

    const logs: NotificationLogRow[] =
      await this.prisma.renewalNotificationLog.findMany({
        where: {
          gamingDeviceId: { in: deviceIds },
        },
        orderBy: { sentAt: 'desc' },
      });

    const map = new Map<string, RenewalNotification>();
    for (const raw of logs) {
      if (!map.has(raw.gamingDeviceId)) {
        map.set(
          raw.gamingDeviceId,
          PrismaRenewalNotificationMapper.toDomain(raw),
        );
      }
    }
    return map;
  }

  async findDueSlotsForDateRange(
    start: Date,
    end: Date,
  ): Promise<DueRenewalSlotInfo[]> {
    type AccountWithAssignedDevices = Prisma.GamingAccountGetPayload<{
      include: {
        devices: {
          include: {
            customer: true;
          };
        };
      };
    }>;

    const accounts: AccountWithAssignedDevices[] =
      await this.prisma.gamingAccount.findMany({
        where: {
          accountEndDate: {
            gte: start,
            lte: end,
          },
          isActive: true,
        },
        include: {
          devices: {
            where: {
              status: SlotStatus.OCCUPIED,
              customerWhatsapp: { not: null },
            },
            include: {
              customer: true,
            },
          },
        },
      });

    const results: DueRenewalSlotInfo[] = [];

    for (const account of accounts) {
      for (const device of account.devices) {
        if (!device.customerWhatsapp) continue;

        results.push({
          deviceId: device.id,
          accountId: account.id,
          deviceLabel: device.deviceLabel,
          customerWhatsapp: device.customerWhatsapp,
          customerName: device.customer?.name ?? undefined,
          accountEndDate: account.accountEndDate,
          pricePaid: device.pricePaid ? Number(device.pricePaid) : 25,
          pgsharpKey: account.pgsharpKey,
        });
      }
    }

    return results;
  }

  async updateStatusByProviderMsgId(
    providerMsgId: string,
    status: NotificationStatus,
    timestamp: Date = new Date(),
  ): Promise<void> {
    const existing = await this.prisma.renewalNotificationLog.findFirst({
      where: { providerMsgId },
    });

    if (!existing) return;

    const data: Prisma.RenewalNotificationLogUpdateInput = {
      status,
    };

    if (status === 'DELIVERED' && !existing.deliveredAt) {
      data.deliveredAt = timestamp;
    } else if (status === 'READ') {
      data.readAt = timestamp;
      if (!existing.deliveredAt) {
        data.deliveredAt = timestamp;
      }
    }

    await this.prisma.renewalNotificationLog.update({
      where: { id: existing.id },
      data,
    });
  }
}
