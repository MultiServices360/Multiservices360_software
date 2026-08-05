import { Module, forwardRef } from '@nestjs/common';

import { MailModule } from 'src/core/mail/index.js';
import { StaffModule } from '../staff/staff.module.js';

import { EnqueueEmailVerificationUseCase } from './application/use-cases/enqueue-email-verification.use-case.js';
import { VerifyEmailUseCase } from './application/use-cases/verify-email.use-case.js';
import { ResendVerificationUseCase } from './application/use-cases/resend-verification.use-case.js';
import { LoginUseCase } from './application/use-cases/login.use-case.js';
import { LogoutUseCase } from './application/use-cases/logout.use-case.js';
import { RefreshSessionUseCase } from './application/use-cases/refresh-session.use-case.js';
import { RequestPasswordResetUseCase } from './application/use-cases/request-password-reset.use-case.js';
import { ResetPasswordUseCase } from './application/use-cases/reset-password.use-case.js';
import { ChangePasswordUseCase } from './application/use-cases/change-password.use-case.js';
import { AdminRequestPasswordResetUseCase } from './application/use-cases/admin-request-password-reset.use-case.js';
import { GetCurrentStaffUseCase } from './application/use-cases/get-current-staff.use-case.js';

import { EmailVerificationTokenRepository } from './domain/repositories/email-verification-token.repository.js';
import { PasswordResetTokenRepository } from './domain/repositories/password-reset-token.repository.js';
import { RefreshTokenRepository } from './domain/repositories/refresh-token.repository.js';
import { PasswordHasher } from './domain/services/password-hasher.js';
import { SecureTokenService } from './domain/services/secure-token.service.js';
import { JwtTokenService } from './domain/services/jwt-token.service.js';
import { EmailVerifiedNotifier } from './domain/services/email-verified-notifier.js';

import { PrismaEmailVerificationTokenRepository } from './infrastructure/persistence/prisma-email-verification-token.repository.js';
import { PrismaPasswordResetTokenRepository } from './infrastructure/persistence/prisma-password-reset-token.repository.js';
import { PrismaRefreshTokenRepository } from './infrastructure/persistence/prisma-refresh-token.repository.js';
import { BcryptPasswordHasher } from './infrastructure/services/bcrypt-password-hasher.service.js';
import { CryptoSecureTokenService } from './infrastructure/services/crypto-secure-token.service.js';
import { JoseJwtTokenService } from './infrastructure/services/jose-jwt-token.service.js';
import { SocketEmailVerifiedNotifier } from './infrastructure/services/socket-email-verified-notifier.service.js';
import { AuthEventsGateway } from './infrastructure/http/auth-events.gateway.js';

import { AuthController } from './interface/controllers/auth.controller.js';
import { JwtAuthGuard } from './interface/guards/jwt-auth.guard.js';
import { RolesGuard } from './interface/guards/roles.guard.js';

@Module({
  imports: [MailModule, forwardRef(() => StaffModule)],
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
