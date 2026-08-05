import { Injectable } from '@nestjs/common';

import { StaffRepository } from 'src/modules/staff/domain/repositories/staff.repository.js';
import { StaffNotFoundError } from 'src/modules/staff/domain/errors/staff.errors.js';
import type { Staff } from 'src/modules/staff/domain/entities/staff.entity.js';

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
