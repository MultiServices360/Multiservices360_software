import { Injectable } from '@nestjs/common';
import type { UpdateStaffDto } from '@ms360/shared';

import { Staff } from '../../domain/entities/staff.entity';
import {
  StaffAlreadyExistsError,
  StaffNotFoundError,
} from '../../domain/errors/staff.errors';
import { StaffRepository } from '../../domain/repositories/staff.repository';

@Injectable()
export class UpdateStaffUseCase {
  constructor(private readonly staffRepository: StaffRepository) {}

  async execute(id: string, dto: UpdateStaffDto): Promise<Staff> {
    const staff = await this.staffRepository.findById(id);
    if (!staff) {
      throw new StaffNotFoundError(id);
    }

    if (dto.email !== undefined && dto.email !== staff.email) {
      const existing = await this.staffRepository.findByEmail(dto.email);
      if (existing) {
        throw new StaffAlreadyExistsError('correo electrónico');
      }
    }

    if (dto.username !== undefined && dto.username !== staff.username) {
      const existing = await this.staffRepository.findByUsername(dto.username);
      if (existing) {
        throw new StaffAlreadyExistsError('usuario');
      }
    }

    if (dto.whatsapp !== undefined && dto.whatsapp !== staff.whatsapp) {
      const existing = await this.staffRepository.findByWhatsapp(dto.whatsapp);
      if (existing) {
        throw new StaffAlreadyExistsError('whatsapp');
      }
    }

    const patch: Parameters<Staff['update']>[0] = {};
    if (dto.username !== undefined) patch.username = dto.username;
    if (dto.email !== undefined) patch.email = dto.email;
    if (dto.name !== undefined) patch.name = dto.name;
    if (dto.lastName !== undefined) patch.lastName = dto.lastName;
    if (dto.whatsapp !== undefined) patch.whatsapp = dto.whatsapp;
    if (dto.country !== undefined) patch.country = dto.country;
    if (dto.profilePicture !== undefined) {
      patch.profilePicture = dto.profilePicture;
    }
    if (dto.role !== undefined) patch.role = dto.role;
    if (dto.isActive !== undefined) patch.isActive = dto.isActive;

    staff.update(patch);
    await this.staffRepository.update(staff);
    return staff;
  }
}
