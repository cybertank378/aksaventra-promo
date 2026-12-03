import type { NextRequest } from "next/server";
import type { CmsSessionManager } from "@/core/auth/cms-session-manager";
import type { CsrfGuard } from "@/core/auth/csrf-guard";
import { BaseController } from "@/core/base/BaseController";
import { DomainError } from "@/core/errors/DomainError";
import type { InquiryService } from "@/modules/inquiry/application/services/InquiryService";
import { toSchoolInquiryDTO } from "@/modules/inquiry/domain/mappers/InquiryMapper";
import {
  submitSchoolInquirySchema,
  updateInquiryStatusSchema,
} from "@/modules/inquiry/infrastructure/validators/inquiry.validator";

export interface InquiryControllerDeps {
  readonly inquiryService: InquiryService;
  readonly sessionManager: CmsSessionManager;
  readonly csrfGuard: CsrfGuard;
}

/**
 * Primary HTTP Adapter Controller for /api/inquiry.
 */
export class InquiryController extends BaseController {
  private readonly inquiryService: InquiryService;
  private readonly sessionManager: CmsSessionManager;
  private readonly csrfGuard: CsrfGuard;

  public constructor(deps: InquiryControllerDeps) {
    super();
    this.inquiryService = deps.inquiryService;
    this.sessionManager = deps.sessionManager;
    this.csrfGuard = deps.csrfGuard;
  }

  public async handleGet(request: NextRequest) {
    const session = this.sessionManager.verifySessionFromRequest(request);
    if (session?.role !== "CMS_ADMIN") {
      return this.handleError(
        DomainError.unauthorized("Autentikasi admin CMS diperlukan untuk melihat inbox inquiry."),
      );
    }

    try {
      const result = await this.inquiryService.listAll();
      return this.okNoStore(
        {
          inquiries: result.inquiries.map(toSchoolInquiryDTO),
          summary: result.summary,
          notificationStatus: this.inquiryService.getNotificationChannelStatus(),
        },
        200,
      );
    } catch (error) {
      return this.handleError(error);
    }
  }

  public async handlePost(request: NextRequest) {
    if (!this.csrfGuard.verifySameOrigin(request)) {
      return this.handleError(DomainError.forbidden("Origin permintaan tidak diizinkan."));
    }

    const bodyResult = await this.parseJsonBody(
      request,
      "Format JSON permintaan konsultasi tidak valid.",
    );
    if (!bodyResult.ok) {
      return bodyResult.response;
    }

    const parsedBody = submitSchoolInquirySchema.safeParse(bodyResult.data);
    if (!parsedBody.success) {
      return this.handleError(
        DomainError.badRequest(
          parsedBody.error.issues[0]?.message ?? "Payload permintaan konsultasi tidak valid.",
        ),
      );
    }

    try {
      const { inquiry: created, notification } = await this.inquiryService.submitWithReport(
        parsedBody.data,
      );
      return this.okNoStore(
        {
          referenceId: created.id,
          topic: created.topic,
          status: created.status,
          receivedAt: created.createdAt,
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

  public async handlePut(request: NextRequest) {
    const auth = this.csrfGuard.authorizeCmsMutation(request);
    if (!auth.ok) {
      return auth.response;
    }

    const bodyResult = await this.parseJsonBody(request, "Body JSON tidak valid.");
    if (!bodyResult.ok) {
      return bodyResult.response;
    }

    const parsedBody = updateInquiryStatusSchema.safeParse(bodyResult.data);
    if (!parsedBody.success) {
      return this.handleError(
        DomainError.badRequest(
          parsedBody.error.issues[0]?.message ?? "Payload pembaruan status inquiry tidak valid.",
        ),
      );
    }

    try {
      const updated = await this.inquiryService.updateStatus(parsedBody.data, auth.session.role);
      return this.okNoStore(toSchoolInquiryDTO(updated), 200);
    } catch (error) {
      return this.handleError(error);
    }
  }
}
