export type EmailVerificationTokenRecord = {
  id: string;
  tokenHash: string;
  userId: string;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
};

export abstract class EmailVerificationTokenRepository {
  abstract create(input: {
    tokenHash: string;
    userId: string;
    expiresAt: Date;
  }): Promise<EmailVerificationTokenRecord>;

  abstract findByTokenHash(
    tokenHash: string,
  ): Promise<EmailVerificationTokenRecord | null>;

  abstract markUsed(id: string): Promise<void>;

  abstract invalidatePendingForUser(userId: string): Promise<void>;
}
