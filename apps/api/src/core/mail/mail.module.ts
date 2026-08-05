import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';

import { Mailer } from './domain/mailer.js';
import { MailOutboxRepository } from './domain/mail-outbox.repository.js';
import { ResendMailer } from './infrastructure/resend-mailer.service.js';
import { PrismaMailOutboxRepository } from './infrastructure/prisma-mail-outbox.repository.js';
import { MailOutboxWorker } from './infrastructure/mail-outbox.worker.js';

@Module({
  imports: [ScheduleModule.forRoot()],
  providers: [
    MailOutboxWorker,
    { provide: Mailer, useClass: ResendMailer },
    { provide: MailOutboxRepository, useClass: PrismaMailOutboxRepository },
  ],
  exports: [Mailer, MailOutboxRepository],
})
export class MailModule {}
