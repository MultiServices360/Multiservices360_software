import type {
  CreateGamingAccountDto,
  MigratePayersToNewKeyDto,
} from '@ms360/shared';

import type { FieldEncryptionService } from '../../../../core/crypto';
import {
  GamingMailboxCredentialsRequiredError,
  GamingMailboxNotFoundError,
} from '../errors/pgsharp.errors';
import type { GamingMailboxRepository } from '../repositories/gaming-mailbox.repository';

export type ResolvedGmailCredentials = {
  mailboxId: string;
  email: string;
  encryptedPassword: string;
};

/**
 * Resolve catalog mailboxId XOR fresh email+password into credentials for KEY create/migrate.
 */
export async function resolveGmailCredentials(
  input: Pick<CreateGamingAccountDto, 'mailboxId' | 'email' | 'password'> | Pick<
    MigratePayersToNewKeyDto,
    'mailboxId' | 'email' | 'password'
  >,
  mailboxRepository: GamingMailboxRepository,
  fieldEncryption: FieldEncryptionService,
): Promise<ResolvedGmailCredentials> {
  if (input.mailboxId) {
    const mailbox = await mailboxRepository.findById(input.mailboxId);
    if (!mailbox || !mailbox.isActive) {
      throw new GamingMailboxNotFoundError(input.mailboxId);
    }
    return {
      mailboxId: mailbox.id,
      email: mailbox.email,
      encryptedPassword: mailbox.passwordEncrypted,
    };
  }

  if (!input.email || !input.password) {
    throw new GamingMailboxCredentialsRequiredError();
  }

  const encryptedPassword = fieldEncryption.encrypt(input.password);
  const mailbox = await mailboxRepository.upsertByEmail(
    input.email,
    encryptedPassword,
  );
  return {
    mailboxId: mailbox.id,
    email: mailbox.email,
    encryptedPassword,
  };
}
