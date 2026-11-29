import type { InquiryRepositoryPort } from "@/modules/inquiry/application/ports/inquiry-repository-port";
import { InquiryDomainError } from "@/modules/inquiry/domain/errors";
import type { SchoolInquiry } from "@/modules/inquiry/domain/school-inquiry";

export interface InquiryInboxSummary {
  readonly total: number;
  readonly newCount: number;
  readonly contactedCount: number;
  readonly demoScheduledCount: number;
  readonly closedCount: number;
}

export interface ListSchoolInquiriesResult {
  readonly inquiries: readonly SchoolInquiry[];
  readonly summary: InquiryInboxSummary;
}

export class ListSchoolInquiriesUseCase {
  constructor(private readonly repository: InquiryRepositoryPort) {}

  public async execute(): Promise<ListSchoolInquiriesResult> {
    let items: readonly SchoolInquiry[];
    try {
      items = await this.repository.findAll();
    } catch {
      throw new InquiryDomainError(
        "REPOSITORY_ERROR",
        "Gagal memuat daftar inbox inquiry sekolah.",
      );
    }

    const sorted = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    let newCount = 0;
    let contactedCount = 0;
    let demoScheduledCount = 0;
    let closedCount = 0;

    for (const item of sorted) {
      if (item.status === "NEW") {
        newCount += 1;
      } else if (item.status === "CONTACTED") {
        contactedCount += 1;
      } else if (item.status === "DEMO_SCHEDULED") {
        demoScheduledCount += 1;
      } else {
        closedCount += 1;
      }
    }

    return Object.freeze({
      inquiries: Object.freeze(sorted),
      summary: Object.freeze({
        total: sorted.length,
        newCount,
        contactedCount,
        demoScheduledCount,
        closedCount,
      }),
    });
  }
}
