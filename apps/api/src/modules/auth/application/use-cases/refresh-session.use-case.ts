import { Inject, Injectable } from '@nestjs/common';

import { ConfigService } from '../../../../core/config/config.service';
import { StaffRepository } from '../../../staff/domain/repositories/staff.repository';

import { InvalidCredentialsError } from '../../domain/errors/auth.errors';
import { RefreshTokenRepository } from '../../domain/repositories/refresh-token.repository';
import { JwtTokenService } from '../../domain/services/jwt-token.service';
import { SecureTokenService } from '../../domain/services/secure-token.service';

export type RefreshResult = {
  accessToken: string;
  refreshToken: string;
};

@Injectable()
export class RefreshSessionUseCase {
  constructor(
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly staffRepository: StaffRepository,
    private readonly jwtTokenService: JwtTokenService,
    private readonly secureToken: SecureTokenService,
    @Inject(ConfigService) private readonly config: ConfigService,
  ) {}

  async execute(
    rawRefreshToken: string | undefined,
    meta?: { userAgent?: string; ipAddress?: string },
  ): Promise<RefreshResult> {
    if (!rawRefreshToken) {
      throw new InvalidCredentialsError();
    }

    const hash = this.secureToken.hashToken(rawRefreshToken);
    const record = await this.refreshTokens.findActiveByTokenHash(hash);
    if (!record) {
      throw new InvalidCredentialsError();
    }

    const staff = await this.staffRepository.findById(record.userId);
    if (!staff || !staff.isActive) {
      await this.refreshTokens.revoke(record.id);
      throw new InvalidCredentialsError();
    }

    await this.refreshTokens.revoke(record.id);

    const accessToken = await this.jwtTokenService.signAccessToken({
      sub: staff.id,
      role: staff.role,
      username: staff.username,
      isEmailVerified: staff.isEmailVerified,
    });

    const rawRefresh = this.secureToken.generateRawToken();
    const refreshHash = this.secureToken.hashToken(rawRefresh);
    const expiresAt = new Date(
      Date.now() + this.config.jwtRefreshExpirationMilliseconds,
    );

    await this.refreshTokens.create({
      tokenHash: refreshHash,
      userId: staff.id,
      expiresAt,
      userAgent: meta?.userAgent ?? null,
      ipAddress: meta?.ipAddress ?? null,
    });

    return { accessToken, refreshToken: rawRefresh };
  }
}
