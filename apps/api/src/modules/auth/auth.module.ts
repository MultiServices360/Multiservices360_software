import { Module, forwardRef } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';

import { MailModule } from '../../core/mail';
import { StaffModule } from '../staff/staff.module';

import { EnqueueEmailVerificationUseCase } from './application/use-cases/enqueue-email-verification.use-case';
import { VerifyEmailUseCase } from './application/use-cases/verify-email.use-case';
import { ResendVerificationUseCase } from './application/use-cases/resend-verification.use-case';
import { LoginUseCase } from './application/use-cases/login.use-case';
import { LogoutUseCase } from './application/use-cases/logout.use-case';
import { RefreshSessionUseCase } from './application/use-cases/refresh-session.use-case';
import { RequestPasswordResetUseCase } from './application/use-cases/request-password-reset.use-case';
import { ResetPasswordUseCase } from './application/use-cases/reset-password.use-case';
import { ChangePasswordUseCase } from './application/use-cases/change-password.use-case';
import { AdminRequestPasswordResetUseCase } from './application/use-cases/admin-request-password-reset.use-case';
import { GetCurrentStaffUseCase } from './application/use-cases/get-current-staff.use-case';

import { EmailVerificationTokenRepository } from './domain/repositories/email-verification-token.repository';
import { PasswordResetTokenRepository } from './domain/repositories/password-reset-token.repository';
import { RefreshTokenRepository } from './domain/repositories/refresh-token.repository';
import { PasswordHasher } from './domain/services/password-hasher';
import { SecureTokenService } from './domain/services/secure-token.service';
import { JwtTokenService } from './domain/services/jwt-token.service';
import { EmailVerifiedNotifier } from './domain/services/email-verified-notifier';

import { PrismaEmailVerificationTokenRepository } from './infrastructure/persistence/prisma-email-verification-token.repository';
import { PrismaPasswordResetTokenRepository } from './infrastructure/persistence/prisma-password-reset-token.repository';
import { PrismaRefreshTokenRepository } from './infrastructure/persistence/prisma-refresh-token.repository';
import { BcryptPasswordHasher } from './infrastructure/services/bcrypt-password-hasher.service';
import { CryptoSecureTokenService } from './infrastructure/services/crypto-secure-token.service';
import { JoseJwtTokenService } from './infrastructure/services/jose-jwt-token.service';
import { SocketEmailVerifiedNotifier } from './infrastructure/services/socket-email-verified-notifier.service';
import { AuthEventsGateway } from './infrastructure/http/auth-events.gateway';

import { AuthController } from './interface/controllers/auth.controller';
import { JwtAuthGuard } from './interface/guards/jwt-auth.guard';
import { RolesGuard } from './interface/guards/roles.guard';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        ttl: 60_000, // 1 minute
        limit: 1000, // effectively no global limit; sensitive endpoints override
      },
    ]),
    MailModule,
    forwardRef(() => StaffModule),
  ],
  controllers: [AuthController],
  providers: [
    EnqueueEmailVerificationUseCase,
    VerifyEmailUseCase,
    ResendVerificationUseCase,
    LoginUseCase,
    LogoutUseCase,
    RefreshSessionUseCase,
    RequestPasswordResetUseCase,
    ResetPasswordUseCase,
    ChangePasswordUseCase,
    AdminRequestPasswordResetUseCase,
    GetCurrentStaffUseCase,
    AuthEventsGateway,
    JwtAuthGuard,
    RolesGuard,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    { provide: PasswordHasher, useClass: BcryptPasswordHasher },
    { provide: SecureTokenService, useClass: CryptoSecureTokenService },
    { provide: JwtTokenService, useClass: JoseJwtTokenService },
    {
      provide: EmailVerificationTokenRepository,
      useClass: PrismaEmailVerificationTokenRepository,
    },
    {
      provide: PasswordResetTokenRepository,
      useClass: PrismaPasswordResetTokenRepository,
    },
    {
      provide: RefreshTokenRepository,
      useClass: PrismaRefreshTokenRepository,
    },
    {
      provide: EmailVerifiedNotifier,
      useClass: SocketEmailVerifiedNotifier,
    },
  ],
  exports: [
    EnqueueEmailVerificationUseCase,
    AdminRequestPasswordResetUseCase,
    JwtTokenService,
    JwtAuthGuard,
    RolesGuard,
  ],
})
export class AuthModule {}
