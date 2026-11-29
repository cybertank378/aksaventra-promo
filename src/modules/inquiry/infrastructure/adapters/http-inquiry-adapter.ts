import { getAppConfig } from "@/core/config/app-config";
import { getHttpClient } from "@/core/http/http-client";
import { getErrorMessage } from "@/core/utils/errorUtils";
import type {
  SubmitSchoolInquiryInput,
  UpdateInquiryStatusInput,
} from "@/modules/inquiry/application/schemas/inquiry-input-schema";
import type { InquiryInboxSummary } from "@/modules/inquiry/application/use-cases/list-school-inquiries-use-case";
import { InquiryDomainError } from "@/modules/inquiry/domain/errors";
import {
  createSchoolInquiry,
  type SchoolInquiry,
  type SchoolInquiryDTO,
} from "@/modules/inquiry/domain/school-inquiry";

export interface SubmitInquiryReceipt {
  readonly referenceId: string;
  readonly topic: string;
  readonly status: "NEW";
  readonly receivedAt: string;
}

interface AdminInquiriesApiResponse {
  readonly inquiries: readonly SchoolInquiryDTO[];
  readonly summary: InquiryInboxSummary;
}

export interface HttpAdminInquiriesPayload {
  readonly inquiries: readonly SchoolInquiry[];
  readonly summary: InquiryInboxSummary;
}

export class HttpInquiryAdapter {
  private readonly baseUrl: string;

  constructor(baseUrl = getAppConfig().apiEndpoints.inquiry) {
    this.baseUrl = baseUrl;
  }

  public async submitInquiry(input: SubmitSchoolInquiryInput): Promise<SubmitInquiryReceipt> {
    try {
      return await getHttpClient().post<SubmitInquiryReceipt>(this.baseUrl, input, {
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
      const payload = await getHttpClient().get<AdminInquiriesApiResponse>(this.baseUrl, {
        fallbackErrorMessage: "Gagal memuat inbox inquiry sekolah.",
      });
      return {
        inquiries: Object.freeze(payload.inquiries.map((dto) => createSchoolInquiry(dto))),
        summary: payload.summary,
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
      const dto = await getHttpClient().put<SchoolInquiryDTO>(this.baseUrl, input, {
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
}
