import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { CreateStaffDto } from '@ms360/shared';

import { Staff } from '../../domain/entities/staff.entity.js';
import { StaffRepository } from '../../domain/repositories/staff.repository.js';
import { StaffAlreadyExistsError } from '../../domain/errors/staff.errors.js';

/**
 * Creates a staff member without an initial password (auth flow B).
 * The staff sets their password later via the email verification link.
 */
@Injectable()
export class CreateStaffUseCase {
  constructor(private readonly staffRepository: StaffRepository) {}

  async execute(dto: CreateStaffDto): Promise<Staff> {
    const existingByEmail = await this.staffRepository.findByEmail(dto.email);
    if (existingByEmail) {
      throw new StaffAlreadyExistsError('email');
    }

    const existingByUsername = await this.staffRepository.findByUsername(
      dto.username,
    );
    if (existingByUsername) {
      throw new StaffAlreadyExistsError('username');
    }

    const existingByWhatsapp = await this.staffRepository.findByWhatsapp(
      dto.whatsapp,
    );
    if (existingByWhatsapp) {
      throw new StaffAlreadyExistsError('whatsapp');
    }

    const staff = Staff.create(
      {
        username: dto.username,
        whatsapp: dto.whatsapp,
        email: dto.email,
        name: dto.name,
        lastName: dto.lastName ?? null,
        role: dto.role,
        country: dto.country,
        isActive: dto.isActive,
        // Flow B: password is always null at creation; set via verification link.
        password: null,
        profilePicture: dto.profilePicture ?? null,
      },
      randomUUID(),
    );

    await this.staffRepository.save(staff);
    return staff;
  }
}
