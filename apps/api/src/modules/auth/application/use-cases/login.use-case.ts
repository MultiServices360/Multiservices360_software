import { Injectable } from '@nestjs/common';
import type { LoginStaffDto } from '@ms360/shared';

import { ConfigService } from 'src/core/config/index.js';
import { StaffRepository } from 'src/modules/staff/domain/repositories/staff.repository.js';
import type { Staff } from 'src/modules/staff/domain/entities/staff.entity.js';

import {
  InactiveStaffError,
  InvalidCredentialsError,
} from '../../domain/errors/auth.errors.js';
import { RefreshTokenRepository } from '../../domain/repositories/refresh-token.repository.js';
import { JwtTokenService } from '../../domain/services/jwt-token.service.js';
import { PasswordHasher } from '../../domain/services/password-hasher.js';
import { SecureTokenService } from '../../domain/services/secure-token.service.js';

export type LoginResult = {
  staff: Staff;
  accessToken: string;
  refreshToken: string;
};

@Injectable()
export class LoginUseCase {
  constructor(
    private readonly staffRepository: StaffRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly jwtTokenService: JwtTokenService,
    private readonly secureToken: SecureTokenService,
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly config: ConfigService,
  ) {}

  async execute(
    dto: LoginStaffDto,
    meta?: { userAgent?: string; ipAddress?: string },
  ): Promise<LoginResult> {
    const staff = await this.staffRepository.findByUsername(dto.username);
    if (!staff || !staff.password) {
      throw new InvalidCredentialsError();
    }
    if (!staff.isActive) {
      throw new InactiveStaffError();
    }

    const valid = await this.passwordHasher.verify(dto.password, staff.password);
    if (!valid) {
      throw new InvalidCredentialsError();
    }

    staff.recordLogin();
    await this.staffRepository.update(staff);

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

    return { staff, accessToken, refreshToken: rawRefresh };
  }
}
