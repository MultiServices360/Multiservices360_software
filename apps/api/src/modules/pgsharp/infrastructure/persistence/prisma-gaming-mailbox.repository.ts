import { Injectable } from '@nestjs/common';
import type { CreateGamingMailboxDto } from '@ms360/shared';
import { randomUUID } from 'node:crypto';

import { PostgresqlService } from '../../../../core/database';
import type { GamingMailbox } from '../../domain/entities/gaming-mailbox.entity';
import { GamingMailboxAlreadyExistsError } from '../../domain/errors/pgsharp.errors';
import {
  GamingMailboxRepository,
  type MailboxWithCount,
} from '../../domain/repositories/gaming-mailbox.repository';

function toDomain(row: {
  id: string;
  email: string;
  password: string;
  label: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}): GamingMailbox {
  return {
    id: row.id,
    email: row.email,
    passwordEncrypted: row.password,
    label: row.label,
    isActive: row.isActive,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

@Injectable()
export class PrismaGamingMailboxRepository extends GamingMailboxRepository {
  constructor(private readonly db: PostgresqlService) {
    super();
  }

  async listActive(): Promise<GamingMailbox[]> {
    const rows = await this.db.gamingMailbox.findMany({
      where: { isActive: true },
      orderBy: { email: 'asc' },
    });
    return rows.map(toDomain);
  }

  async listAllWithCounts(): Promise<MailboxWithCount[]> {
    const rows = await this.db.gamingMailbox.findMany({
      include: {
        _count: {
          select: { accounts: true },
        },
      },
      orderBy: { email: 'asc' },
    });
    return rows.map((row) => ({
      mailbox: toDomain(row),
      accountsCount: row._count.accounts,
    }));
  }

  async update(
    id: string,
    data: {
      email?: string;
      encryptedPassword?: string;
      label?: string | null;
      isActive?: boolean;
    },
  ): Promise<GamingMailbox> {
    const row = await this.db.gamingMailbox.update({
      where: { id },
      data: {
        ...(data.email !== undefined
          ? { email: data.email.trim().toLowerCase() }
          : {}),
        ...(data.encryptedPassword !== undefined
          ? { password: data.encryptedPassword }
          : {}),
        ...(data.label !== undefined ? { label: data.label } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
    });
    return toDomain(row);
  }

  async delete(id: string): Promise<void> {
    await this.db.gamingMailbox.delete({ where: { id } });
  }

  async countLinkedAccounts(id: string): Promise<number> {
    return this.db.gamingAccount.count({ where: { mailboxId: id } });
  }

  async findById(id: string): Promise<GamingMailbox | null> {
    const row = await this.db.gamingMailbox.findUnique({ where: { id } });
    return row ? toDomain(row) : null;
  }

  async findByEmail(email: string): Promise<GamingMailbox | null> {
    const row = await this.db.gamingMailbox.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    return row ? toDomain(row) : null;
  }

  async create(
    dto: CreateGamingMailboxDto,
    encryptedPassword: string,
    id: string,
  ): Promise<GamingMailbox> {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.findByEmail(email);
    if (existing) {
      throw new GamingMailboxAlreadyExistsError(email);
    }

    const row = await this.db.gamingMailbox.create({
      data: {
        id,
        email,
        password: encryptedPassword,
        label: dto.label ?? null,
      },
    });
    return toDomain(row);
  }

  async upsertByEmail(
    email: string,
    encryptedPassword: string,
    label?: string,
  ): Promise<GamingMailbox> {
    const normalized = email.trim().toLowerCase();
    const existing = await this.findByEmail(normalized);
    if (existing) {
      const row = await this.db.gamingMailbox.update({
        where: { id: existing.id },
        data: {
          password: encryptedPassword,
          ...(label !== undefined ? { label } : {}),
          isActive: true,
        },
      });
      return toDomain(row);
    }

    const row = await this.db.gamingMailbox.create({
      data: {
        id: randomUUID(),
        email: normalized,
        password: encryptedPassword,
        label: label ?? null,
      },
    });
    return toDomain(row);
  }
}
