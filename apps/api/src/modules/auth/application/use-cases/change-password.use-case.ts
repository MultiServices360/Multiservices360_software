import { Injectable } from '@nestjs/common';
import type { ChangePasswordDto } from '@ms360/shared';

import { StaffRepository } from 'src/modules/staff/domain/repositories/staff.repository.js';
import { StaffNotFoundError } from 'src/modules/staff/domain/errors/staff.errors.js';

import { InvalidCurrentPasswordError } from '../../domain/errors/auth.errors.js';
import { RefreshTokenRepository } from '../../domain/repositories/refresh-token.repository.js';
import { PasswordHasher } from '../../domain/services/password-hasher.js';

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
