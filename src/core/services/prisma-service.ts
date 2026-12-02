import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { getAppConfig } from "@/core/config/app-config";
import { PrismaClient } from "@/generated/prisma/client";

const PRISMA_SERVICE_SYMBOL = Symbol.for("aksaventra.core.prisma_service");

interface GlobalWithPrismaService {
  [PRISMA_SERVICE_SYMBOL]?: PrismaService;
}

/**
 * Singleton PostgreSQL / Prisma 7 service using @prisma/adapter-pg.
 */
export class PrismaService {
  private client: PrismaClient | null = null;
  private pool: Pool | null = null;

  private constructor() {}

  public static getInstance(): PrismaService {
    const globalState = globalThis as GlobalWithPrismaService;
    if (!globalState[PRISMA_SERVICE_SYMBOL]) {
      globalState[PRISMA_SERVICE_SYMBOL] = new PrismaService();
    }
    return globalState[PRISMA_SERVICE_SYMBOL];
  }

  public isConfigured(): boolean {
    return getAppConfig().getDatabaseUrl() !== null;
  }

  public getClient(): PrismaClient | null {
    const connectionString = getAppConfig().getDatabaseUrl();
    if (!connectionString) {
      return null;
    }

    if (!this.client) {
      const pool = new Pool({
        connectionString,
        max: 10,
        idleTimeoutMillis: 30_000,
        connectionTimeoutMillis: 2_500,
      });
      const adapter = new PrismaPg(pool);
      this.pool = pool;
      this.client = new PrismaClient({ adapter });
    }

    return this.client;
  }

  public async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.$disconnect();
      this.client = null;
    }
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
    }
  }
}

export function getPrismaService(): PrismaService {
  return PrismaService.getInstance();
}
