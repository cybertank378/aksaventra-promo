import type {
  InquiryRequestType,
  InquiryStatus,
} from "@/modules/inquiry/domain/value-objects/InquiryCode";

export interface InquiryFilter {
  readonly status?: InquiryStatus;
  readonly requestType?: InquiryRequestType;
  readonly customerId?: string;
  readonly email?: string;
}
