import type { SchoolInquiry } from "@/modules/inquiry/domain/entities/InquiryEntity";
import type { InquiryStatus } from "@/modules/inquiry/domain/value-objects/InquiryCode";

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

export interface InquiryNotificationRecipientResult {
  readonly maskedNumber: string;
  readonly status: "SENT" | "FAILED" | "SKIPPED";
  readonly reason?: string;
}

export interface InquiryNotificationReport {
  readonly configured: boolean;
  readonly provider: string;
  readonly totalTargets: number;
  readonly sentCount: number;
  readonly failedCount: number;
  readonly recipients: readonly InquiryNotificationRecipientResult[];
}

export interface InquiryNotificationChannelStatus {
  readonly configured: boolean;
  readonly provider: string;
  readonly recipientCount: number;
  readonly maskedRecipients: readonly string[];
}

export interface InquiryNotifierPort {
  getChannelStatus(): InquiryNotificationChannelStatus;
  notifyNewInquiry(inquiry: SchoolInquiry): Promise<InquiryNotificationReport>;
}

export interface InquiryRepositoryPort {
  findAll(): Promise<readonly SchoolInquiry[]>;
  findByCustomer(customerId: string, email: string): Promise<readonly SchoolInquiry[]>;
  findById(id: string): Promise<SchoolInquiry | null>;
  save(inquiry: SchoolInquiry): Promise<SchoolInquiry>;
}
