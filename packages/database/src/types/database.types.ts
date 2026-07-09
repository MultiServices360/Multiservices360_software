import type { PoolConfig } from "pg";

// * Types adapters

export interface PostgresqlAdapterConfig {
  connectionString: string;
  isProduction: boolean;
  /**
   * SSL del pool de pg.
   * - undefined/false: sin SSL (ej: localhost)
   * - true: SSL con validacion completa del certificado
   * - objeto: ConnectionOptions de pg (ej: { ca: "..." })
   */
  ssl?: PoolConfig["ssl"];
}

// * types providers

export type DatabaseProviders = "postgresql" | "mysql" | "mongodb";

// * database factory config

export interface DatabaseFactoryConfig {
  providers: DatabaseProviders;
  connectionString: string;
  isProduction: boolean;
  ssl?: PoolConfig["ssl"];
}
