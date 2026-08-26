import type { CreateGamingMailboxDto } from '@ms360/shared';

import type { GamingMailbox } from '../entities/gaming-mailbox.entity';

export type MailboxWithCount = {
  mailbox: GamingMailbox;
  accountsCount: number;
};

export abstract class GamingMailboxRepository {
  abstract listActive(): Promise<GamingMailbox[]>;

  abstract listAllWithCounts(): Promise<MailboxWithCount[]>;

  abstract findById(id: string): Promise<GamingMailbox | null>;

  abstract findByEmail(email: string): Promise<GamingMailbox | null>;

  abstract create(
    dto: CreateGamingMailboxDto,
    encryptedPassword: string,
    id: string,
  ): Promise<GamingMailbox>;

  abstract update(
    id: string,
    data: {
      email?: string;
      encryptedPassword?: string;
      label?: string | null;
      isActive?: boolean;
    },
  ): Promise<GamingMailbox>;

  abstract delete(id: string): Promise<void>;

  abstract countLinkedAccounts(id: string): Promise<number>;

  /**
   * Create mailbox if email is new; if exists, update encrypted password when a new plain password is provided.
   */
  abstract upsertByEmail(
    email: string,
    encryptedPassword: string,
    label?: string,
  ): Promise<GamingMailbox>;
}
