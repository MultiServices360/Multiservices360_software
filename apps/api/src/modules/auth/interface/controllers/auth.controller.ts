import { Controller } from '@nestjs/common';

import { CookieOptions, type Response } from 'express';

// * imports from other modules
import { ConfigService } from 'src/core/config/index.js';

@Controller('auth')
export class AuthController {
  private readonly accessCookieOptions: CookieOptions;
  private readonly refreshCookieOptions: CookieOptions;

  constructor(private readonly configService: ConfigService) {
    this.accessCookieOptions = {
      httpOnly: true,
      secure: this.configService.isProduction,
      sameSite: 'strict',
      path: '/',
      maxAge: this.configService.jwtExpirationMilliseconds,
    };
    this.refreshCookieOptions = {
      httpOnly: true,
      secure: this.configService.isProduction,
      sameSite: 'strict',
      path: '/',
      maxAge: this.configService.jwtRefreshExpirationMilliseconds,
    };
  }

  private setAuthCookies(
    res: Response,
    accessToken: string,
    refreshToken: string,
  ) {
    res.cookie('access_token', accessToken, this.accessCookieOptions);
    res.cookie('refresh_token', refreshToken, this.refreshCookieOptions);
  }

  private clearAuthCookies(res: Response) {
    res.clearCookie('access_token', { ...this.accessCookieOptions, maxAge: 0 });
    res.clearCookie('refresh_token', {
      ...this.refreshCookieOptions,
      maxAge: 0,
    });
  }
}
