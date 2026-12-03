import type { NextRequest } from "next/server";
import type { CsrfGuard } from "@/core/auth/csrf-guard";
import type { CustomerSessionManager } from "@/core/auth/customer-session-manager";
import { BaseController } from "@/core/base/BaseController";
import { DomainError } from "@/core/errors/DomainError";
import type { InquiryService } from "@/modules/inquiry/application/services/InquiryService";
import { toSchoolInquiryDTO } from "@/modules/inquiry/domain/mappers/InquiryMapper";
import { submitCustomerPortalInquirySchema } from "@/modules/inquiry/infrastructure/validators/inquiry.validator";

export interface CustomerInquiryControllerDeps {
  readonly inquiryService: InquiryService;
  readonly sessionManager: CustomerSessionManager;
  readonly csrfGuard: CsrfGuard;
}

/**
 * Primary HTTP Controller for /api/customer/inquiries (ISO/IEC 27001 Annex A.5.15 & A.8.28).
 */
export class CustomerInquiryController extends BaseController {
  private readonly inquiryService: InquiryService;
  private readonly sessionManager: CustomerSessionManager;
  private readonly csrfGuard: CsrfGuard;

  public constructor(deps: CustomerInquiryControllerDeps) {
    super();
    this.inquiryService = deps.inquiryService;
    this.sessionManager = deps.sessionManager;
    this.csrfGuard = deps.csrfGuard;
  }

  public async handleGet(request: NextRequest) {
    const session = this.sessionManager.verifySessionFromRequest(request);
    if (session?.role !== "CUSTOMER") {
      return this.handleError(
        DomainError.unauthorized(
          "Autentikasi akun pelanggan sekolah diperlukan untuk melihat riwayat pengajuan.",
        ),
      );
    }

    try {
      const result = await this.inquiryService.listForCustomer(session.sub, session.email);
      return this.okNoStore(
        {
          inquiries: result.inquiries.map(toSchoolInquiryDTO),
          summary: result.summary,
        },
        200,
      );
    } catch (error) {
      return this.handleError(error);
    }
  }

  public async handlePost(request: NextRequest) {
    const auth = this.csrfGuard.authorizeCustomerMutation(request);
    if (!auth.ok) {
      return auth.response;
    }

    const bodyResult = await this.parseJsonBody(
      request,
      "Format JSON pengajuan demo atau kerja sama tidak valid.",
    );
    if (!bodyResult.ok) {
      return bodyResult.response;
    }

    const parsedBody = submitCustomerPortalInquirySchema.safeParse(bodyResult.data);
    if (!parsedBody.success) {
      return this.handleError(
        DomainError.badRequest(
          parsedBody.error.issues[0]?.message ??
            "Data formulir pengajuan demo atau kerja sama tidak valid.",
        ),
      );
    }

    try {
      const { inquiry: created, notification } = await this.inquiryService.submitWithReport(
        {
          requestType: parsedBody.data.requestType,
          schoolName: parsedBody.data.schoolName,
          contactName: parsedBody.data.contactName,
          email: auth.session.email,
          phone: parsedBody.data.phone,
          studentCount: parsedBody.data.studentCount,
          topic: parsedBody.data.topic,
          selectedPlanOrService: parsedBody.data.selectedPlanOrService,
          preferredSchedule: parsedBody.data.preferredSchedule,
          notes: parsedBody.data.notes,
        },
        {
          customerId: auth.session.sub,
          actorRole: "CUSTOMER",
        },
      );

      return this.okNoStore(
        {
          referenceId: created.id,
          inquiry: toSchoolInquiryDTO(created),
          whatsappNotification: notification
            ? {
                configured: notification.configured,
                totalTargets: notification.totalTargets,
                sentCount: notification.sentCount,
                failedCount: notification.failedCount,
              }
            : undefined,
        },
        201,
      );
    } catch (error) {
      return this.handleError(error);
    }
  }
}
