import { Injectable } from '@nestjs/common';

import { Staff } from '../../domain/entities/staff.entity';
import { StaffNotFoundError } from '../../domain/errors/staff.errors';
import { StaffRepository } from '../../domain/repositories/staff.repository';

@Injectable()
export class GetStaffUseCase {
  constructor(private readonly staffRepository: StaffRepository) {}

  async execute(id: string): Promise<Staff> {
    const staff = await this.staffRepository.findById(id);
    if (!staff) {
      throw new StaffNotFoundError(id);
    }
    return staff;
  }
}
