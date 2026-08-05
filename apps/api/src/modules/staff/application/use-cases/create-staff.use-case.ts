import { Injectable } from '@nestjs/common';
import type { CreateStaffDto } from '@ms360/shared';
import { randomUUID } from 'node:crypto';

import { EnqueueEmailVerificationUseCase } from 'src/modules/auth/application/use-cases/enqueue-email-verification.use-case.js';

import { Staff } from '../../domain/entities/staff.entity.js';
import { StaffAlreadyExistsError } from '../../domain/errors/staff.errors.js';
import { StaffRepository } from '../../domain/repositories/staff.repository.js';

/**
 * Creates a staff member without an initial password (auth flow B)
 * and enqueues the email verification message in the outbox.
 */
@Injectable()
export class CreateStaffUseCase {
  constructor(
    private readonly staffRepository: StaffRepository,
    private readonly enqueueEmailVerification: EnqueueEmailVerificationUseCase,
  ) {}

  async execute(dto: CreateStaffDto): Promise<Staff> {
    const existingByEmail = await this.staffRepository.findByEmail(dto.email);
    if (existingByEmail) {
      throw new StaffAlreadyExistsError('correo electrónico');
    }

    const existingByUsername = await this.staffRepository.findByUsername(
      dto.username,
    );
    if (existingByUsername) {
      throw new StaffAlreadyExistsError('usuario');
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
        password: null,
        profilePicture: dto.profilePicture ?? null,
      },
      randomUUID(),
    );

    await this.staffRepository.save(staff);
    await this.enqueueEmailVerification.execute(staff);

    return staff;
  }
}
