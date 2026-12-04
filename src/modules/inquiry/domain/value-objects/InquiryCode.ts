import { InquiryDomainError } from "@/modules/inquiry/domain/entities/InquiryEntity";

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

export const INQUIRY_REQUEST_TYPES = ["DEMO", "PARTNERSHIP"] as const;

export type InquiryRequestType = (typeof INQUIRY_REQUEST_TYPES)[number];

export const INQUIRY_REQUEST_TYPE_LABELS: Record<InquiryRequestType, string> = {
  DEMO: "Pengajuan Demo",
  PARTNERSHIP: "Kerja Sama & RAB",
};

export class InquiryCode {
  public readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  public static create(raw: string): InquiryCode {
    const normalized = raw.trim().replace(/[^a-zA-Z0-9_-]/g, "");
    if (normalized.length < 4) {
      throw new InquiryDomainError("INVALID_INQUIRY_FIELD", "ID inquiry tidak valid.");
    }
    return new InquiryCode(normalized);
  }

  public static generate(): InquiryCode {
    const randomSegment =
      typeof globalThis.crypto?.randomUUID === "function"
        ? globalThis.crypto.randomUUID().slice(0, 8).toUpperCase()
        : Date.now().toString(36).toUpperCase();
    return new InquiryCode(`INQ-${randomSegment}`);
  }
}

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

export function isInquiryRequestType(value: string): value is InquiryRequestType {
  return (INQUIRY_REQUEST_TYPES as readonly string[]).includes(value);
}

export function assertInquiryRequestType(value: string): InquiryRequestType {
  if (!isInquiryRequestType(value)) {
    throw new InquiryDomainError(
      "INVALID_INQUIRY_FIELD",
      `Jenis pengajuan sekolah tidak valid: "${value}".`,
    );
  }
  return value;
}
