import { Injectable, Logger } from '@nestjs/common';
import { RenewalMessageBuilder } from '../../domain/builders/renewal-message.builder';
import { RenewalNotification } from '../../domain/entities/renewal-notification.entity';
import { WhatsAppProvider } from '../../domain/ports/whatsapp.provider';
import { RenewalNotificationRepository } from '../../domain/repositories/renewal-notification.repository';

export interface DispatchRemindersResult {
  totalDue: number;
  sent: number;
  skipped: number;
  failed: number;
}

@Injectable()
export class DispatchDueRenewalRemindersUseCase {
  private readonly logger = new Logger(DispatchDueRenewalRemindersUseCase.name);

  constructor(
    private readonly notificationRepository: RenewalNotificationRepository,
    private readonly whatsappProvider: WhatsAppProvider,
  ) {}

  async execute(): Promise<DispatchRemindersResult> {
    this.logger.log('Executing daily renewal reminders dispatch check...');

    // Calculate tomorrow date range in America/La_Paz (UTC-4)
    const now = new Date();
    // Add 24 hours for tomorrow
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const startOfTomorrow = new Date(tomorrow);
    startOfTomorrow.setUTCHours(0, 0, 0, 0);

    const endOfTomorrow = new Date(tomorrow);
    endOfTomorrow.setUTCHours(23, 59, 59, 999);

    const dueSlots = await this.notificationRepository.findDueSlotsForDateRange(
      startOfTomorrow,
      endOfTomorrow,
    );

    this.logger.log(
      `Found ${dueSlots.length} assigned slots due for renewal tomorrow (${startOfTomorrow.toISOString()} - ${endOfTomorrow.toISOString()})`,
    );

    let sent = 0;
    let skipped = 0;
    let failed = 0;

    for (const slot of dueSlots) {
      // Check if already notified for this cycle
      const existing = await this.notificationRepository.findByDeviceAndCycle(
        slot.deviceId,
        slot.accountEndDate,
      );

      if (existing && existing.status !== 'FAILED') {
        this.logger.log(
          `Slot ${slot.deviceId} (${slot.customerWhatsapp}) already has notification status=${existing.status}. Skipping.`,
        );
        skipped++;
        continue;
      }

      const expirationDateStr = slot.accountEndDate.toLocaleDateString(
        'es-BO',
        {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          timeZone: 'America/La_Paz',
        },
      );

      const message = new RenewalMessageBuilder()
        .withCustomerName(slot.customerName)
        .withKey(slot.pgsharpKey)
        .withExpirationDate(expirationDateStr)
        .withAmountBs(slot.pricePaid)
        .build();

      let providerMsgId: string | null = null;
      let errorMessage: string | null = null;
      let status: 'SENT' | 'FAILED' = 'SENT';

      try {
        const sendResult = await this.whatsappProvider.sendMessage(
          slot.customerWhatsapp,
          message,
        );
        providerMsgId = sendResult.providerMsgId;
        sent++;
      } catch (err: unknown) {
        const errText = err instanceof Error ? err.message : String(err);
        this.logger.error(
          `Failed to dispatch WhatsApp reminder for slot ${slot.deviceId}: ${errText}`,
        );
        errorMessage = errText;
        status = 'FAILED';
        failed++;
      }

      const notification = RenewalNotification.create({
        gamingDeviceId: slot.deviceId,
        gamingAccountId: slot.accountId,
        recipientPhone: slot.customerWhatsapp,
        accountEndDate: slot.accountEndDate,
        amountBs: slot.pricePaid,
        messageContent: message,
        providerMsgId,
        status,
        errorMessage,
      });

      await this.notificationRepository.save(notification);

      // Human-like pause between messages to mitigate anti-ban heuristics (7s)
      await this.sleep(7000);
    }

    const summary: DispatchRemindersResult = {
      totalDue: dueSlots.length,
      sent,
      skipped,
      failed,
    };

    this.logger.log(
      `Finished daily renewal dispatch: Total Due: ${summary.totalDue}, Sent: ${summary.sent}, Skipped: ${summary.skipped}, Failed: ${summary.failed}`,
    );

    return summary;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
