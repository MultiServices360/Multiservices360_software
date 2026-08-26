import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { GamingMailboxRepository } from '../../domain/repositories/gaming-mailbox.repository';

@Injectable()
export class DeleteGamingMailboxUseCase {
  constructor(
    private readonly gamingMailboxRepository: GamingMailboxRepository,
  ) {}

  async execute(id: string): Promise<void> {
    const existing = await this.gamingMailboxRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Correo no encontrado');
    }

    const linkedCount =
      await this.gamingMailboxRepository.countLinkedAccounts(id);
    if (linkedCount > 0) {
      throw new ConflictException(
        `No se puede eliminar este correo porque tiene ${linkedCount} KEY(s) asociada(s). Reasigna o elimina las KEYs primero.`,
      );
    }

    await this.gamingMailboxRepository.delete(id);
  }
}
