import { Injectable } from '@nestjs/common';

import { RefreshTokenRepository } from '../../domain/repositories/refresh-token.repository.js';
import { SecureTokenService } from '../../domain/services/secure-token.service.js';

@Injectable()
export class LogoutUseCase {
  constructor(
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly secureToken: SecureTokenService,
  ) {}

  async execute(rawRefreshToken: string | undefined): Promise<void> {
    if (!rawRefreshToken) return;
    const hash = this.secureToken.hashToken(rawRefreshToken);
    const record = await this.refreshTokens.findActiveByTokenHash(hash);
    if (record) {
      await this.refreshTokens.revoke(record.id);
    }
  }
}
