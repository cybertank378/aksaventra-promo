import type { SchoolInquiry } from "@/modules/inquiry/domain/entities/InquiryEntity";
import type { InquiryFilter } from "@/modules/inquiry/domain/types/InquiryFilter";
import type {
  InquiryRequestType,
  InquiryStatus,
} from "@/modules/inquiry/domain/value-objects/InquiryCode";

export class InquiryQueryBuilder {
  private filter: InquiryFilter = {};

  public withStatus(status: InquiryStatus | undefined): this {
    this.filter = { ...this.filter, status };
    return this;
  }

  public withRequestType(requestType: InquiryRequestType | undefined): this {
    this.filter = { ...this.filter, requestType };
    return this;
  }

  public forCustomer(customerId: string, email: string): this {
    this.filter = {
      ...this.filter,
      customerId: customerId.trim(),
      email: email.trim().toLowerCase(),
    };
    return this;
  }

  public build(): InquiryFilter {
    return Object.freeze({ ...this.filter });
  }

  public apply(inquiries: readonly SchoolInquiry[]): readonly SchoolInquiry[] {
    const active = this.build();
    const filtered = inquiries.filter((item) => {
      if (active.status && item.status !== active.status) {
        return false;
      }
      if (active.requestType && item.requestType !== active.requestType) {
        return false;
      }
      if (active.customerId || active.email) {
        const matchesId =
          Boolean(active.customerId) &&
          item.customerId !== null &&
          item.customerId === active.customerId;
        const matchesEmail = Boolean(active.email) && item.email.toLowerCase() === active.email;
        if (!matchesId && !matchesEmail) {
          return false;
        }
      }
      return true;
    });

    return Object.freeze(filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  }
}
