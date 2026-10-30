import { Injectable, Logger } from '@nestjs/common';
import { GreenApiWebhookDto, NotificationStatus } from '@ms360/shared';
import { RenewalNotificationRepository } from '../../domain/repositories/renewal-notification.repository';

@Injectable()
export class ProcessGreenApiWebhookUseCase {
  private readonly logger = new Logger(ProcessGreenApiWebhookUseCase.name);

  constructor(
    private readonly notificationRepository: RenewalNotificationRepository,
  ) {}

  async execute(dto: GreenApiWebhookDto): Promise<{ handled: boolean }> {
    const type = dto.typeWebhook;
    this.logger.log(`Received Green-API webhook: ${type}`);

    if (type === 'outgoingMessageStatus' && dto.idMessage && dto.status) {
      let mappedStatus: NotificationStatus | null = null;
      const statusLower = dto.status.toLowerCase();

      if (statusLower === 'delivered') {
        mappedStatus = 'DELIVERED';
      } else if (statusLower === 'read') {
        mappedStatus = 'READ';
      } else if (statusLower === 'failed') {
        mappedStatus = 'FAILED';
      }

      if (mappedStatus) {
        this.logger.log(
          `Updating delivery status for message ${dto.idMessage} to ${mappedStatus}`,
        );
        await this.notificationRepository.updateStatusByProviderMsgId(
          dto.idMessage,
          mappedStatus,
          dto.timestamp ? new Date(dto.timestamp * 1000) : new Date(),
        );
        return { handled: true };
      }
    }

    if (type === 'incomingMessageReceived') {
      const sender = dto.senderData?.sender ?? 'unknown';
      const text = dto.messageData?.textMessageData?.textMessage ?? '';
      this.logger.log(
        `[INCOMING CHAT] Message from ${sender}: "${text}". Ready for auto-reply / menu parsing.`,
      );
      return { handled: true };
    }

    return { handled: false };
  }
}
