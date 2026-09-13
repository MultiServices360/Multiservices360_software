import { Injectable, NotFoundException } from '@nestjs/common';
import type { UpdateGamingAccountDto } from '@ms360/shared';

import { FieldEncryptionService } from '../../../../core/crypto';
import { GamingAccount } from '../../domain/entities/gaming-account.entity';
import { GamingAccountRepository } from '../../domain/repositories/gaming-account.repository';
import { GamingMailboxRepository } from '../../domain/repositories/gaming-mailbox.repository';

@Injectable()
export class UpdateGamingAccountUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
    private readonly gamingMailboxRepository: GamingMailboxRepository,
    private readonly fieldEncryption: FieldEncryptionService,
  ) {}

  async execute(
    id: string,
    dto: UpdateGamingAccountDto,
  ): Promise<GamingAccount> {
    const existing = await this.gamingAccountRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Cuenta no encontrada');
    }

    let email = dto.email;
    let encryptedPassword = dto.password
      ? this.fieldEncryption.encrypt(dto.password)
      : undefined;
    let mailboxId = dto.mailboxId;

    if (dto.mailboxId) {
      const mailbox = await this.gamingMailboxRepository.findById(
        dto.mailboxId,
      );
      if (mailbox) {
        email = mailbox.email;
        encryptedPassword = mailbox.passwordEncrypted;
        mailboxId = mailbox.id;
      }
    }

    const payload: Parameters<GamingAccountRepository['update']>[1] = {};
    if (mailboxId !== undefined) payload.mailboxId = mailboxId;
    if (email !== undefined) payload.email = email;
    if (encryptedPassword !== undefined)
      payload.encryptedPassword = encryptedPassword;
    if (dto.groupLabel !== undefined) payload.groupLabel = dto.groupLabel;
    if (dto.billingCycle !== undefined) payload.billingCycle = dto.billingCycle;
    if (dto.accountStartDate !== undefined)
      payload.accountStartDate = dto.accountStartDate;
    if (dto.accountEndDate !== undefined)
      payload.accountEndDate = dto.accountEndDate;
    if (dto.costUsd !== undefined) payload.costUsd = dto.costUsd;
    if (dto.exchangeRateBs !== undefined)
      payload.exchangeRateBs = dto.exchangeRateBs;
    if (dto.costPrice !== undefined) payload.costPrice = dto.costPrice;
    if (dto.notes !== undefined) payload.notes = dto.notes;
    if (dto.isActive !== undefined) payload.isActive = dto.isActive;

    return this.gamingAccountRepository.update(id, payload);
  }
}
