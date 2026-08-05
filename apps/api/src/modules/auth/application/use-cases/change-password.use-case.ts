import { Injectable } from '@nestjs/common';
import type { ChangePasswordDto } from '@ms360/shared';

import { StaffRepository } from '../../../staff/domain/repositories/staff.repository';
import { StaffNotFoundError } from '../../../staff/domain/errors/staff.errors';

import { InvalidCurrentPasswordError } from '../../domain/errors/auth.errors';
import { RefreshTokenRepository } from '../../domain/repositories/refresh-token.repository';
import { PasswordHasher } from '../../domain/services/password-hasher';

@Injectable()
export class ChangePasswordUseCase {
  constructor(
    private readonly staffRepository: StaffRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly refreshTokens: RefreshTokenRepository,
  ) {}

  async execute(userId: string, dto: ChangePasswordDto): Promise<void> {
    const staff = await this.staffRepository.findById(userId);
    if (!staff || !staff.password) {
      throw new StaffNotFoundError(userId);
    }

    const valid = await this.passwordHasher.verify(
      dto.currentPassword,
      staff.password,
    );
    if (!valid) {
      throw new InvalidCurrentPasswordError();
    }

    const hashed = await this.passwordHasher.hash(dto.newPassword);
    staff.setPassword(hashed);
    await this.staffRepository.update(staff);
    await this.refreshTokens.revokeAllForUser(staff.id);
  }
}
