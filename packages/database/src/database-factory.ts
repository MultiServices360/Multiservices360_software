import { PrismaClient } from "./generated/prisma/client";
import {
  getPostgresClientConfig,
  createPostgresClient,
} from "./adapters/postgresql.adapter";
import type { DatabaseFactoryConfig } from "./types";

export class DatabaseFactory {
  static getConfig(config: DatabaseFactoryConfig) {
    const { providers, connectionString, isProduction, ssl } = config;
    switch (providers) {
      case "postgresql":
        return getPostgresClientConfig({
          connectionString,
          isProduction,
          ssl,
        });
      default:
        throw new Error(`Provider ${providers} not supported`);
    }
  }

  static create(config: DatabaseFactoryConfig): PrismaClient {
    const { providers, connectionString, isProduction, ssl } = config;
    switch (providers) {
      case "postgresql":
        return createPostgresClient({
          connectionString,
          isProduction,
          ssl,
        });
      default:
        throw new Error(`Provider ${providers} not supported`);
    }
  }
}

export const createPrismaClient = DatabaseFactory.create;
