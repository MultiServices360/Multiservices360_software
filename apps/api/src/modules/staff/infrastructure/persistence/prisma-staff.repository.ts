import { Injectable } from '@nestjs/common';
import type { Prisma } from '@ms360/database';

import { PostgresqlService } from 'src/core/database/index.js';
import { Staff } from '../../domain/entities/staff.entity.js';
import { StaffRepository } from '../../domain/repositories/staff.repository.js';
import { StaffNotFoundError } from '../../domain/errors/staff.errors.js';

type PrismaUser = Prisma.UserGetPayload<object>;

@Injectable()
export class PrismaStaffRepository extends StaffRepository {
  constructor(private readonly db: PostgresqlService) {
    super();
  }

  async findById(id: string): Promise<Staff | null> {
    const row = await this.db.user.findUnique({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  async findByEmail(email: string): Promise<Staff | null> {
    const row = await this.db.user.findUnique({ where: { email } });
    return row ? this.toDomain(row) : null;
  }

  async findByUsername(username: string): Promise<Staff | null> {
    const row = await this.db.user.findUnique({ where: { username } });
    return row ? this.toDomain(row) : null;
  }

  async findByWhatsapp(whatsapp: string): Promise<Staff | null> {
    const row = await this.db.user.findUnique({ where: { whatsapp } });
    return row ? this.toDomain(row) : null;
  }

  async findAll(): Promise<Staff[]> {
    const rows = await this.db.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((row) => this.toDomain(row));
  }

  async save(staff: Staff): Promise<void> {
    const plain = staff.toPlainObject();

    await this.db.user.create({
      data: {
        id: plain.id,
        username: plain.username,
        whatsapp: plain.whatsapp,
        email: plain.email,
        password: plain.password,
        name: plain.name,
        lastName: plain.lastName,
        role: plain.role,
        profilePicture: plain.profilePicture,
        country: plain.country,
        isEmailVerified: plain.isEmailVerified,
        isActive: plain.isActive,
        lastLoginAt: plain.lastLoginAt,
      },
    });
  }

  async update(staff: Staff): Promise<void> {
    const plain = staff.toPlainObject();

    await this.db.user.update({
      where: { id: plain.id },
      data: {
        username: plain.username,
        whatsapp: plain.whatsapp,
        email: plain.email,
        password: plain.password,
        name: plain.name,
        lastName: plain.lastName,
        role: plain.role,
        profilePicture: plain.profilePicture,
        country: plain.country,
        isEmailVerified: plain.isEmailVerified,
        isActive: plain.isActive,
        lastLoginAt: plain.lastLoginAt,
      },
    });
  }

  async delete(id: string): Promise<void> {
    const staff = await this.findById(id);
    if (!staff) {
      throw new StaffNotFoundError(id);
    }

    staff.deactivate();
    await this.update(staff);
  }

  private toDomain(row: PrismaUser): Staff {
    return Staff.reconstitute({
      id: row.id,
      username: row.username,
      whatsapp: row.whatsapp,
      email: row.email,
      password: row.password,
      name: row.name,
      lastName: row.lastName,
      role: row.role,
      profilePicture: row.profilePicture,
      country: row.country,
      isEmailVerified: row.isEmailVerified,
      isActive: row.isActive,
      lastLoginAt: row.lastLoginAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }
}
