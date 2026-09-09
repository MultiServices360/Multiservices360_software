import { Injectable } from '@nestjs/common';
import { AsyncLocalStorage } from 'node:async_hooks';
import type { Prisma } from '@ms360/database';

import { PostgresqlService } from './postgresql.service';
import { TransactionManager } from './transaction-manager';

type TxStore = { tx: Prisma.TransactionClient };

/**
 * Prisma adapter for TransactionManager.
 *
 * Uses AsyncLocalStorage to propagate the active transaction client through
 * the async call chain. Repositories call getClient() to resolve the current
 * client — the transaction client when inside a transaction, or the plain
 * PostgresqlService otherwise.
 */
@Injectable()
export class PrismaTransactionManager implements TransactionManager {
  private readonly als = new AsyncLocalStorage<TxStore>();

  constructor(private readonly db: PostgresqlService) {}

  async run<T>(fn: () => Promise<T>): Promise<T> {
    return this.db.runInTransaction(async (tx) => {
      return this.als.run({ tx }, fn);
    });
  }

  /**
   * Returns the active transaction client if inside a transaction,
   * otherwise the plain PostgresqlService (auto-commit per query).
   */
  getClient(): Prisma.TransactionClient | PostgresqlService {
    return this.als.getStore()?.tx ?? this.db;
  }
}
