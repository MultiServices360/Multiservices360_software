import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import { DispatchDueRenewalRemindersUseCase } from './application/use-cases/dispatch-due-renewal-reminders.use-case';
import { ProcessGreenApiWebhookUseCase } from './application/use-cases/process-green-api-webhook.use-case';
import { SendManualRenewalReminderUseCase } from './application/use-cases/send-manual-renewal-reminder.use-case';
import { WhatsAppProvider } from './domain/ports/whatsapp.provider';
import { RenewalNotificationRepository } from './domain/repositories/renewal-notification.repository';
import { PrismaRenewalNotificationRepository } from './infrastructure/persistence/prisma-renewal-notification.repository';
import { GreenApiWhatsAppProvider } from './infrastructure/providers/green-api.provider';
import { RenewalNotificationScheduler } from './infrastructure/scheduler/renewal-notification.scheduler';
import { GreenApiWebhookController } from './interface/controllers/green-api-webhook.controller';
import { NotificationsController } from './interface/controllers/notifications.controller';

@Module({
  imports: [AuthModule],
  controllers: [NotificationsController, GreenApiWebhookController],
  providers: [
    // Ports & Adapters (Strategy Pattern)
    {
      provide: WhatsAppProvider,
      useClass: GreenApiWhatsAppProvider,
    },
    {
      provide: RenewalNotificationRepository,
      useClass: PrismaRenewalNotificationRepository,
    },
    // Application Use Cases
    SendManualRenewalReminderUseCase,
    DispatchDueRenewalRemindersUseCase,
    ProcessGreenApiWebhookUseCase,
    // Infrastructure Scheduler
    RenewalNotificationScheduler,
  ],
  exports: [
    RenewalNotificationRepository,
    SendManualRenewalReminderUseCase,
    WhatsAppProvider,
  ],
})
export class NotificationsModule {}
