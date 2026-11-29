import { InquiryDomainError } from "@/modules/inquiry/domain/errors";

export const INQUIRY_STATUSES = ["NEW", "CONTACTED", "DEMO_SCHEDULED", "CLOSED"] as const;

export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  NEW: "Baru Masuk",
  CONTACTED: "Sudah Dihubungi",
  DEMO_SCHEDULED: "Jadwal Demo",
  CLOSED: "Selesai",
};

export function isInquiryStatus(value: string): value is InquiryStatus {
  return (INQUIRY_STATUSES as readonly string[]).includes(value);
}

export function assertInquiryStatus(value: string): InquiryStatus {
  if (!isInquiryStatus(value)) {
    throw new InquiryDomainError(
      "INVALID_INQUIRY_STATUS",
      `Status inquiry tidak valid: "${value}".`,
    );
  }
  return value;
}
