import { Injectable } from '@nestjs/common';

import { StaffRepository } from 'src/modules/staff/domain/repositories/staff.repository.js';
import { StaffNotFoundError } from 'src/modules/staff/domain/errors/staff.errors.js';

import { RequestPasswordResetUseCase } from './request-password-reset.use-case.js';

@Injectable()
export class AdminRequestPasswordResetUseCase {
  constructor(
    private readonly staffRepository: StaffRepository,
    private readonly requestPasswordReset: RequestPasswordResetUseCase,
  ) {}

  async execute(staffId: string): Promise<void> {
    const staff = await this.staffRepository.findById(staffId);
    if (!staff) {
      throw new StaffNotFoundError(staffId);
    }
    await this.requestPasswordReset.execute({ email: staff.email });
  }
}
