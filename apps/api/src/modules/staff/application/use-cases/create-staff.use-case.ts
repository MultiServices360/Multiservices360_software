import { Injectable } from '@nestjs/common';
import type { CreateStaffDto } from '@ms360/shared';
import { randomUUID } from 'node:crypto';

import { TransactionManager } from '../../../../core/database';

import { EnqueueEmailVerificationUseCase } from '../../../auth/application/use-cases/enqueue-email-verification.use-case';

import { Staff } from '../../domain/entities/staff.entity';
import { StaffAlreadyExistsError } from '../../domain/errors/staff.errors';
import { StaffRepository } from '../../domain/repositories/staff.repository';

/**
 * Creates a staff member without an initial password (auth flow B)
 * and enqueues the email verification message in the outbox.
 *
 * The staff creation and the email verification enqueue are executed
 * inside a single database transaction to guarantee atomicity.
 */
@Injectable()
export class CreateStaffUseCase {
  constructor(
    private readonly staffRepository: StaffRepository,
    private readonly enqueueEmailVerification: EnqueueEmailVerificationUseCase,
    private readonly txManager: TransactionManager,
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

    await this.txManager.run(async () => {
      await this.staffRepository.save(staff);
      await this.enqueueEmailVerification.execute(staff);
    });

    return staff;
  }
}
