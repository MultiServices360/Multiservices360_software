import type { CreateGamingMailboxDto } from '@ms360/shared';

import type { GamingMailbox } from '../entities/gaming-mailbox.entity';

export abstract class GamingMailboxRepository {
  abstract listActive(): Promise<GamingMailbox[]>;

  abstract findById(id: string): Promise<GamingMailbox | null>;

  abstract findByEmail(email: string): Promise<GamingMailbox | null>;

  abstract create(
    dto: CreateGamingMailboxDto,
    encryptedPassword: string,
    id: string,
  ): Promise<GamingMailbox>;

  /**
   * Create mailbox if email is new; if exists, update encrypted password when a new plain password is provided.
   */
  abstract upsertByEmail(
    email: string,
    encryptedPassword: string,
    label?: string,
  ): Promise<GamingMailbox>;
}
