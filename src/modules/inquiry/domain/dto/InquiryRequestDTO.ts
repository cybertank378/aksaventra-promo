import type {
  InquiryRequestType,
  InquiryStatus,
} from "@/modules/inquiry/domain/value-objects/InquiryCode";

export interface SubmitSchoolInquiryRequestDTO {
  readonly requestType?: InquiryRequestType;
  readonly schoolName: string;
  readonly contactName: string;
  readonly email: string;
  readonly phone: string;
  readonly studentCount: string;
  readonly topic: string;
  readonly selectedPlanOrService?: string;
  readonly preferredSchedule?: string;
  readonly notes?: string;
}

export interface SubmitCustomerPortalInquiryRequestDTO {
  readonly requestType: InquiryRequestType;
  readonly schoolName: string;
  readonly contactName: string;
  readonly phone: string;
  readonly studentCount: string;
  readonly topic: string;
  readonly selectedPlanOrService: string;
  readonly preferredSchedule: string;
  readonly notes?: string;
}

export interface UpdateInquiryStatusRequestDTO {
  readonly id: string;
  readonly status: InquiryStatus;
}
