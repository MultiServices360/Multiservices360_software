import { Injectable } from '@nestjs/common';
import type { CreateGamingAccountDto } from '@ms360/shared';
import { randomUUID } from 'node:crypto';

import { FieldEncryptionService } from '../../../../core/crypto';
import { GamingAccount } from '../../domain/entities/gaming-account.entity';
import { resolveGmailCredentials } from '../../domain/policies/resolve-gmail-credentials';
import { GamingAccountRepository } from '../../domain/repositories/gaming-account.repository';
import { GamingMailboxRepository } from '../../domain/repositories/gaming-mailbox.repository';

@Injectable()
export class CreateGamingAccountUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
    private readonly gamingMailboxRepository: GamingMailboxRepository,
    private readonly fieldEncryption: FieldEncryptionService,
  ) {}

  async execute(dto: CreateGamingAccountDto): Promise<GamingAccount> {
    const credentials = await resolveGmailCredentials(
      dto,
      this.gamingMailboxRepository,
      this.fieldEncryption,
    );
    return this.gamingAccountRepository.createWithDevices(
      dto,
      credentials,
      randomUUID(),
    );
  }
}
