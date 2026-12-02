import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

function loadEnvIfPresent(filePath: string): void {
  if (existsSync(filePath) && typeof process.loadEnvFile === "function") {
    process.loadEnvFile(filePath);
  }
}

loadEnvIfPresent(".env.local");
loadEnvIfPresent(".env");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "node prisma/run-seed.mjs",
  },
  datasource: {
    url: process.env.DATABASE_URL ?? "",
  },
});
