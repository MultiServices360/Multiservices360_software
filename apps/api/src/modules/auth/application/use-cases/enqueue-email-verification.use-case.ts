import { Inject, Injectable } from '@nestjs/common';

import { ConfigService } from '../../../../core/config/config.service';
import { MailOutboxRepository, MailTemplates } from '../../../../core/mail';
import { Staff } from '../../../staff/domain/entities/staff.entity';

import { EmailVerificationTokenRepository } from '../../domain/repositories/email-verification-token.repository';
import { SecureTokenService } from '../../domain/services/secure-token.service';

const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class EnqueueEmailVerificationUseCase {
  constructor(
    private readonly tokens: EmailVerificationTokenRepository,
    private readonly outbox: MailOutboxRepository,
    private readonly secureToken: SecureTokenService,
    @Inject(ConfigService) private readonly config: ConfigService,
  ) {}

  async execute(staff: Staff): Promise<void> {
    await this.tokens.invalidatePendingForUser(staff.id);

    const rawToken = this.secureToken.generateRawToken();
    const tokenHash = this.secureToken.hashToken(rawToken);
    const expiresAt = new Date(Date.now() + VERIFICATION_TTL_MS);

    await this.tokens.create({
      tokenHash,
      userId: staff.id,
      expiresAt,
    });

    const verifyUrl = `${this.config.frontendUrl}/verify-email?token=${encodeURIComponent(rawToken)}`;
    const { subject, html } = MailTemplates.verification({
      name: staff.name,
      verifyUrl,
    });

    await this.outbox.enqueue({
      idempotencyKey: `verification:${staff.id}:${tokenHash}`,
      type: 'VERIFICATION',
      payload: {
        to: staff.email,
        subject,
        html,
        userId: staff.id,
      },
    });
  }
}
