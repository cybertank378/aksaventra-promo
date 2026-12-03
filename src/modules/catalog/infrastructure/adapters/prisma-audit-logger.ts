import type {
  AuditLoggerPort,
  CatalogAuditAction,
  CatalogAuditEvent,
} from "@/modules/catalog/application/ports/audit-logger-port";
import type { CatalogItemKind } from "@/modules/catalog/domain/catalog-snapshot";
import type { PublicationStatus } from "@/modules/catalog/domain/publication-status";

type PrismaItemKind = "PRODUCT" | "SERVICE" | "PRICING" | "CONTENT";

export interface PrismaAuditLogRow {
  readonly action: CatalogAuditAction;
  readonly resourceKind: PrismaItemKind;
  readonly resourceId: string;
  readonly actorRole: string;
  readonly previousStatus: PublicationStatus | null;
  readonly nextStatus: PublicationStatus | null;
  readonly createdAt: Date;
}

export interface AuditLogPrismaClient {
  catalogAuditLogRecord: {
    create(args: {
      data: {
        action: CatalogAuditAction;
        resourceKind: PrismaItemKind;
        resourceId: string;
        actorRole: string;
        previousStatus: PublicationStatus | null;
        nextStatus: PublicationStatus | null;
      };
    }): Promise<PrismaAuditLogRow>;
    findMany(args: { orderBy: { createdAt: "desc" }; take: number }): Promise<PrismaAuditLogRow[]>;
  };
}

function toPrismaKind(kind: CatalogItemKind): PrismaItemKind {
  if (kind === "product") {
    return "PRODUCT";
  }
  if (kind === "service") {
    return "SERVICE";
  }
  if (kind === "content") {
    return "CONTENT";
  }
  return "PRICING";
}

function fromPrismaKind(kind: PrismaItemKind): CatalogItemKind {
  if (kind === "PRODUCT") {
    return "product";
  }
  if (kind === "SERVICE") {
    return "service";
  }
  if (kind === "CONTENT") {
    return "content";
  }
  return "pricing";
}

/**
 * Persistent PostgreSQL Audit Logger (ISO/IEC 27001 Annex A.8.15).
 * Records CMS mutations without PII, session tokens, or credentials.
 */
export class PrismaAuditLogger implements AuditLoggerPort {
  constructor(private readonly prisma: AuditLogPrismaClient) {}

  public async record(event: CatalogAuditEvent): Promise<void> {
    await this.prisma.catalogAuditLogRecord.create({
      data: {
        action: event.action,
        resourceKind: toPrismaKind(event.resourceKind),
        resourceId: event.resourceId,
        actorRole: event.actorRole,
        previousStatus: event.previousStatus ?? null,
        nextStatus: event.nextStatus ?? null,
      },
    });
  }

  public async getRecentEntries(limit = 30): Promise<readonly CatalogAuditEvent[]> {
    const rows = await this.prisma.catalogAuditLogRecord.findMany({
      orderBy: { createdAt: "desc" },
      take: Math.min(Math.max(1, limit), 100),
    });

    return Object.freeze(
      rows.map((row) =>
        Object.freeze({
          action: row.action,
          resourceKind: fromPrismaKind(row.resourceKind),
          resourceId: row.resourceId,
          actorRole: row.actorRole,
          previousStatus: row.previousStatus ?? undefined,
          nextStatus: row.nextStatus ?? undefined,
          timestamp: row.createdAt.toISOString(),
        }),
      ),
    );
  }
}
