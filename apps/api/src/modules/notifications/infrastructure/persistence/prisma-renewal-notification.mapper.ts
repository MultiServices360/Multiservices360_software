import type { Prisma } from '@ms360/database';
import { RenewalNotification } from '../../domain/entities/renewal-notification.entity';

export type NotificationLogRow =
  Prisma.RenewalNotificationLogGetPayload<object>;

export class PrismaRenewalNotificationMapper {
  static toDomain(raw: NotificationLogRow): RenewalNotification {
    return RenewalNotification.reconstitute({
      id: raw.id,
      gamingDeviceId: raw.gamingDeviceId,
      gamingAccountId: raw.gamingAccountId,
      recipientPhone: raw.recipientPhone,
      accountEndDate: raw.accountEndDate,
      amountBs: Number(raw.amountBs),
      messageContent: raw.messageContent,
      providerMsgId: raw.providerMsgId,
      status: raw.status,
      errorMessage: raw.errorMessage,
      sentAt: raw.sentAt,
      deliveredAt: raw.deliveredAt,
      readAt: raw.readAt,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }
}
