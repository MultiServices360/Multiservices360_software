import { Injectable } from '@nestjs/common';
import type { ResendVerificationDto } from '@ms360/shared';

import { StaffRepository } from '../../../staff/domain/repositories/staff.repository';

import { EnqueueEmailVerificationUseCase } from './enqueue-email-verification.use-case';

@Injectable()
export class ResendVerificationUseCase {
  constructor(
    private readonly staffRepository: StaffRepository,
    private readonly enqueueEmailVerification: EnqueueEmailVerificationUseCase,
  ) {}

  /**
   * Always succeeds from the caller's POV (no email enumeration).
   * Only enqueues if the staff exists and email is not verified yet.
   */
  async execute(dto: ResendVerificationDto): Promise<void> {
    const staff = await this.staffRepository.findByEmail(dto.email);
    if (!staff || staff.isEmailVerified || !staff.isActive) {
      return;
    }
    await this.enqueueEmailVerification.execute(staff);
  }
}
