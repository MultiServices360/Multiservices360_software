import { Inject, Injectable } from '@nestjs/common';
import type { RequestPasswordResetDto } from '@ms360/shared';

import { ConfigService } from '../../../../core/config/config.service';
import { TransactionManager } from '../../../../core/database';
import { MailOutboxRepository, MailTemplates } from '../../../../core/mail';
import { StaffRepository } from '../../../staff/domain/repositories/staff.repository';

import { PasswordResetTokenRepository } from '../../domain/repositories/password-reset-token.repository';
import { SecureTokenService } from '../../domain/services/secure-token.service';

const RESET_TTL_MS = 60 * 60 * 1000;

@Injectable()
export class RequestPasswordResetUseCase {
  constructor(
    private readonly staffRepository: StaffRepository,
    private readonly tokens: PasswordResetTokenRepository,
    private readonly outbox: MailOutboxRepository,
    private readonly secureToken: SecureTokenService,
    private readonly txManager: TransactionManager,
    @Inject(ConfigService) private readonly config: ConfigService,
  ) {}

  async execute(dto: RequestPasswordResetDto): Promise<void> {
    const staff = await this.staffRepository.findByEmail(dto.email);
    if (!staff || !staff.isActive || !staff.isEmailVerified) {
      return;
    }

    await this.txManager.run(async () => {
      await this.tokens.invalidatePendingForUser(staff.id);

      const rawToken = this.secureToken.generateRawToken();
      const tokenHash = this.secureToken.hashToken(rawToken);
      const expiresAt = new Date(Date.now() + RESET_TTL_MS);

      await this.tokens.create({
        tokenHash,
        userId: staff.id,
        expiresAt,
      });

      const resetUrl = `${this.config.frontendUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;
      const { subject, html } = MailTemplates.passwordReset({
        name: staff.name,
        resetUrl,
      });

      await this.outbox.enqueue({
        idempotencyKey: `reset:${staff.id}:${tokenHash}`,
        type: 'RESET',
        payload: {
          to: staff.email,
          subject,
          html,
          userId: staff.id,
        },
      });
    });
  }
}
