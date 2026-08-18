import { Inject, Injectable } from '@nestjs/common';
import type { Prisma } from '@ms360/database';

import { PostgresqlService } from '../../database/index';
import {
  MailOutboxRepository,
  type CreateMailOutboxInput,
  type MailOutboxPayload,
  type MailOutboxRecord,
} from '../domain/mail-outbox.repository';

type PrismaMailOutbox = Prisma.MailOutboxGetPayload<object>;

@Injectable()
export class PrismaMailOutboxRepository extends MailOutboxRepository {
  constructor(
    @Inject(PostgresqlService) private readonly db: PostgresqlService,
  ) {
    super();
  }

  async enqueue(input: CreateMailOutboxInput): Promise<MailOutboxRecord> {
    const row = await this.db.mailOutbox.create({
      data: {
        idempotencyKey: input.idempotencyKey,
        type: input.type,
        payload: input.payload,
        status: 'PENDING',
        nextRetryAt: new Date(),
      },
    });
    return this.toDomain(row);
  }

  async findDuePending(limit: number): Promise<MailOutboxRecord[]> {
    const rows = await this.db.mailOutbox.findMany({
      where: {
        status: 'PENDING',
        nextRetryAt: { lte: new Date() },
      },
      orderBy: { nextRetryAt: 'asc' },
      take: limit,
    });
    return rows.map((row) => this.toDomain(row));
  }

  async markSent(id: string): Promise<void> {
    await this.db.mailOutbox.update({
      where: { id },
      data: { status: 'SENT', lastError: null },
    });
  }

  async markFailed(
    id: string,
    error: string,
    nextRetryAt: Date,
    retryCount: number,
    permanent: boolean,
  ): Promise<void> {
    await this.db.mailOutbox.update({
      where: { id },
      data: {
        status: permanent ? 'FAILED' : 'PENDING',
        lastError: error.slice(0, 1000),
        nextRetryAt,
        retryCount,
      },
    });
  }

  private toDomain(row: PrismaMailOutbox): MailOutboxRecord {
    return {
      id: row.id,
      idempotencyKey: row.idempotencyKey,
      type: row.type,
      payload: row.payload as MailOutboxPayload,
      status: row.status,
      retryCount: row.retryCount,
      nextRetryAt: row.nextRetryAt,
      lastError: row.lastError,
      createdAt: row.createdAt,
    };
  }
}
