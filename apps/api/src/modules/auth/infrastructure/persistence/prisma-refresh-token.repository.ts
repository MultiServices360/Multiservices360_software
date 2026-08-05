import { Injectable } from '@nestjs/common';

import { PostgresqlService } from 'src/core/database/index.js';
import {
  RefreshTokenRepository,
  type RefreshTokenRecord,
} from '../../domain/repositories/refresh-token.repository.js';

@Injectable()
export class PrismaRefreshTokenRepository extends RefreshTokenRepository {
  constructor(private readonly db: PostgresqlService) {
    super();
  }

  async create(input: {
    tokenHash: string;
    userId: string;
    expiresAt: Date;
    userAgent?: string | null;
    ipAddress?: string | null;
  }): Promise<RefreshTokenRecord> {
    const row = await this.db.refreshToken.create({
      data: {
        token: input.tokenHash,
        userId: input.userId,
        expiresAt: input.expiresAt,
        userAgent: input.userAgent ?? null,
        ipAddress: input.ipAddress ?? null,
      },
    });
    return this.toDomain(row);
  }

  async findActiveByTokenHash(
    tokenHash: string,
  ): Promise<RefreshTokenRecord | null> {
    const row = await this.db.refreshToken.findFirst({
      where: {
        token: tokenHash,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
    });
    return row ? this.toDomain(row) : null;
  }

  async revoke(id: string): Promise<void> {
    await this.db.refreshToken.update({
      where: { id },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await this.db.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private toDomain(row: {
    id: string;
    token: string;
    userId: string;
    userAgent: string | null;
    ipAddress: string | null;
    expiresAt: Date;
    revokedAt: Date | null;
    createdAt: Date;
  }): RefreshTokenRecord {
    return {
      id: row.id,
      tokenHash: row.token,
      userId: row.userId,
      userAgent: row.userAgent,
      ipAddress: row.ipAddress,
      expiresAt: row.expiresAt,
      revokedAt: row.revokedAt,
      createdAt: row.createdAt,
    };
  }
}
