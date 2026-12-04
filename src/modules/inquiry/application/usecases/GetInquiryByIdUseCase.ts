import {
  InquiryDomainError,
  type SchoolInquiry,
} from "@/modules/inquiry/domain/entities/InquiryEntity";
import type { InquiryRepositoryPort } from "@/modules/inquiry/domain/interfaces/InquiryInterfaces";

export class GetInquiryByIdUseCase {
  constructor(private readonly repository: InquiryRepositoryPort) {}

  public async execute(id: string): Promise<SchoolInquiry> {
    let found: SchoolInquiry | null;
    try {
      found = await this.repository.findById(id.trim());
    } catch {
      throw new InquiryDomainError("REPOSITORY_ERROR", "Gagal membaca detail inquiry sekolah.");
    }

    if (!found) {
      throw new InquiryDomainError(
        "INQUIRY_NOT_FOUND",
        `Inquiry dengan ID "${id}" tidak ditemukan.`,
      );
    }

    return found;
  }
}
