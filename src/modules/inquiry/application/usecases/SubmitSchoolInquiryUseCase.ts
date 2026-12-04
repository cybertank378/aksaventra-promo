import {
  createSchoolInquiry,
  InquiryDomainError,
  type SchoolInquiry,
} from "@/modules/inquiry/domain/entities/InquiryEntity";
import type {
  InquiryAuditLoggerPort,
  InquiryNotificationReport,
  InquiryNotifierPort,
  InquiryRepositoryPort,
} from "@/modules/inquiry/domain/interfaces/InquiryInterfaces";
import { InquiryCode } from "@/modules/inquiry/domain/value-objects/InquiryCode";
import { submitSchoolInquirySchema } from "@/modules/inquiry/infrastructure/validators/inquiry.validator";

export interface SubmitInquiryContext {
  readonly customerId?: string | null;
  readonly actorRole?: "PUBLIC_VISITOR" | "CUSTOMER";
}

export interface SubmitSchoolInquiryOutcome {
  readonly inquiry: SchoolInquiry;
  readonly notification: InquiryNotificationReport | null;
}

export class SubmitSchoolInquiryUseCase {
  constructor(
    private readonly repository: InquiryRepositoryPort,
    private readonly auditLogger?: InquiryAuditLoggerPort,
    private readonly notifier?: InquiryNotifierPort,
  ) {}

  public async executeWithReport(
    rawInput: unknown,
    context?: SubmitInquiryContext,
  ): Promise<SubmitSchoolInquiryOutcome> {
    const parsed = submitSchoolInquirySchema.safeParse(rawInput);
    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message ?? "Data formulir konsultasi sekolah tidak valid.";
      throw new InquiryDomainError("VALIDATION_ERROR", message);
    }

    const input = parsed.data;
    const now = new Date().toISOString();

    const inquiry = createSchoolInquiry({
      id: InquiryCode.generate().value,
      requestType: input.requestType ?? "DEMO",
      schoolName: input.schoolName,
      contactName: input.contactName,
      email: input.email,
      phone: input.phone,
      studentCount: input.studentCount,
      topic: input.topic,
      selectedPlanOrService: input.selectedPlanOrService ?? null,
      preferredSchedule: input.preferredSchedule ?? null,
      notes: input.notes ?? null,
      status: "NEW",
      customerId: context?.customerId ?? null,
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
      actorRole: context?.actorRole ?? "PUBLIC_VISITOR",
      nextStatus: saved.status,
      timestamp: now,
    });

    let notification: InquiryNotificationReport | null = null;
    if (this.notifier) {
      try {
        notification = await this.notifier.notifyNewInquiry(saved);
      } catch {
        notification = {
          configured: false,
          provider: "whatsapp-business-cloud",
          totalTargets: 0,
          sentCount: 0,
          failedCount: 0,
          recipients: [],
        };
      }
    }

    return { inquiry: saved, notification };
  }

  public async execute(rawInput: unknown, context?: SubmitInquiryContext): Promise<SchoolInquiry> {
    const outcome = await this.executeWithReport(rawInput, context);
    return outcome.inquiry;
  }
}
