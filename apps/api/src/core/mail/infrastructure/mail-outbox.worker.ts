import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';

import { Mailer } from '../domain/mailer';
import { MailOutboxRepository } from '../domain/mail-outbox.repository';

const MAX_RETRIES = 8;
const BATCH_SIZE = 20;
const POLL_MS = 20_000;

@Injectable()
export class MailOutboxWorker {
  private readonly logger = new Logger(MailOutboxWorker.name);
  private running = false;

  constructor(
    private readonly outbox: MailOutboxRepository,
    private readonly mailer: Mailer,
  ) {}

  @Interval(POLL_MS)
  async processDue(): Promise<void> {
    if (this.running) return;
    this.running = true;

    try {
      const due = await this.outbox.findDuePending(BATCH_SIZE);
      for (const item of due) {
        try {
          await this.mailer.send({
            to: item.payload.to,
            subject: item.payload.subject,
            html: item.payload.html,
          });
          await this.outbox.markSent(item.id);
          this.logger.log(`Mail sent: ${item.type} → ${item.payload.to}`);
        } catch (error) {
          const message =
            error instanceof Error ? error.message : String(error);
          const retryCount = item.retryCount + 1;
          const permanent = retryCount >= MAX_RETRIES;
          const nextRetryAt = new Date(
            Date.now() + Math.min(60_000 * 2 ** retryCount, 3_600_000),
          );
          await this.outbox.markFailed(
            item.id,
            message,
            nextRetryAt,
            retryCount,
            permanent,
          );
          this.logger.warn(
            `Mail ${permanent ? 'FAILED' : 'retry'} ${item.id}: ${message}`,
          );
        }
      }
    } finally {
      this.running = false;
    }
  }
}
