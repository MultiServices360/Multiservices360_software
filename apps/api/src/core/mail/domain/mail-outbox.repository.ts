export type MailOutboxType = 'VERIFICATION' | 'RESET';
export type MailOutboxStatus = 'PENDING' | 'SENT' | 'FAILED';

export type MailOutboxPayload = {
  to: string;
  subject: string;
  html: string;
  userId?: string;
};

export type MailOutboxRecord = {
  id: string;
  idempotencyKey: string;
  type: MailOutboxType;
  payload: MailOutboxPayload;
  status: MailOutboxStatus;
  retryCount: number;
  nextRetryAt: Date;
  lastError: string | null;
  createdAt: Date;
};

export type CreateMailOutboxInput = {
  idempotencyKey: string;
  type: MailOutboxType;
  payload: MailOutboxPayload;
};

/**
 * Port for the transactional mail outbox.
 */
export abstract class MailOutboxRepository {
  abstract enqueue(input: CreateMailOutboxInput): Promise<MailOutboxRecord>;
  abstract findDuePending(limit: number): Promise<MailOutboxRecord[]>;
  abstract markSent(id: string): Promise<void>;
  abstract markFailed(
    id: string,
    error: string,
    nextRetryAt: Date,
    retryCount: number,
    permanent: boolean,
  ): Promise<void>;
}
