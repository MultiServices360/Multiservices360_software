// * nestjs core
import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';

// * local modules
import { Mailer } from './domain/mailer';
import { MailOutboxRepository } from './domain/mail-outbox.repository';
import { ResendMailer } from './infrastructure/resend-mailer.service';
import { PrismaMailOutboxRepository } from './infrastructure/prisma-mail-outbox.repository.impl';
import { MailOutboxWorker } from './infrastructure/mail-outbox.worker';

@Module({
  imports: [ScheduleModule.forRoot()],
  providers: [
    MailOutboxWorker,
    { provide: Mailer, useClass: ResendMailer },
    { provide: MailOutboxRepository, useClass: PrismaMailOutboxRepository },
  ],
  exports: [MailOutboxRepository],
})
export class MailModule {}
