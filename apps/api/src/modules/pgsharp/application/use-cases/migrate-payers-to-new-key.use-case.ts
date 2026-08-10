import { Injectable } from '@nestjs/common';
import type { MigratePayersToNewKeyDto } from '@ms360/shared';
import { randomUUID } from 'node:crypto';

import { FieldEncryptionService } from '../../../../core/crypto';
import {
  GamingAccountAlreadyExistsError,
  GamingAccountNotFoundError,
  ProductNotFoundError,
} from '../../domain/errors/pgsharp.errors';
import {
  assertPartialMigration,
  assertValidPayerDevices,
} from '../../domain/policies/migrate-payers.policy';
import { resolveGmailCredentials } from '../../domain/policies/resolve-gmail-credentials';
import {
  GamingAccountRepository,
  type MigratePayersResult,
} from '../../domain/repositories/gaming-account.repository';
import { GamingMailboxRepository } from '../../domain/repositories/gaming-mailbox.repository';
import { GamingProductRepository } from '../../domain/repositories/gaming-product.repository';

@Injectable()
export class MigratePayersToNewKeyUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
    private readonly gamingProductRepository: GamingProductRepository,
    private readonly gamingMailboxRepository: GamingMailboxRepository,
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

    assertValidPayerDevices(old, dto.payerDeviceIds);
    assertPartialMigration(old, dto.payerDeviceIds);

    const keyExists = await this.gamingAccountRepository.findByPgsharpKey(
      dto.pgsharpKey,
    );
    if (keyExists) {
      throw new GamingAccountAlreadyExistsError();
    }

    const product = await this.gamingProductRepository.findActiveById(
      dto.productId,
    );
    if (!product) {
      throw new ProductNotFoundError(dto.productId);
    }

    const credentials = await resolveGmailCredentials(
      dto,
      this.gamingMailboxRepository,
      this.fieldEncryption,
    );
    return this.gamingAccountRepository.migratePayersToNewKey(
      oldAccountId,
      dto,
      credentials,
      randomUUID(),
    );
  }
}
