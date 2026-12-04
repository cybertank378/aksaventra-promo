import {
  assertInquiryRequestType,
  assertInquiryStatus,
  InquiryCode,
  type InquiryRequestType,
  type InquiryStatus,
} from "@/modules/inquiry/domain/value-objects/InquiryCode";

export type InquiryErrorCode =
  | "INVALID_INQUIRY_FIELD"
  | "INVALID_INQUIRY_STATUS"
  | "INVALID_STATUS_TRANSITION"
  | "INQUIRY_NOT_FOUND"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "VALIDATION_ERROR"
  | "REPOSITORY_ERROR";

export class InquiryDomainError extends Error {
  public readonly code: InquiryErrorCode;

  constructor(code: InquiryErrorCode, message: string) {
    super(message);
    this.name = "InquiryDomainError";
    this.code = code;
    Object.setPrototypeOf(this, InquiryDomainError.prototype);
  }
}

const HTML_TAG_PATTERN = /<[^>]*>/g;
const DANGEROUS_URI_PATTERN = /(?:javascript|vbscript|data)\s*:/gi;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[0-9+\-\s()]{8,20}$/;

function stripControlCharacters(raw: string): string {
  let output = "";
  for (let index = 0; index < raw.length; index += 1) {
    const code = raw.charCodeAt(index);
    const isAllowedWhitespace = code === 9 || code === 10 || code === 13;
    const isControl = (code < 32 && !isAllowedWhitespace) || code === 127;
    if (!isControl) {
      output += raw[index] ?? "";
    }
  }
  return output;
}

export function sanitizeInquiryText(raw: string): string {
  return stripControlCharacters(raw)
    .replace(HTML_TAG_PATTERN, "")
    .replace(DANGEROUS_URI_PATTERN, "")
    .replace(/\s+/g, " ")
    .trim();
}

export interface SchoolInquiry {
  readonly id: string;
  readonly requestType: InquiryRequestType;
  readonly schoolName: string;
  readonly contactName: string;
  readonly email: string;
  readonly phone: string;
  readonly studentCount: string;
  readonly topic: string;
  readonly selectedPlanOrService: string | null;
  readonly preferredSchedule: string | null;
  readonly notes: string | null;
  readonly status: InquiryStatus;
  readonly customerId: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CreateSchoolInquiryParams {
  readonly id: string;
  readonly requestType?: string;
  readonly schoolName: string;
  readonly contactName: string;
  readonly email: string;
  readonly phone: string;
  readonly studentCount: string;
  readonly topic: string;
  readonly selectedPlanOrService?: string | null;
  readonly preferredSchedule?: string | null;
  readonly notes?: string | null;
  readonly status?: string;
  readonly customerId?: string | null;
  readonly createdAt?: string;
  readonly updatedAt?: string;
}

export function createSchoolInquiry(params: CreateSchoolInquiryParams): SchoolInquiry {
  const code = InquiryCode.create(params.id);

  const schoolName = sanitizeInquiryText(params.schoolName);
  if (schoolName.length < 3) {
    throw new InquiryDomainError(
      "INVALID_INQUIRY_FIELD",
      "Nama sekolah / yayasan wajib diisi minimal 3 karakter.",
    );
  }

  const contactName = sanitizeInquiryText(params.contactName);
  if (contactName.length < 3) {
    throw new InquiryDomainError(
      "INVALID_INQUIRY_FIELD",
      "Nama narahubung wajib diisi minimal 3 karakter.",
    );
  }

  const email = params.email.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(email) || email.length > 120) {
    throw new InquiryDomainError("INVALID_INQUIRY_FIELD", "Alamat email sekolah tidak valid.");
  }

  const phone = params.phone.trim();
  if (!PHONE_PATTERN.test(phone)) {
    throw new InquiryDomainError(
      "INVALID_INQUIRY_FIELD",
      "Nomor telepon / WhatsApp wajib 8–20 karakter angka atau simbol +, -, ().",
    );
  }

  const studentCount = sanitizeInquiryText(params.studentCount);
  if (studentCount.length < 1) {
    throw new InquiryDomainError("INVALID_INQUIRY_FIELD", "Perkiraan jumlah siswa wajib dipilih.");
  }

  const topic = sanitizeInquiryText(params.topic);
  if (topic.length < 3) {
    throw new InquiryDomainError(
      "INVALID_INQUIRY_FIELD",
      "Topik konsultasi / penawaran wajib diisi minimal 3 karakter.",
    );
  }

  const sanitizedNotes = params.notes ? sanitizeInquiryText(params.notes) : "";
  const notes = sanitizedNotes.length > 0 ? sanitizedNotes : null;

  const sanitizedPlanOrService = params.selectedPlanOrService
    ? sanitizeInquiryText(params.selectedPlanOrService)
    : "";
  const selectedPlanOrService = sanitizedPlanOrService.length > 0 ? sanitizedPlanOrService : null;

  const sanitizedSchedule = params.preferredSchedule
    ? sanitizeInquiryText(params.preferredSchedule)
    : "";
  const preferredSchedule = sanitizedSchedule.length > 0 ? sanitizedSchedule : null;

  const normalizedCustomerId = params.customerId
    ? params.customerId.trim().replace(/[^a-zA-Z0-9_-]/g, "")
    : "";
  const customerId = normalizedCustomerId.length > 0 ? normalizedCustomerId : null;

  const requestType = assertInquiryRequestType(params.requestType ?? "DEMO");
  const status = assertInquiryStatus(params.status ?? "NEW");
  const now = new Date().toISOString();

  return Object.freeze({
    id: code.value,
    requestType,
    schoolName,
    contactName,
    email,
    phone,
    studentCount,
    topic,
    selectedPlanOrService,
    preferredSchedule,
    notes,
    status,
    customerId,
    createdAt: params.createdAt ?? now,
    updatedAt: params.updatedAt ?? now,
  });
}
