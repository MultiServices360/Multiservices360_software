import { Injectable } from '@nestjs/common';

import { StaffNotFoundError } from '../../domain/errors/staff.errors';
import { StaffRepository } from '../../domain/repositories/staff.repository';

@Injectable()
export class DeactivateStaffUseCase {
  constructor(private readonly staffRepository: StaffRepository) {}

  async execute(id: string): Promise<void> {
    const staff = await this.staffRepository.findById(id);
    if (!staff) {
      throw new StaffNotFoundError(id);
    }

    await this.staffRepository.delete(id);
  }
}
