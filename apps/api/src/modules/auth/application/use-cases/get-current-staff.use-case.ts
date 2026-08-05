import { Injectable } from '@nestjs/common';

import { StaffRepository } from '../../../staff/domain/repositories/staff.repository';
import { StaffNotFoundError } from '../../../staff/domain/errors/staff.errors';
import type { Staff } from '../../../staff/domain/entities/staff.entity';

@Injectable()
export class GetCurrentStaffUseCase {
  constructor(private readonly staffRepository: StaffRepository) {}

  async execute(userId: string): Promise<Staff> {
    const staff = await this.staffRepository.findById(userId);
    if (!staff || !staff.isActive) {
      throw new StaffNotFoundError(userId);
    }
    return staff;
  }
}
