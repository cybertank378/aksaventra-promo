import type { InquiryStatus } from "@/modules/inquiry/domain/inquiry-status";

export type InquiryAuditAction = "SUBMIT" | "UPDATE_STATUS";

/**
 * ISO/IEC 27001 Annex A.8.15 structured audit event for the inquiry bounded context.
 * Must never carry PII (email, phone, contact name, or raw notes) or credentials.
 */
export interface InquiryAuditEvent {
  readonly action: InquiryAuditAction;
  readonly inquiryId: string;
  readonly actorRole: string;
  readonly previousStatus?: InquiryStatus;
  readonly nextStatus: InquiryStatus;
  readonly timestamp: string;
}

export interface InquiryAuditLoggerPort {
  record(event: InquiryAuditEvent): Promise<void> | void;
}
