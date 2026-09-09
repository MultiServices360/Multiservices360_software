import { Injectable } from '@nestjs/common';
import type { Prisma } from '@ms360/database';

import { PrismaTransactionManager } from '../../database/index';
import {
  MailOutboxRepository,
  type CreateMailOutboxInput,
  type MailOutboxPayload,
  type MailOutboxRecord,
} from '../domain/mail-outbox.repository';

type PrismaMailOutbox = Prisma.MailOutboxGetPayload<object>;

@Injectable()
export class PrismaMailOutboxRepository extends MailOutboxRepository {
  constructor(private readonly txManager: PrismaTransactionManager) {
    super();
  }

  async enqueue(input: CreateMailOutboxInput): Promise<MailOutboxRecord> {
    const client = this.txManager.getClient();
    const row = await client.mailOutbox.create({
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
    const client = this.txManager.getClient();
    const rows = await client.mailOutbox.findMany({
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
    const client = this.txManager.getClient();
    await client.mailOutbox.update({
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
    const client = this.txManager.getClient();
    await client.mailOutbox.update({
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
