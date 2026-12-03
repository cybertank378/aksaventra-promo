import { getAppConfig } from "@/core/config/app-config";
import { getHttpClient } from "@/core/http/http-client";
import { getErrorMessage } from "@/core/utils/errorUtils";
import type {
  AdminNotificationChannelStatusDTO,
  CustomerInquirySummary,
  InquiryInboxSummary,
  SchoolInquiryDTO,
  SubmitInquiryReceipt,
} from "@/modules/inquiry/domain/dto/InquiryResponseDTO";
import {
  createSchoolInquiry,
  InquiryDomainError,
  type SchoolInquiry,
} from "@/modules/inquiry/domain/entities/InquiryEntity";
import type {
  SubmitCustomerPortalInquiryInput,
  SubmitSchoolInquiryInput,
  UpdateInquiryStatusInput,
} from "@/modules/inquiry/infrastructure/validators/inquiry.validator";

interface AdminInquiriesApiResponse {
  readonly inquiries: readonly SchoolInquiryDTO[];
  readonly summary: InquiryInboxSummary;
  readonly notificationStatus?: AdminNotificationChannelStatusDTO;
}

interface CustomerInquiriesApiResponse {
  readonly inquiries: readonly SchoolInquiryDTO[];
  readonly summary: CustomerInquirySummary;
}

interface CreateCustomerInquiryApiResponse {
  readonly referenceId: string;
  readonly inquiry: SchoolInquiryDTO;
}

export interface HttpAdminInquiriesPayload {
  readonly inquiries: readonly SchoolInquiry[];
  readonly summary: InquiryInboxSummary;
  readonly notificationStatus?: AdminNotificationChannelStatusDTO;
}

export interface HttpCustomerInquiriesPayload {
  readonly inquiries: readonly SchoolInquiry[];
  readonly summary: CustomerInquirySummary;
}

export interface CreateCustomerInquiryReceipt {
  readonly referenceId: string;
  readonly inquiry: SchoolInquiry;
}

export class InquiryHttpClient {
  private readonly inquiryUrl: string;
  private readonly customerInquiriesUrl: string;

  constructor(
    inquiryUrl = getAppConfig().apiEndpoints.inquiry,
    customerInquiriesUrl = getAppConfig().apiEndpoints.customerInquiries,
  ) {
    this.inquiryUrl = inquiryUrl;
    this.customerInquiriesUrl = customerInquiriesUrl;
  }

  public async submitInquiry(input: SubmitSchoolInquiryInput): Promise<SubmitInquiryReceipt> {
    try {
      return await getHttpClient().post<SubmitInquiryReceipt>(this.inquiryUrl, input, {
        fallbackErrorMessage: "Gagal mengirim permintaan konsultasi sekolah.",
      });
    } catch (error) {
      throw new InquiryDomainError(
        "VALIDATION_ERROR",
        getErrorMessage(error, "Gagal mengirim permintaan konsultasi sekolah."),
      );
    }
  }

  public async fetchAdminInquiries(): Promise<HttpAdminInquiriesPayload> {
    try {
      const payload = await getHttpClient().get<AdminInquiriesApiResponse>(this.inquiryUrl, {
        fallbackErrorMessage: "Gagal memuat inbox inquiry sekolah.",
      });
      return {
        inquiries: Object.freeze(payload.inquiries.map((dto) => createSchoolInquiry(dto))),
        summary: payload.summary,
        notificationStatus: payload.notificationStatus,
      };
    } catch (error) {
      throw new InquiryDomainError(
        "REPOSITORY_ERROR",
        getErrorMessage(error, "Gagal memuat inbox inquiry sekolah."),
      );
    }
  }

  public async updateStatus(input: UpdateInquiryStatusInput): Promise<SchoolInquiry> {
    try {
      const dto = await getHttpClient().put<SchoolInquiryDTO>(this.inquiryUrl, input, {
        fallbackErrorMessage: "Gagal memperbarui status tindak lanjut inquiry.",
      });
      return createSchoolInquiry(dto);
    } catch (error) {
      throw new InquiryDomainError(
        "VALIDATION_ERROR",
        getErrorMessage(error, "Gagal memperbarui status tindak lanjut inquiry."),
      );
    }
  }

  public async fetchOwnInquiries(): Promise<HttpCustomerInquiriesPayload> {
    try {
      const payload = await getHttpClient().get<CustomerInquiriesApiResponse>(
        this.customerInquiriesUrl,
        {
          fallbackErrorMessage: "Gagal memuat riwayat pengajuan demo dan kerja sama.",
        },
      );
      return {
        inquiries: Object.freeze(payload.inquiries.map((dto) => createSchoolInquiry(dto))),
        summary: payload.summary,
      };
    } catch (error) {
      throw new InquiryDomainError(
        "REPOSITORY_ERROR",
        getErrorMessage(error, "Gagal memuat riwayat pengajuan demo dan kerja sama."),
      );
    }
  }

  public async submitPortalInquiry(
    input: SubmitCustomerPortalInquiryInput,
  ): Promise<CreateCustomerInquiryReceipt> {
    try {
      const payload = await getHttpClient().post<CreateCustomerInquiryApiResponse>(
        this.customerInquiriesUrl,
        input,
        {
          fallbackErrorMessage: "Gagal mengirim pengajuan demo atau kerja sama.",
        },
      );
      return {
        referenceId: payload.referenceId,
        inquiry: createSchoolInquiry(payload.inquiry),
      };
    } catch (error) {
      throw new InquiryDomainError(
        "VALIDATION_ERROR",
        getErrorMessage(error, "Gagal mengirim pengajuan demo atau kerja sama."),
      );
    }
  }
}
