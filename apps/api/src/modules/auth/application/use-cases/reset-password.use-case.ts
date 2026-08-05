import { Injectable } from '@nestjs/common';
import type { ResetPasswordDto } from '@ms360/shared';

import { StaffRepository } from 'src/modules/staff/domain/repositories/staff.repository.js';
import { StaffNotFoundError } from 'src/modules/staff/domain/errors/staff.errors.js';

import { InvalidOrExpiredTokenError } from '../../domain/errors/auth.errors.js';
import { PasswordResetTokenRepository } from '../../domain/repositories/password-reset-token.repository.js';
import { RefreshTokenRepository } from '../../domain/repositories/refresh-token.repository.js';
import { PasswordHasher } from '../../domain/services/password-hasher.js';
import { SecureTokenService } from '../../domain/services/secure-token.service.js';

@Injectable()
export class ResetPasswordUseCase {
  constructor(
    private readonly tokens: PasswordResetTokenRepository,
    private readonly staffRepository: StaffRepository,
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly secureToken: SecureTokenService,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute(dto: ResetPasswordDto): Promise<void> {
    const tokenHash = this.secureToken.hashToken(dto.token);
    const record = await this.tokens.findByTokenHash(tokenHash);

    if (!record || record.usedAt || record.expiresAt.getTime() < Date.now()) {
      throw new InvalidOrExpiredTokenError();
    }

    const staff = await this.staffRepository.findById(record.userId);
    if (!staff) {
      throw new StaffNotFoundError(record.userId);
    }

    const hashed = await this.passwordHasher.hash(dto.newPassword);
    staff.setPassword(hashed);
    await this.staffRepository.update(staff);
    await this.tokens.markUsed(record.id);
    await this.refreshTokens.revokeAllForUser(staff.id);
  }
}
