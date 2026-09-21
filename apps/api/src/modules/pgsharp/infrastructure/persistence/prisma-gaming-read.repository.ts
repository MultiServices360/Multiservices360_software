import { Injectable } from '@nestjs/common';
import { Prisma } from '@ms360/database';
import { gamingLicenseSearchTerms } from '@ms360/shared';

import { PostgresqlService } from '../../../../core/database';
import { GamingAccount } from '../../domain/entities/gaming-account.entity';
import {
  GamingReadRepository,
  type GamingMetrics,
  type LookupResult,
  type RenewalsBoardStatus,
} from '../../domain/repositories/gaming-read.repository';
import {
  accountWithDevicesInclude,
  toGamingAccountDomain,
} from './gaming-prisma.mapper';

@Injectable()
export class PrismaGamingReadRepository extends GamingReadRepository {
  constructor(private readonly db: PostgresqlService) {
    super();
  }

  async listRenewalsBoard(
    status: RenewalsBoardStatus,
    expiringWithinDays: number,
    billingCycle?: 'MONTHLY' | 'QUARTERLY',
  ): Promise<GamingAccount[]> {
    const now = new Date();
    const soon = new Date(now);
    soon.setDate(soon.getDate() + expiringWithinDays);

    let where: Prisma.GamingAccountWhereInput = { isActive: true };

    if (status === 'expiring') {
      where = {
        isActive: true,
        accountEndDate: { gte: now, lte: soon },
      };
    } else if (status === 'expired') {
      where = {
        isActive: true,
        accountEndDate: { lt: now },
      };
    } else {
      where = {
        isActive: true,
        accountEndDate: { gt: soon },
      };
    }

    if (billingCycle) {
      where = { ...where, billingCycle };
    }

    const rows = await this.db.gamingAccount.findMany({
      where,
      include: accountWithDevicesInclude,
      orderBy: { accountEndDate: 'asc' },
    });
    return rows.map((row) => toGamingAccountDomain(row));
  }

  async lookup(q: string): Promise<LookupResult | null> {
    const trimmed = q.trim();
    const keyTerms = gamingLicenseSearchTerms(trimmed);
    const keyOr: Prisma.GamingAccountWhereInput[] = keyTerms.flatMap(
      (keyTerm) => [
        { pgsharpKey: { equals: keyTerm, mode: 'insensitive' as const } },
        { pgsharpKey: { contains: keyTerm, mode: 'insensitive' as const } },
        { accountId: { equals: keyTerm, mode: 'insensitive' as const } },
        { accountId: { contains: keyTerm, mode: 'insensitive' as const } },
      ],
    );

    const byKey =
      keyOr.length > 0
        ? await this.db.gamingAccount.findFirst({
            where: { OR: keyOr },
            include: accountWithDevicesInclude,
          })
        : null;
    if (byKey) {
      return {
        account: toGamingAccountDomain(byKey),
        matchedBy: 'key',
        claimId: null,
        deviceId: null,
      };
    }

    const sale = await this.db.sale.findFirst({
      where: { claimId: trimmed },
      include: {
        gamingDevice: {
          include: {
            gamingAccount: { include: accountWithDevicesInclude },
          },
        },
      },
    });

    if (sale?.gamingDevice?.gamingAccount) {
      return {
        account: toGamingAccountDomain(sale.gamingDevice.gamingAccount),
        matchedBy: 'claimId',
        claimId: sale.claimId,
        deviceId: sale.gamingDeviceId,
      };
    }

    const byDevice = await this.db.gamingDevice.findFirst({
      where: {
        OR: [
          { customerWhatsapp: { contains: trimmed, mode: 'insensitive' } },
          { customer: { name: { contains: trimmed, mode: 'insensitive' } } },
        ],
      },
      include: {
        gamingAccount: { include: accountWithDevicesInclude },
      },
    });

    if (byDevice?.gamingAccount) {
      return {
        account: toGamingAccountDomain(byDevice.gamingAccount),
        matchedBy: 'claimId',
        claimId: null,
        deviceId: byDevice.id,
      };
    }

    const byEmail = await this.db.gamingAccount.findFirst({
      where: { email: { contains: trimmed, mode: 'insensitive' } },
      include: accountWithDevicesInclude,
    });

    if (byEmail) {
      return {
        account: toGamingAccountDomain(byEmail),
        matchedBy: 'key',
        claimId: null,
        deviceId: null,
      };
    }

    return null;
  }

  async getMetrics(expiringWithinDays = 4): Promise<GamingMetrics> {
    const soon = new Date();
    soon.setDate(soon.getDate() + expiringWithinDays);
    const now = new Date();

    const [
      availableSlots,
      occupiedSlots,
      activeAccounts,
      accountsExpiringSoon,
    ] = await Promise.all([
      this.db.gamingDevice.count({ where: { status: 'AVAILABLE' } }),
      this.db.gamingDevice.count({ where: { status: 'OCCUPIED' } }),
      this.db.gamingAccount.count({ where: { isActive: true } }),
      this.db.gamingAccount.count({
        where: {
          isActive: true,
          accountEndDate: { lte: soon, gte: now },
        },
      }),
    ]);

    return {
      availableSlots,
      occupiedSlots,
      activeAccounts,
      accountsExpiringSoon,
    };
  }
}
