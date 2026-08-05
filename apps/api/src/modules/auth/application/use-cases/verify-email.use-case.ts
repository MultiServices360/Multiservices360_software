import { Injectable } from '@nestjs/common';
import type { VerifyEmailDto } from '@ms360/shared';

import { StaffRepository } from 'src/modules/staff/domain/repositories/staff.repository.js';
import { StaffNotFoundError } from 'src/modules/staff/domain/errors/staff.errors.js';

import { EmailVerificationTokenRepository } from '../../domain/repositories/email-verification-token.repository.js';
import { InvalidOrExpiredTokenError } from '../../domain/errors/auth.errors.js';
import { PasswordHasher } from '../../domain/services/password-hasher.js';
import { SecureTokenService } from '../../domain/services/secure-token.service.js';
import { EmailVerifiedNotifier } from '../../domain/services/email-verified-notifier.js';

@Injectable()
export class VerifyEmailUseCase {
  constructor(
    private readonly tokens: EmailVerificationTokenRepository,
    private readonly staffRepository: StaffRepository,
    private readonly secureToken: SecureTokenService,
    private readonly passwordHasher: PasswordHasher,
    private readonly emailVerifiedNotifier: EmailVerifiedNotifier,
  ) {}

  async execute(dto: VerifyEmailDto): Promise<void> {
    const tokenHash = this.secureToken.hashToken(dto.token);
    const record = await this.tokens.findByTokenHash(tokenHash);

    if (!record || record.usedAt || record.expiresAt.getTime() < Date.now()) {
      throw new InvalidOrExpiredTokenError();
    }

    const staff = await this.staffRepository.findById(record.userId);
    if (!staff) {
      throw new StaffNotFoundError(record.userId);
    }

    const hashedPassword = await this.passwordHasher.hash(dto.password);
    staff.setPassword(hashedPassword);
    staff.markEmailAsVerified();

    await this.staffRepository.update(staff);
    await this.tokens.markUsed(record.id);
    await this.emailVerifiedNotifier.notify(staff.id);
  }
}
