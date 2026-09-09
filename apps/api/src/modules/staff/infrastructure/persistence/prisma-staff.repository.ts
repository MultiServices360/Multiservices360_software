import { Injectable } from '@nestjs/common';
import type { Prisma } from '@ms360/database';

import { PrismaTransactionManager } from '../../../../core/database';
import { Staff } from '../../domain/entities/staff.entity';
import {
  StaffRepository,
  type StaffPageQuery,
  type StaffPageResult,
} from '../../domain/repositories/staff.repository';
import { StaffNotFoundError } from '../../domain/errors/staff.errors';

type PrismaUser = Prisma.UserGetPayload<object>;

@Injectable()
export class PrismaStaffRepository extends StaffRepository {
  constructor(private readonly txManager: PrismaTransactionManager) {
    super();
  }

  async findById(id: string): Promise<Staff | null> {
    const client = this.txManager.getClient();
    const row = await client.user.findUnique({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  async findByEmail(email: string): Promise<Staff | null> {
    const client = this.txManager.getClient();
    const row = await client.user.findUnique({ where: { email } });
    return row ? this.toDomain(row) : null;
  }

  async findByUsername(username: string): Promise<Staff | null> {
    const client = this.txManager.getClient();
    const row = await client.user.findUnique({ where: { username } });
    return row ? this.toDomain(row) : null;
  }

  async findByWhatsapp(whatsapp: string): Promise<Staff | null> {
    const client = this.txManager.getClient();
    const row = await client.user.findUnique({ where: { whatsapp } });
    return row ? this.toDomain(row) : null;
  }

  async findAll(): Promise<Staff[]> {
    const client = this.txManager.getClient();
    const rows = await client.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((row) => this.toDomain(row));
  }

  async existsAny(): Promise<boolean> {
    const client = this.txManager.getClient();
    const row = await client.user.findFirst({ select: { id: true } });
    return row !== null;
  }

  async count(): Promise<number> {
    const client = this.txManager.getClient();
    return client.user.count();
  }

  async findPage(query: StaffPageQuery): Promise<StaffPageResult> {
    const client = this.txManager.getClient();
    const where = this.buildListWhere(query);

    const [rows, total] = await Promise.all([
      client.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: query.skip,
        take: query.take,
      }),
      client.user.count({ where }),
    ]);

    return {
      items: rows.map((row) => this.toDomain(row)),
      total,
    };
  }

  async save(staff: Staff): Promise<void> {
    const client = this.txManager.getClient();
    const plain = staff.toPlainObject();

    await client.user.create({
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
    const client = this.txManager.getClient();
    const plain = staff.toPlainObject();

    await client.user.update({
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

  private buildListWhere(query: StaffPageQuery): Prisma.UserWhereInput {
    const parts: Prisma.UserWhereInput[] = [];

    if (query.status === 'active') {
      parts.push({ isActive: true });
    } else if (query.status === 'inactive') {
      parts.push({ isActive: false });
    } else if (query.status === 'mail_pending') {
      parts.push({ isEmailVerified: false });
    }

    const q = query.q.trim();
    if (q) {
      parts.push({
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { lastName: { contains: q, mode: 'insensitive' } },
          { username: { contains: q, mode: 'insensitive' } },
          { email: { contains: q, mode: 'insensitive' } },
        ],
      });
    }

    if (parts.length === 0) return {};
    if (parts.length === 1) return parts[0]!;
    return { AND: parts };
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
