import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PostgresqlService } from '../../../../core/database';
import { RenewalMessageBuilder } from '../../domain/builders/renewal-message.builder';
import { RenewalNotification } from '../../domain/entities/renewal-notification.entity';
import { WhatsAppProvider } from '../../domain/ports/whatsapp.provider';
import { RenewalNotificationRepository } from '../../domain/repositories/renewal-notification.repository';

export interface SendManualReminderInput {
  deviceId: string;
  customNote?: string;
}

@Injectable()
export class SendManualRenewalReminderUseCase {
  private readonly logger = new Logger(SendManualRenewalReminderUseCase.name);

  constructor(
    private readonly prisma: PostgresqlService,
    private readonly notificationRepository: RenewalNotificationRepository,
    private readonly whatsappProvider: WhatsAppProvider,
  ) {}

  async execute(input: SendManualReminderInput): Promise<RenewalNotification> {
    const device = await this.prisma.gamingDevice.findUnique({
      where: { id: input.deviceId },
      include: {
        gamingAccount: true,
        customer: true,
      },
    });

    if (!device) {
      throw new NotFoundException(
        `Dispositivo/Slot con ID ${input.deviceId} no encontrado`,
      );
    }

    if (!device.customerWhatsapp) {
      throw new BadRequestException(
        'El slot no tiene un número de WhatsApp asignado',
      );
    }

    const account = device.gamingAccount;
    const expirationDateStr = account.accountEndDate.toLocaleDateString(
      'es-BO',
      {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'America/La_Paz',
      },
    );

    const amountBs = device.pricePaid ? Number(device.pricePaid) : 25;

    const message = new RenewalMessageBuilder()
      .withCustomerName(device.customer?.name ?? undefined)
      .withKey(account.pgsharpKey)
      .withExpirationDate(expirationDateStr)
      .withAmountBs(amountBs)
      .withCustomNote(input.customNote)
      .build();

    let providerMsgId: string | null = null;
    let errorMessage: string | null = null;
    let status: 'SENT' | 'FAILED' = 'SENT';

    try {
      const sendResult = await this.whatsappProvider.sendMessage(
        device.customerWhatsapp,
        message,
      );
      providerMsgId = sendResult.providerMsgId;
    } catch (err: unknown) {
      const errText = err instanceof Error ? err.message : String(err);
      this.logger.error(
        `Failed to send manual WhatsApp reminder for slot ${device.id}: ${errText}`,
      );
      errorMessage = errText;
      status = 'FAILED';
    }

    const notification = RenewalNotification.create({
      gamingDeviceId: device.id,
      gamingAccountId: account.id,
      recipientPhone: device.customerWhatsapp,
      accountEndDate: account.accountEndDate,
      amountBs,
      messageContent: message,
      providerMsgId,
      status,
      errorMessage,
    });

    const saved = await this.notificationRepository.save(notification);

    if (status === 'FAILED') {
      throw new BadRequestException(
        `No se pudo enviar el mensaje por WhatsApp: ${errorMessage}`,
      );
    }

    return saved;
  }
}
