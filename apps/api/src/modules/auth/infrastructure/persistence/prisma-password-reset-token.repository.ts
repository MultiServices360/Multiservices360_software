import { Injectable } from '@nestjs/common';

import { PrismaTransactionManager } from '../../../../core/database';
import {
  PasswordResetTokenRepository,
  type PasswordResetTokenRecord,
} from '../../domain/repositories/password-reset-token.repository';

@Injectable()
export class PrismaPasswordResetTokenRepository extends PasswordResetTokenRepository {
  constructor(private readonly txManager: PrismaTransactionManager) {
    super();
  }

  async create(input: {
    tokenHash: string;
    userId: string;
    expiresAt: Date;
  }): Promise<PasswordResetTokenRecord> {
    const client = this.txManager.getClient();
    const row = await client.passwordResetToken.create({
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
  ): Promise<PasswordResetTokenRecord | null> {
    const client = this.txManager.getClient();
    const row = await client.passwordResetToken.findUnique({
      where: { token: tokenHash },
    });
    return row ? this.toDomain(row) : null;
  }

  async markUsed(id: string): Promise<void> {
    const client = this.txManager.getClient();
    await client.passwordResetToken.update({
      where: { id },
      data: { usedAt: new Date() },
    });
  }

  async invalidatePendingForUser(userId: string): Promise<void> {
    const client = this.txManager.getClient();
    await client.passwordResetToken.updateMany({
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
  }): PasswordResetTokenRecord {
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
