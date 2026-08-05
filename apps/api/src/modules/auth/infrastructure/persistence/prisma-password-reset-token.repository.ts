import { Injectable } from '@nestjs/common';

import { PostgresqlService } from 'src/core/database/index.js';
import {
  PasswordResetTokenRepository,
  type PasswordResetTokenRecord,
} from '../../domain/repositories/password-reset-token.repository.js';

@Injectable()
export class PrismaPasswordResetTokenRepository extends PasswordResetTokenRepository {
  constructor(private readonly db: PostgresqlService) {
    super();
  }

  async create(input: {
    tokenHash: string;
    userId: string;
    expiresAt: Date;
  }): Promise<PasswordResetTokenRecord> {
    const row = await this.db.passwordResetToken.create({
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
    const row = await this.db.passwordResetToken.findUnique({
      where: { token: tokenHash },
    });
    return row ? this.toDomain(row) : null;
  }

  async markUsed(id: string): Promise<void> {
    await this.db.passwordResetToken.update({
      where: { id },
      data: { usedAt: new Date() },
    });
  }

  async invalidatePendingForUser(userId: string): Promise<void> {
    await this.db.passwordResetToken.updateMany({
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
