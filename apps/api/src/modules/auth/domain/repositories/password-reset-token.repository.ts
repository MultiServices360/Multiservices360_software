export type PasswordResetTokenRecord = {
  id: string;
  tokenHash: string;
  userId: string;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
};

export abstract class PasswordResetTokenRepository {
  abstract create(input: {
    tokenHash: string;
    userId: string;
    expiresAt: Date;
  }): Promise<PasswordResetTokenRecord>;

  abstract findByTokenHash(
    tokenHash: string,
  ): Promise<PasswordResetTokenRecord | null>;

  abstract markUsed(id: string): Promise<void>;

  abstract invalidatePendingForUser(userId: string): Promise<void>;
}
