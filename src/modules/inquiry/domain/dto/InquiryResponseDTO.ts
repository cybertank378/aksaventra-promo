import type { SchoolInquiry } from "@/modules/inquiry/domain/entities/InquiryEntity";
import type { InquiryNotificationChannelStatus } from "@/modules/inquiry/domain/interfaces/InquiryInterfaces";

export type SchoolInquiryDTO = SchoolInquiry;

export interface InquiryInboxSummary {
  readonly total: number;
  readonly newCount: number;
  readonly contactedCount: number;
  readonly demoScheduledCount: number;
  readonly closedCount: number;
}

export interface CustomerInquirySummary {
  readonly total: number;
  readonly demoCount: number;
  readonly partnershipCount: number;
  readonly activeCount: number;
  readonly scheduledCount: number;
  readonly closedCount: number;
}

export interface InquiryWhatsAppReceiptDTO {
  readonly configured: boolean;
  readonly totalTargets: number;
  readonly sentCount: number;
  readonly failedCount: number;
}

export interface SubmitInquiryReceipt {
  readonly referenceId: string;
  readonly topic: string;
  readonly status: "NEW";
  readonly receivedAt: string;
  readonly whatsappNotification?: InquiryWhatsAppReceiptDTO;
}

export type AdminNotificationChannelStatusDTO = InquiryNotificationChannelStatus;
