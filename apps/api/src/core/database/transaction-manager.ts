/**
 * Port for transactional boundaries.
 *
 * This abstraction belongs to the core/application layer and must NOT depend
 * on Prisma or any concrete ORM. Infrastructure adapters implement this
 * contract to provide atomic execution across multiple repositories.
 */
export abstract class TransactionManager {
  /**
   * Runs the given function inside a database transaction.
   * If the function throws, the transaction is rolled back.
   * If it completes, the transaction is committed.
   */
  abstract run<T>(fn: () => Promise<T>): Promise<T>;
}
