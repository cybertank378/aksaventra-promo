import { getAppLoggerService } from "@/core/services/app-logger-service";
import type {
  InquiryAuditEvent,
  InquiryAuditLoggerPort,
} from "@/modules/inquiry/application/ports/inquiry-audit-logger-port";

const MAX_INQUIRY_AUDIT_ENTRIES = 200;

/**
 * ISO/IEC 27001:2022 Annex A.8.15 structured audit logger for inquiry submissions and status transitions.
 * Never logs PII (email, phone, contact name, or school inquiry notes) or session secrets.
 */
export class StructuredInquiryAuditLogger implements InquiryAuditLoggerPort {
  private readonly entries: InquiryAuditEvent[] = [];

  public record(event: InquiryAuditEvent): void {
    const frozenEvent: InquiryAuditEvent = Object.freeze({
      action: event.action,
      inquiryId: event.inquiryId,
      actorRole: event.actorRole,
      previousStatus: event.previousStatus,
      nextStatus: event.nextStatus,
      timestamp: event.timestamp,
    });

    this.entries.unshift(frozenEvent);
    if (this.entries.length > MAX_INQUIRY_AUDIT_ENTRIES) {
      this.entries.length = MAX_INQUIRY_AUDIT_ENTRIES;
    }

    getAppLoggerService().info({
      type: "SCHOOL_INQUIRY_AUDIT",
      action: frozenEvent.action,
      inquiryId: frozenEvent.inquiryId,
      actorRole: frozenEvent.actorRole,
      previousStatus: frozenEvent.previousStatus,
      nextStatus: frozenEvent.nextStatus,
    });
  }

  public getRecentEntries(limit = 50): readonly InquiryAuditEvent[] {
    return Object.freeze(this.entries.slice(0, Math.max(1, limit)));
  }

  public clear(): void {
    this.entries.length = 0;
  }
}

const INQUIRY_AUDIT_SYMBOL = Symbol.for("aksaventra.inquiry.audit_logger");

interface GlobalWithInquiryAuditLogger {
  [INQUIRY_AUDIT_SYMBOL]?: StructuredInquiryAuditLogger;
}

export function getServerInquiryAuditLogger(): StructuredInquiryAuditLogger {
  const globalContainer = globalThis as GlobalWithInquiryAuditLogger;
  if (!globalContainer[INQUIRY_AUDIT_SYMBOL]) {
    globalContainer[INQUIRY_AUDIT_SYMBOL] = new StructuredInquiryAuditLogger();
  }
  return globalContainer[INQUIRY_AUDIT_SYMBOL];
}
