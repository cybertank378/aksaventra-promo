import { getPrismaService } from "@/app/core/services/prisma-service";
import type {
  AuditLoggerPort,
  CatalogAuditEvent,
} from "@/modules/catalog/application/ports/audit-logger-port";
import type { CatalogRepositoryPort } from "@/modules/catalog/application/ports/catalog-repository-port";
import { getServerCatalogRepository } from "@/modules/catalog/infrastructure/adapters/in-memory-catalog-adapter";
import { PrismaAuditLogger } from "@/modules/catalog/infrastructure/adapters/prisma-audit-logger";
import { PrismaCatalogAdapter } from "@/modules/catalog/infrastructure/adapters/prisma-catalog-adapter";
import { getServerAuditLogger } from "@/modules/catalog/infrastructure/adapters/structured-audit-logger";

export interface ReadableAuditLoggerPort extends AuditLoggerPort {
  getRecentEntries(
    limit?: number,
  ): Promise<readonly CatalogAuditEvent[]> | readonly CatalogAuditEvent[];
}

export function resolveCatalogRepository(): CatalogRepositoryPort {
  const prisma = getPrismaService().getClient();
  if (prisma) {
    return new PrismaCatalogAdapter(prisma);
  }
  return getServerCatalogRepository();
}

export function resolveCatalogAuditLogger(): ReadableAuditLoggerPort {
  const prisma = getPrismaService().getClient();
  if (prisma) {
    return new PrismaAuditLogger(prisma);
  }
  return getServerAuditLogger();
}
