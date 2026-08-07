import { Injectable } from '@nestjs/common';

import { Staff } from '../../domain/entities/staff.entity';
import { StaffRepository } from '../../domain/repositories/staff.repository';

@Injectable()
export class ListStaffUseCase {
  constructor(private readonly staffRepository: StaffRepository) {}

  async execute(): Promise<Staff[]> {
    return this.staffRepository.findAll();
  }
}
