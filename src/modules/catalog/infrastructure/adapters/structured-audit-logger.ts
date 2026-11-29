import { getAppLoggerService } from "@/app/core/services/app-logger-service";
import type {
  AuditLoggerPort,
  CatalogAuditEvent,
} from "@/modules/catalog/application/ports/audit-logger-port";

const MAX_AUDIT_ENTRIES = 200;

/**
 * ISO/IEC 27001:2022 Annex A.8.15 structured audit logger for CMS mutations.
 * Delegates structured log output to AppLoggerService singleton in src/app/core.
 */
export class StructuredAuditLogger implements AuditLoggerPort {
  private readonly entries: CatalogAuditEvent[] = [];

  public record(event: CatalogAuditEvent): void {
    const frozenEvent: CatalogAuditEvent = Object.freeze({
      action: event.action,
      resourceKind: event.resourceKind,
      resourceId: event.resourceId,
      actorRole: event.actorRole,
      previousStatus: event.previousStatus,
      nextStatus: event.nextStatus,
      timestamp: event.timestamp,
    });

    this.entries.unshift(frozenEvent);
    if (this.entries.length > MAX_AUDIT_ENTRIES) {
      this.entries.length = MAX_AUDIT_ENTRIES;
    }

    getAppLoggerService().info({
      type: "CMS_CATALOG_AUDIT",
      action: frozenEvent.action,
      resourceKind: frozenEvent.resourceKind,
      resourceId: frozenEvent.resourceId,
      actorRole: frozenEvent.actorRole,
      previousStatus: frozenEvent.previousStatus,
      nextStatus: frozenEvent.nextStatus,
    });
  }

  public getRecentEntries(limit = 50): readonly CatalogAuditEvent[] {
    return Object.freeze(this.entries.slice(0, Math.max(1, limit)));
  }

  public clear(): void {
    this.entries.length = 0;
  }
}

const AUDIT_LOGGER_SYMBOL = Symbol.for("aksaventra.catalog.audit_logger");

interface GlobalWithAuditLogger {
  [AUDIT_LOGGER_SYMBOL]?: StructuredAuditLogger;
}

export function getServerAuditLogger(): StructuredAuditLogger {
  const globalContainer = globalThis as GlobalWithAuditLogger;
  if (!globalContainer[AUDIT_LOGGER_SYMBOL]) {
    globalContainer[AUDIT_LOGGER_SYMBOL] = new StructuredAuditLogger();
  }
  return globalContainer[AUDIT_LOGGER_SYMBOL];
}
