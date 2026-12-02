import { getAppConfig } from "@/core/config/app-config";
import { getPrismaService } from "@/core/services/prisma-service";
import type {
  AuditLoggerPort,
  CatalogAuditEvent,
} from "@/modules/catalog/application/ports/audit-logger-port";
import type { CatalogRepositoryPort } from "@/modules/catalog/application/ports/catalog-repository-port";
import { getServerCatalogRepository } from "@/modules/catalog/infrastructure/adapters/in-memory-catalog-adapter";
import { PrismaAuditLogger } from "@/modules/catalog/infrastructure/adapters/prisma-audit-logger";
import { PrismaCatalogAdapter } from "@/modules/catalog/infrastructure/adapters/prisma-catalog-adapter";
import {
  ResilientDevCatalogAdapter,
  ResilientDevCatalogAuditLogger,
} from "@/modules/catalog/infrastructure/adapters/resilient-dev-catalog-adapter";
import { getServerAuditLogger } from "@/modules/catalog/infrastructure/adapters/structured-audit-logger";

export interface ReadableAuditLoggerPort extends AuditLoggerPort {
  getRecentEntries(
    limit?: number,
  ): Promise<readonly CatalogAuditEvent[]> | readonly CatalogAuditEvent[];
}

export function resolveCatalogRepository(): CatalogRepositoryPort {
  const prisma = getPrismaService().getClient();
  if (prisma) {
    const prismaAdapter = new PrismaCatalogAdapter(prisma);
    if (getAppConfig().isProduction()) {
      return prismaAdapter;
    }
    return new ResilientDevCatalogAdapter(prismaAdapter, getServerCatalogRepository());
  }
  return getServerCatalogRepository();
}

export function resolveCatalogAuditLogger(): ReadableAuditLoggerPort {
  const prisma = getPrismaService().getClient();
  if (prisma) {
    const prismaLogger = new PrismaAuditLogger(prisma);
    if (getAppConfig().isProduction()) {
      return prismaLogger;
    }
    return new ResilientDevCatalogAuditLogger(prismaLogger, getServerAuditLogger());
  }
  return getServerAuditLogger();
}
