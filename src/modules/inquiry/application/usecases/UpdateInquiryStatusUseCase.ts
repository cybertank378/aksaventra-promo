import {
  createSchoolInquiry,
  InquiryDomainError,
  type SchoolInquiry,
} from "@/modules/inquiry/domain/entities/InquiryEntity";
import type {
  InquiryAuditLoggerPort,
  InquiryRepositoryPort,
} from "@/modules/inquiry/domain/interfaces/InquiryInterfaces";
import { InquiryAuthorizationPolicy } from "@/modules/inquiry/domain/policies/InquiryAuthorizationPolicy";
import { assertInquiryStatusTransition } from "@/modules/inquiry/domain/value-objects/InquiryCode";
import { updateInquiryStatusSchema } from "@/modules/inquiry/infrastructure/validators/inquiry.validator";

export class UpdateInquiryStatusUseCase {
  private readonly policy = new InquiryAuthorizationPolicy();

  constructor(
    private readonly repository: InquiryRepositoryPort,
    private readonly auditLogger?: InquiryAuditLoggerPort,
  ) {}

  public async execute(rawInput: unknown, actorRole = "CMS_ADMIN"): Promise<SchoolInquiry> {
    this.policy.assertAdminStatusMutation(actorRole);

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
      requestType: current.requestType,
      schoolName: current.schoolName,
      contactName: current.contactName,
      email: current.email,
      phone: current.phone,
      studentCount: current.studentCount,
      topic: current.topic,
      selectedPlanOrService: current.selectedPlanOrService,
      preferredSchedule: current.preferredSchedule,
      notes: current.notes,
      status: nextStatus,
      customerId: current.customerId,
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
