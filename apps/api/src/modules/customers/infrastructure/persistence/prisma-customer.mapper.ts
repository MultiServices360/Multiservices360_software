import type { Prisma } from '@ms360/database';

import { Customer } from '../../domain/entities/customer.entity';

type CustomerRow = Prisma.CustomerGetPayload<object>;

export function toCustomerDomain(row: CustomerRow): Customer {
  return Customer.reconstitute({
    id: row.id,
    username: row.username,
    name: row.name,
    whatsapp: row.whatsapp,
    email: row.email,
    notes: row.notes,
    advanceBalance: Number(row.advanceBalance),
    advanceUpdatedAt: row.advanceUpdatedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}
