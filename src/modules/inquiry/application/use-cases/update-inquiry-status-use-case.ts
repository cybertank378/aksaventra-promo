import type { InquiryAuditLoggerPort } from "@/modules/inquiry/application/ports/inquiry-audit-logger-port";
import type { InquiryRepositoryPort } from "@/modules/inquiry/application/ports/inquiry-repository-port";
import { updateInquiryStatusSchema } from "@/modules/inquiry/application/schemas/inquiry-input-schema";
import { InquiryDomainError } from "@/modules/inquiry/domain/errors";
import { assertInquiryStatusTransition } from "@/modules/inquiry/domain/inquiry-status";
import { createSchoolInquiry, type SchoolInquiry } from "@/modules/inquiry/domain/school-inquiry";

export class UpdateInquiryStatusUseCase {
  constructor(
    private readonly repository: InquiryRepositoryPort,
    private readonly auditLogger?: InquiryAuditLoggerPort,
  ) {}

  public async execute(rawInput: unknown, actorRole = "CMS_ADMIN"): Promise<SchoolInquiry> {
    if (actorRole !== "CMS_ADMIN") {
      throw new InquiryDomainError(
        "FORBIDDEN",
        "Hanya administrator CMS_ADMIN yang berwenang memperbarui status inquiry.",
      );
    }

    const parsed = updateInquiryStatusSchema.safeParse(rawInput);
    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message ?? "Data pembaruan status inquiry tidak valid.";
      throw new InquiryDomainError("VALIDATION_ERROR", message);
    }

    let current: SchoolInquiry | null;
    try {
      current = await this.repository.findById(parsed.data.id);
    } catch {
      throw new InquiryDomainError(
        "REPOSITORY_ERROR",
        "Gagal membaca data inquiry dari penyimpanan.",
      );
    }

    if (!current) {
      throw new InquiryDomainError(
        "INQUIRY_NOT_FOUND",
        `Inquiry dengan ID "${parsed.data.id}" tidak ditemukan.`,
      );
    }

    const nextStatus = assertInquiryStatusTransition(current.status, parsed.data.status);
    const now = new Date().toISOString();

    const updated = createSchoolInquiry({
      id: current.id,
      schoolName: current.schoolName,
      contactName: current.contactName,
      email: current.email,
      phone: current.phone,
      studentCount: current.studentCount,
      topic: current.topic,
      notes: current.notes,
      status: nextStatus,
      createdAt: current.createdAt,
      updatedAt: now,
    });

    let saved: SchoolInquiry;
    try {
      saved = await this.repository.save(updated);
    } catch {
      throw new InquiryDomainError("REPOSITORY_ERROR", "Gagal memperbarui status inquiry sekolah.");
    }

    await this.auditLogger?.record({
      action: "UPDATE_STATUS",
      inquiryId: saved.id,
      actorRole,
      previousStatus: current.status,
      nextStatus: saved.status,
      timestamp: now,
    });

    return saved;
  }
}
