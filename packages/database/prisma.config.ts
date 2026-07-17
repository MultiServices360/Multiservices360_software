import { config } from "dotenv";
import { defineConfig } from "prisma/config";

let environment = config({
  path: ".env",
});

if (!environment.parsed?.DATABASE_URL) {
  environment = config({
    path: ".env.production",
    override: true,
  });
}
if (!environment.parsed?.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: environment.parsed?.DATABASE_URL ?? "",
  },
});
