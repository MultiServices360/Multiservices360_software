import { Inject, Injectable } from '@nestjs/common';
import { SignJWT, jwtVerify } from 'jose';

import { ConfigService } from '../../../../core/config/config.service';
import {
  JwtTokenService,
  type AccessTokenPayload,
} from '../../domain/services/jwt-token.service';

@Injectable()
export class JoseJwtTokenService extends JwtTokenService {
  private readonly secret: Uint8Array;
  private readonly expiresIn: string;

  constructor(
    @Inject(ConfigService) private readonly configService: ConfigService,
  ) {
    super();
    this.secret = new TextEncoder().encode(this.configService.jwtSecretKey);
    this.expiresIn = this.configService.jwtExpirationTimeRaw;
  }

  async signAccessToken(payload: AccessTokenPayload): Promise<string> {
    return new SignJWT({
      role: payload.role,
      username: payload.username,
      isEmailVerified: payload.isEmailVerified,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(payload.sub)
      .setIssuedAt()
      .setExpirationTime(this.expiresIn)
      .sign(this.secret);
  }

  async verifyAccessToken(token: string): Promise<AccessTokenPayload> {
    const { payload } = await jwtVerify(token, this.secret);
    if (!payload.sub || typeof payload.role !== 'string') {
      throw new Error('Invalid access token payload');
    }
    return {
      sub: payload.sub,
      role: payload.role,
      username: typeof payload.username === 'string' ? payload.username : '',
      isEmailVerified: Boolean(payload.isEmailVerified),
    };
  }
}
