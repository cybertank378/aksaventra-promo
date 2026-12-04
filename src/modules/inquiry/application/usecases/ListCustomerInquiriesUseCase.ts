import { InquiryQueryBuilder } from "@/modules/inquiry/domain/builders/InquiryQueryBuilder";
import type { CustomerInquirySummary } from "@/modules/inquiry/domain/dto/InquiryResponseDTO";
import {
  InquiryDomainError,
  type SchoolInquiry,
} from "@/modules/inquiry/domain/entities/InquiryEntity";
import type { InquiryRepositoryPort } from "@/modules/inquiry/domain/interfaces/InquiryInterfaces";
import { InquiryAuthorizationPolicy } from "@/modules/inquiry/domain/policies/InquiryAuthorizationPolicy";

export interface ListCustomerInquiriesResult {
  readonly inquiries: readonly SchoolInquiry[];
  readonly summary: CustomerInquirySummary;
}

export class ListCustomerInquiriesUseCase {
  private readonly policy = new InquiryAuthorizationPolicy();

  constructor(private readonly repository: InquiryRepositoryPort) {}

  public async execute(customerId: string, email: string): Promise<ListCustomerInquiriesResult> {
    const identity = this.policy.assertCustomerIdentity(customerId, email);

    let items: readonly SchoolInquiry[];
    try {
      items = await this.repository.findByCustomer(identity.customerId, identity.email);
    } catch {
      throw new InquiryDomainError(
        "REPOSITORY_ERROR",
        "Gagal memuat riwayat pengajuan demo dan kerja sama sekolah.",
      );
    }

    const sorted = new InquiryQueryBuilder()
      .forCustomer(identity.customerId, identity.email)
      .apply(items);

    let demoCount = 0;
    let partnershipCount = 0;
    let activeCount = 0;
    let scheduledCount = 0;
    let closedCount = 0;

    for (const item of sorted) {
      if (item.requestType === "PARTNERSHIP") {
        partnershipCount += 1;
      } else {
        demoCount += 1;
      }

      if (item.status === "CLOSED") {
        closedCount += 1;
      } else {
        activeCount += 1;
        if (item.status === "DEMO_SCHEDULED") {
          scheduledCount += 1;
        }
      }
    }

    return Object.freeze({
      inquiries: sorted,
      summary: Object.freeze({
        total: sorted.length,
        demoCount,
        partnershipCount,
        activeCount,
        scheduledCount,
        closedCount,
      }),
    });
  }
}
