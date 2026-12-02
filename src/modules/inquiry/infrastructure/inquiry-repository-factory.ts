import { getAppConfig } from "@/core/config/app-config";
import { getPrismaService } from "@/core/services/prisma-service";
import type { InquiryAuditLoggerPort } from "@/modules/inquiry/application/ports/inquiry-audit-logger-port";
import type { InquiryRepositoryPort } from "@/modules/inquiry/application/ports/inquiry-repository-port";
import { getServerInquiryRepository } from "@/modules/inquiry/infrastructure/adapters/in-memory-inquiry-adapter";
import { PrismaInquiryAdapter } from "@/modules/inquiry/infrastructure/adapters/prisma-inquiry-adapter";
import { ResilientDevInquiryAdapter } from "@/modules/inquiry/infrastructure/adapters/resilient-dev-inquiry-adapter";
import { getServerInquiryAuditLogger } from "@/modules/inquiry/infrastructure/adapters/structured-inquiry-audit-logger";

export function resolveInquiryRepository(): InquiryRepositoryPort {
  const prisma = getPrismaService().getClient();
  if (prisma) {
    const prismaAdapter = new PrismaInquiryAdapter(prisma);
    if (getAppConfig().isProduction()) {
      return prismaAdapter;
    }
    return new ResilientDevInquiryAdapter(prismaAdapter, getServerInquiryRepository());
  }
  return getServerInquiryRepository();
}

export function resolveInquiryAuditLogger(): InquiryAuditLoggerPort {
  return getServerInquiryAuditLogger();
}
