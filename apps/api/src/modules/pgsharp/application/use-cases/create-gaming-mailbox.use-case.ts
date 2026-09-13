import { Injectable } from '@nestjs/common';
import type {
  CreateGamingMailboxDto,
  GamingMailboxResponseDto,
} from '@ms360/shared';
import { randomUUID } from 'node:crypto';

import { FieldEncryptionService } from '../../../../core/crypto';
import { GamingMailboxRepository } from '../../domain/repositories/gaming-mailbox.repository';

@Injectable()
export class CreateGamingMailboxUseCase {
  constructor(
    private readonly gamingMailboxRepository: GamingMailboxRepository,
    private readonly fieldEncryption: FieldEncryptionService,
  ) {}

  async execute(
    dto: CreateGamingMailboxDto,
  ): Promise<GamingMailboxResponseDto> {
    const encryptedPassword = this.fieldEncryption.encrypt(dto.password);
    const mailbox = await this.gamingMailboxRepository.create(
      dto,
      encryptedPassword,
      randomUUID(),
    );
    return {
      id: mailbox.id,
      email: mailbox.email,
      label: mailbox.label,
      isActive: mailbox.isActive,
      createdAt: mailbox.createdAt,
      updatedAt: mailbox.updatedAt,
    };
  }
}
