import { Injectable, NotFoundException } from '@nestjs/common';

import { GamingAccountRepository } from '../../domain/repositories/gaming-account.repository';

@Injectable()
export class DeleteGamingAccountUseCase {
  constructor(
    private readonly gamingAccountRepository: GamingAccountRepository,
  ) {}

  async execute(id: string): Promise<void> {
    const existing = await this.gamingAccountRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Cuenta no encontrada');
    }

    await this.gamingAccountRepository.delete(id);
  }
}
