import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';

import { Mailer } from './domain/mailer';
import { MailOutboxRepository } from './domain/mail-outbox.repository';
import { ResendMailer } from './infrastructure/resend-mailer.service';
import { PrismaMailOutboxRepository } from './infrastructure/prisma-mail-outbox.repository';
import { MailOutboxWorker } from './infrastructure/mail-outbox.worker';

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
