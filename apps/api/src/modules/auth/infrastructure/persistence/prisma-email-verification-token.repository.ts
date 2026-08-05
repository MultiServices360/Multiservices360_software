import { Injectable } from '@nestjs/common';

import { PostgresqlService } from 'src/core/database/index.js';
import {
  EmailVerificationTokenRepository,
  type EmailVerificationTokenRecord,
} from '../../domain/repositories/email-verification-token.repository.js';

@Injectable()
export class PrismaEmailVerificationTokenRepository extends EmailVerificationTokenRepository {
  constructor(private readonly db: PostgresqlService) {
    super();
  }

  async create(input: {
    tokenHash: string;
    userId: string;
    expiresAt: Date;
  }): Promise<EmailVerificationTokenRecord> {
    const row = await this.db.emailVerificationToken.create({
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
    const row = await this.db.emailVerificationToken.findUnique({
      where: { token: tokenHash },
    });
    return row ? this.toDomain(row) : null;
  }

  async markUsed(id: string): Promise<void> {
    await this.db.emailVerificationToken.update({
      where: { id },
      data: { usedAt: new Date() },
    });
  }

  async invalidatePendingForUser(userId: string): Promise<void> {
    await this.db.emailVerificationToken.updateMany({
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
