import { Injectable } from '@nestjs/common';
import type { ResendVerificationDto } from '@ms360/shared';

import { TransactionManager } from '../../../../core/database';

import { StaffRepository } from '../../../staff/domain/repositories/staff.repository';

import { EnqueueEmailVerificationUseCase } from './enqueue-email-verification.use-case';

@Injectable()
export class ResendVerificationUseCase {
  constructor(
    private readonly staffRepository: StaffRepository,
    private readonly enqueueEmailVerification: EnqueueEmailVerificationUseCase,
    private readonly txManager: TransactionManager,
  ) {}

  /**
   * Always succeeds from the caller's POV (no email enumeration).
   * Only enqueues if the staff exists and email is not verified yet.
   *
   * The staff lookup and the verification enqueue are executed inside a
   * single database transaction to guarantee atomicity.
   */
  async execute(dto: ResendVerificationDto): Promise<void> {
    await this.txManager.run(async () => {
      const staff = await this.staffRepository.findByEmail(dto.email);
      if (!staff || staff.isEmailVerified || !staff.isActive) {
        return;
      }
      await this.enqueueEmailVerification.execute(staff);
    });
  }
}
