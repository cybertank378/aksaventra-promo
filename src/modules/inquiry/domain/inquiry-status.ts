import { InquiryDomainError } from "@/modules/inquiry/domain/errors";

export const INQUIRY_STATUSES = ["NEW", "CONTACTED", "DEMO_SCHEDULED", "CLOSED"] as const;

export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  NEW: "Baru Masuk",
  CONTACTED: "Sudah Dihubungi",
  DEMO_SCHEDULED: "Jadwal Demo",
  CLOSED: "Selesai",
};

export const ALLOWED_INQUIRY_TRANSITIONS: Readonly<
  Record<InquiryStatus, readonly InquiryStatus[]>
> = {
  NEW: ["NEW", "CONTACTED", "DEMO_SCHEDULED", "CLOSED"],
  CONTACTED: ["CONTACTED", "DEMO_SCHEDULED", "CLOSED"],
  DEMO_SCHEDULED: ["CONTACTED", "DEMO_SCHEDULED", "CLOSED"],
  CLOSED: ["CLOSED"],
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

export function canTransitionInquiryStatus(current: InquiryStatus, next: InquiryStatus): boolean {
  return ALLOWED_INQUIRY_TRANSITIONS[current].includes(next);
}

export function assertInquiryStatusTransition(
  current: InquiryStatus,
  next: InquiryStatus,
): InquiryStatus {
  if (!canTransitionInquiryStatus(current, next)) {
    throw new InquiryDomainError(
      "INVALID_STATUS_TRANSITION",
      `Transisi status inquiry dari "${current}" ke "${next}" tidak diizinkan.`,
    );
  }
  return next;
}
