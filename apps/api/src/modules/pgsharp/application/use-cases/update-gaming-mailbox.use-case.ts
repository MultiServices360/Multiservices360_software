import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  GamingMailboxResponseDto,
  UpdateGamingMailboxDto,
} from '@ms360/shared';

import { FieldEncryptionService } from '../../../../core/crypto';
import { GamingMailboxRepository } from '../../domain/repositories/gaming-mailbox.repository';

@Injectable()
export class UpdateGamingMailboxUseCase {
  constructor(
    private readonly gamingMailboxRepository: GamingMailboxRepository,
    private readonly fieldEncryption: FieldEncryptionService,
  ) {}

  async execute(
    id: string,
    dto: UpdateGamingMailboxDto,
  ): Promise<GamingMailboxResponseDto> {
    const existing = await this.gamingMailboxRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Correo no encontrado');
    }

    const encryptedPassword = dto.password
      ? this.fieldEncryption.encrypt(dto.password)
      : undefined;

    const payload: Parameters<GamingMailboxRepository['update']>[1] = {};
    if (dto.email !== undefined) payload.email = dto.email;
    if (encryptedPassword !== undefined)
      payload.encryptedPassword = encryptedPassword;
    if (dto.label !== undefined) payload.label = dto.label;
    if (dto.isActive !== undefined) payload.isActive = dto.isActive;

    const updated = await this.gamingMailboxRepository.update(id, payload);

    const accountsCount =
      await this.gamingMailboxRepository.countLinkedAccounts(id);

    return {
      id: updated.id,
      email: updated.email,
      label: updated.label,
      isActive: updated.isActive,
      accountsCount,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    };
  }
}
