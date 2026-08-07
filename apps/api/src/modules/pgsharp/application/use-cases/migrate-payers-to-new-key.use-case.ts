import { Injectable } from '@nestjs/common';
import type { MigratePayersToNewKeyDto } from '@ms360/shared';
import { randomUUID } from 'node:crypto';

import { FieldEncryptionService } from '../../../../core/crypto';
import { GamingAccountNotFoundError } from '../../domain/errors/pgsharp.errors';
import {
  GamingAccountRepository,
  type MigratePayersResult,
} from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class MigratePayersToNewKeyUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
    private readonly fieldEncryption: FieldEncryptionService,
  ) {}

  async execute(
    oldAccountId: string,
    dto: MigratePayersToNewKeyDto,
  ): Promise<MigratePayersResult> {
    const old = await this.gamingAccountRepository.findById(oldAccountId);
    if (!old) {
      throw new GamingAccountNotFoundError(oldAccountId);
    }

    const encryptedPassword = this.fieldEncryption.encrypt(dto.password);
    return this.gamingAccountRepository.migratePayersToNewKey(
      oldAccountId,
      dto,
      encryptedPassword,
      randomUUID(),
    );
  }
}
