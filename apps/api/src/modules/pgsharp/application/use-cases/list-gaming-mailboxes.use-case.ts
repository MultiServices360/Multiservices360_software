import { Injectable } from '@nestjs/common';
import type { GamingMailboxResponseDto } from '@ms360/shared';

import { GamingMailboxRepository } from '../../domain/repositories/gaming-mailbox.repository';

@Injectable()
export class ListGamingMailboxesUseCase {
  constructor(
    private readonly gamingMailboxRepository: GamingMailboxRepository,
  ) {}

  async execute(): Promise<GamingMailboxResponseDto[]> {
    const list = await this.gamingMailboxRepository.listAllWithCounts();
    return list.map(({ mailbox, accountsCount }) => ({
      id: mailbox.id,
      email: mailbox.email,
      label: mailbox.label,
      isActive: mailbox.isActive,
      accountsCount,
      createdAt: mailbox.createdAt,
      updatedAt: mailbox.updatedAt,
    }));
  }
}
