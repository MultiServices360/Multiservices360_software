import { RenewalNotificationResponseDto } from '@ms360/shared';
import { RenewalNotification } from '../../domain/entities/renewal-notification.entity';

export class NotificationResponseMapper {
  static toResponseDto(
    entity: RenewalNotification,
  ): RenewalNotificationResponseDto {
    return {
      id: entity.id,
      gamingDeviceId: entity.gamingDeviceId,
      gamingAccountId: entity.gamingAccountId,
      recipientPhone: entity.recipientPhone,
      accountEndDate: entity.accountEndDate.toISOString(),
      amountBs: entity.amountBs,
      messageContent: entity.messageContent,
      providerMsgId: entity.providerMsgId,
      status: entity.status,
      errorMessage: entity.errorMessage,
      sentAt: entity.sentAt.toISOString(),
      deliveredAt: entity.deliveredAt ? entity.deliveredAt.toISOString() : null,
      readAt: entity.readAt ? entity.readAt.toISOString() : null,
    };
  }
}
