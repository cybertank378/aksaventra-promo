import type { InquiryRepositoryPort } from "@/modules/inquiry/application/ports/inquiry-repository-port";
import { updateInquiryStatusSchema } from "@/modules/inquiry/application/schemas/inquiry-input-schema";
import { InquiryDomainError } from "@/modules/inquiry/domain/errors";
import { createSchoolInquiry, type SchoolInquiry } from "@/modules/inquiry/domain/school-inquiry";

export class UpdateInquiryStatusUseCase {
  constructor(private readonly repository: InquiryRepositoryPort) {}

  public async execute(rawInput: unknown): Promise<SchoolInquiry> {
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

    const updated = createSchoolInquiry({
      ...current,
      status: parsed.data.status,
      updatedAt: new Date().toISOString(),
    });

    try {
      return await this.repository.save(updated);
    } catch {
      throw new InquiryDomainError("REPOSITORY_ERROR", "Gagal memperbarui status inquiry sekolah.");
    }
  }
}
