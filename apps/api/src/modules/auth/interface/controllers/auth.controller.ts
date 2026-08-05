import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Req as NestReq,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { CookieOptions } from 'express';
import { USER_ROLES } from '@ms360/shared';

import { ConfigService } from 'src/core/config/index.js';
import { ZodValidationPipe } from 'src/core/pipes/index.js';
import { StaffResponseMapper } from 'src/modules/staff/interface/mappers/staff.response-mapper.js';

import { LoginUseCase } from '../../application/use-cases/login.use-case.js';
import { LogoutUseCase } from '../../application/use-cases/logout.use-case.js';
import { RefreshSessionUseCase } from '../../application/use-cases/refresh-session.use-case.js';
import { VerifyEmailUseCase } from '../../application/use-cases/verify-email.use-case.js';
import { ResendVerificationUseCase } from '../../application/use-cases/resend-verification.use-case.js';
import { RequestPasswordResetUseCase } from '../../application/use-cases/request-password-reset.use-case.js';
import { ResetPasswordUseCase } from '../../application/use-cases/reset-password.use-case.js';
import { ChangePasswordUseCase } from '../../application/use-cases/change-password.use-case.js';
import { GetCurrentStaffUseCase } from '../../application/use-cases/get-current-staff.use-case.js';
import { CurrentUser } from '../decorators/current-user.decorator.js';
import { Roles } from '../decorators/roles.decorator.js';
import { JwtAuthGuard } from '../guards/jwt-auth.guard.js';
import { RolesGuard } from '../guards/roles.guard.js';
import {
  loginStaffSchema,
  verifyEmailSchema,
  resendVerificationSchema,
  requestPasswordResetSchema,
  resetPasswordSchema,
  changePasswordSchema,
  type LoginStaffDto,
  type VerifyEmailDto,
  type ResendVerificationDto,
  type RequestPasswordResetDto,
  type ResetPasswordDto,
  type ChangePasswordDto,
} from '../dtos/auth.dto.js';
import type { AccessTokenPayload } from '../../domain/services/jwt-token.service.js';

@Controller('auth')
export class AuthController {
  private readonly accessCookieOptions: CookieOptions;
  private readonly refreshCookieOptions: CookieOptions;

  constructor(
    private readonly configService: ConfigService,
    private readonly loginUseCase: LoginUseCase,
    private readonly logoutUseCase: LogoutUseCase,
    private readonly refreshSessionUseCase: RefreshSessionUseCase,
    private readonly verifyEmailUseCase: VerifyEmailUseCase,
    private readonly resendVerificationUseCase: ResendVerificationUseCase,
    private readonly requestPasswordResetUseCase: RequestPasswordResetUseCase,
    private readonly resetPasswordUseCase: ResetPasswordUseCase,
    private readonly changePasswordUseCase: ChangePasswordUseCase,
    private readonly getCurrentStaffUseCase: GetCurrentStaffUseCase,
  ) {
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

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body(new ZodValidationPipe(loginStaffSchema)) dto: LoginStaffDto,
    @NestReq() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.loginUseCase.execute(dto, {
      ...(req.headers['user-agent']
        ? { userAgent: req.headers['user-agent'] }
        : {}),
      ...(req.ip ? { ipAddress: req.ip } : {}),
    });
    this.setAuthCookies(res, result.accessToken, result.refreshToken);
    return { user: StaffResponseMapper.toResponse(result.staff) };
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(
    @NestReq() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refresh = req.cookies?.['refresh_token'] as string | undefined;
    await this.logoutUseCase.execute(refresh);
    this.clearAuthCookies(res);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @NestReq() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refresh = req.cookies?.['refresh_token'] as string | undefined;
    const result = await this.refreshSessionUseCase.execute(refresh, {
      ...(req.headers['user-agent']
        ? { userAgent: req.headers['user-agent'] }
        : {}),
      ...(req.ip ? { ipAddress: req.ip } : {}),
    });
    this.setAuthCookies(res, result.accessToken, result.refreshToken);
    return { ok: true };
  }

  @Post('verify-email')
  @HttpCode(HttpStatus.NO_CONTENT)
  async verifyEmail(
    @Body(new ZodValidationPipe(verifyEmailSchema)) dto: VerifyEmailDto,
  ) {
    await this.verifyEmailUseCase.execute(dto);
  }

  @Post('resend-verification')
  @HttpCode(HttpStatus.NO_CONTENT)
  async resendVerification(
    @Body(new ZodValidationPipe(resendVerificationSchema))
    dto: ResendVerificationDto,
  ) {
    await this.resendVerificationUseCase.execute(dto);
  }

  @Post('request-password-reset')
  @HttpCode(HttpStatus.NO_CONTENT)
  async requestPasswordReset(
    @Body(new ZodValidationPipe(requestPasswordResetSchema))
    dto: RequestPasswordResetDto,
  ) {
    await this.requestPasswordResetUseCase.execute(dto);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  async resetPassword(
    @Body(new ZodValidationPipe(resetPasswordSchema)) dto: ResetPasswordDto,
  ) {
    await this.resetPasswordUseCase.execute(dto);
  }

  @Post('change-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(USER_ROLES.ADMIN, USER_ROLES.OPERATOR)
  async changePassword(
    @CurrentUser() user: AccessTokenPayload,
    @Body(new ZodValidationPipe(changePasswordSchema)) dto: ChangePasswordDto,
  ) {
    await this.changePasswordUseCase.execute(user.sub, dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@CurrentUser() user: AccessTokenPayload) {
    const staff = await this.getCurrentStaffUseCase.execute(user.sub);
    return { user: StaffResponseMapper.toResponse(staff) };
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
