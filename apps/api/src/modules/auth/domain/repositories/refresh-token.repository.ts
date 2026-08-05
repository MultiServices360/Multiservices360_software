export type RefreshTokenRecord = {
  id: string;
  tokenHash: string;
  userId: string;
  userAgent: string | null;
  ipAddress: string | null;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
};

export abstract class RefreshTokenRepository {
  abstract create(input: {
    tokenHash: string;
    userId: string;
    expiresAt: Date;
    userAgent?: string | null;
    ipAddress?: string | null;
  }): Promise<RefreshTokenRecord>;

  abstract findActiveByTokenHash(
    tokenHash: string,
  ): Promise<RefreshTokenRecord | null>;

  abstract revoke(id: string): Promise<void>;

  abstract revokeAllForUser(userId: string): Promise<void>;
}
