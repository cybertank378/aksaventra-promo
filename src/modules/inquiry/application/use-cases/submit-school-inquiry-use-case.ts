import type { InquiryAuditLoggerPort } from "@/modules/inquiry/application/ports/inquiry-audit-logger-port";
import type { InquiryRepositoryPort } from "@/modules/inquiry/application/ports/inquiry-repository-port";
import { submitSchoolInquirySchema } from "@/modules/inquiry/application/schemas/inquiry-input-schema";
import { InquiryDomainError } from "@/modules/inquiry/domain/errors";
import { createSchoolInquiry, type SchoolInquiry } from "@/modules/inquiry/domain/school-inquiry";

function generateInquiryReferenceId(): string {
  const randomSegment =
    typeof globalThis.crypto?.randomUUID === "function"
      ? globalThis.crypto.randomUUID().slice(0, 8).toUpperCase()
      : Date.now().toString(36).toUpperCase();
  return `INQ-${randomSegment}`;
}

export class SubmitSchoolInquiryUseCase {
  constructor(
    private readonly repository: InquiryRepositoryPort,
    private readonly auditLogger?: InquiryAuditLoggerPort,
  ) {}

  public async execute(rawInput: unknown): Promise<SchoolInquiry> {
    const parsed = submitSchoolInquirySchema.safeParse(rawInput);
    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message ?? "Data formulir konsultasi sekolah tidak valid.";
      throw new InquiryDomainError("VALIDATION_ERROR", message);
    }

    const input = parsed.data;
    const now = new Date().toISOString();

    const inquiry = createSchoolInquiry({
      id: generateInquiryReferenceId(),
      schoolName: input.schoolName,
      contactName: input.contactName,
      email: input.email,
      phone: input.phone,
      studentCount: input.studentCount,
      topic: input.topic,
      notes: input.notes ?? null,
      status: "NEW",
      createdAt: now,
      updatedAt: now,
    });

    let saved: SchoolInquiry;
    try {
      saved = await this.repository.save(inquiry);
    } catch {
      throw new InquiryDomainError(
        "REPOSITORY_ERROR",
        "Gagal menyimpan permintaan konsultasi sekolah.",
      );
    }

    await this.auditLogger?.record({
      action: "SUBMIT",
      inquiryId: saved.id,
      actorRole: "PUBLIC_VISITOR",
      nextStatus: saved.status,
      timestamp: now,
    });

    return saved;
  }
}
