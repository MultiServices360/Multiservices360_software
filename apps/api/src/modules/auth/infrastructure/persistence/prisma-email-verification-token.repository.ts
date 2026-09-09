import { Injectable } from '@nestjs/common';

import { PrismaTransactionManager } from '../../../../core/database';
import {
  EmailVerificationTokenRepository,
  type EmailVerificationTokenRecord,
} from '../../domain/repositories/email-verification-token.repository';

@Injectable()
export class PrismaEmailVerificationTokenRepository extends EmailVerificationTokenRepository {
  constructor(private readonly txManager: PrismaTransactionManager) {
    super();
  }

  async create(input: {
    tokenHash: string;
    userId: string;
    expiresAt: Date;
  }): Promise<EmailVerificationTokenRecord> {
    const client = this.txManager.getClient();
    const row = await client.emailVerificationToken.create({
      data: {
        token: input.tokenHash,
        userId: input.userId,
        expiresAt: input.expiresAt,
      },
    });
    return this.toDomain(row);
  }

  async findByTokenHash(
    tokenHash: string,
  ): Promise<EmailVerificationTokenRecord | null> {
    const client = this.txManager.getClient();
    const row = await client.emailVerificationToken.findUnique({
      where: { token: tokenHash },
    });
    return row ? this.toDomain(row) : null;
  }

  async markUsed(id: string): Promise<void> {
    const client = this.txManager.getClient();
    await client.emailVerificationToken.update({
      where: { id },
      data: { usedAt: new Date() },
    });
  }

  async invalidatePendingForUser(userId: string): Promise<void> {
    const client = this.txManager.getClient();
    await client.emailVerificationToken.updateMany({
      where: { userId, usedAt: null },
      data: { usedAt: new Date() },
    });
  }

  private toDomain(row: {
    id: string;
    token: string;
    userId: string;
    expiresAt: Date;
    usedAt: Date | null;
    createdAt: Date;
  }): EmailVerificationTokenRecord {
    return {
      id: row.id,
      tokenHash: row.token,
      userId: row.userId,
      expiresAt: row.expiresAt,
      usedAt: row.usedAt,
      createdAt: row.createdAt,
    };
  }
}
