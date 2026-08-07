import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { USER_ROLES } from '@ms360/shared';

import {
  JwtTokenService,
  type AccessTokenPayload,
} from '../../../auth/domain/services/jwt-token.service';
import type { AuthenticatedRequest } from '../../../auth/interface/guards/jwt-auth.guard';
import { StaffRepository } from '../../domain/repositories/staff.repository';

/**
 * Allows unauthenticated staff creation only when the users table is empty
 * (bootstrap). Otherwise requires a valid ADMIN access token cookie.
 */
@Injectable()
export class AdminOrBootstrapGuard implements CanActivate {
  constructor(
    private readonly staffRepository: StaffRepository,
    private readonly jwtTokenService: JwtTokenService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const existing = await this.staffRepository.findAll();
    if (existing.length === 0) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest<AuthenticatedRequest>();
    const token = request.cookies?.['access_token'] as string | undefined;
    if (!token) {
      throw new UnauthorizedException('No autenticado');
    }

    let payload: AccessTokenPayload;
    try {
      payload = await this.jwtTokenService.verifyAccessToken(token);
    } catch {
      throw new UnauthorizedException('Sesión inválida o expirada');
    }

    if (payload.role !== USER_ROLES.ADMIN) {
      throw new ForbiddenException('No tenés permisos para esta acción');
    }

    request.user = payload;
    return true;
  }
}
