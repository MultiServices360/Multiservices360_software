import { Injectable } from '@nestjs/common';
import type { CreateGamingAccountDto } from '@ms360/shared';
import { randomUUID } from 'node:crypto';

import { FieldEncryptionService } from '../../../../core/crypto';
import { GamingAccount } from '../../domain/entities/gaming-account.entity';
import { GamingAccountRepository } from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class CreateGamingAccountUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
    private readonly fieldEncryption: FieldEncryptionService,
  ) {}

  async execute(dto: CreateGamingAccountDto): Promise<GamingAccount> {
    const encryptedPassword = this.fieldEncryption.encrypt(dto.password);
    return this.gamingAccountRepository.createWithDevices(
      dto,
      encryptedPassword,
      randomUUID(),
    );
  }
}
