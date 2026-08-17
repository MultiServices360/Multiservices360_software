import { PoolConfig } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  ErrorFormat,
  LogLevel,
  TransactionIsolationLevel,
} from "../generated/prisma/internal/prismaNamespace";
import { PostgresqlAdapterConfig } from "../types";
import { PrismaClient } from "../generated/prisma/client";

/**
 * Retorna la configuracion del constructor de PrismaClient para PostgreSQL
 * @param connectionString - La cadena de conexion a la base de datos
 * @param isProduction - Indica si el entorno es de produccion
 * @param ssl - Configuracion SSL del pool (boolean o ConnectionOptions de pg)
 * @returns La configuracion del constructor del adapter de Prisma para PostgreSQL
 * include: adapter (PrismaPg), LogLevel[], ErrorFormat, transactionOptions
 * utils: - Nestjs prismaservice extended ( PrismaClient + supports transaction)
 *        - Scripts standalone createPostgresClient
 */

export const getPostgresClientConfig = ({
  connectionString,
  isProduction = false,
  ssl,
}: PostgresqlAdapterConfig) => {
  if (!connectionString) {
    throw new Error("Connection string is required");
  }

  const poolConfig: PoolConfig = {
    connectionString,
    max: isProduction ? 20 : 10,
    // ? Fail fast: esperar 60s por limpiar conexion cuando esta inactiva
    idleTimeoutMillis: isProduction ? 60000 : 30000,
    // ? Fail fast: Max time to wait for a connection
    connectionTimeoutMillis: isProduction ? 10000 : 30000,
    // ? Maximo de usos de una conexion antes de limpiarla
    maxUses: isProduction ? 1000 : 500,
  };

  if (ssl) {
    // ? true => validacion completa del certificado (rejectUnauthorized: true)
    poolConfig.ssl = ssl === true ? { rejectUnauthorized: true } : ssl;
  }

  const logLevels: LogLevel[] = isProduction
    ? ["error"]
    : ["query", "error", "warn"];

  // ? Se pasa el PoolConfig (no un Pool externo) para que PrismaPg sea dueño
  // ? del pool y $disconnect() cierre las conexiones correctamente.
  const adapter = new PrismaPg(poolConfig);

  const errorFormat: ErrorFormat = isProduction ? "minimal" : "pretty";

  return {
    adapter,
    log: logLevels,
    errorFormat,

    transactionOptions: {
      maxWait: isProduction ? 5000 : 30000,
      timeout: isProduction ? 5000 : 30000,
      isolationLevel: TransactionIsolationLevel.ReadCommitted,
    },
  };
};
/**
 * Crea un cliente de Prisma already configured para PostgreSQL
 * @param config - La configuracion del cliente de Prisma para PostgreSQL
 * @returns Un cliente de Prisma already configured para PostgreSQL
 * Use getPostgresClientConfig internamente
 * uses: - Para scripts standalone fuera de nestjs
 */

export const createPostgresClient = (
  config: PostgresqlAdapterConfig,
): PrismaClient => {
  const postgresClientConfig = getPostgresClientConfig(config);
  return new PrismaClient(postgresClientConfig);
};
