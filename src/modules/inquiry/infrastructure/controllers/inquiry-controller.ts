import type { NextRequest } from "next/server";
import type { CmsSessionManager } from "@/core/auth/cms-session-manager";
import type { CsrfGuard } from "@/core/auth/csrf-guard";
import { BaseController } from "@/core/base/BaseController";
import { DomainError } from "@/core/errors/DomainError";
import {
  submitSchoolInquirySchema,
  updateInquiryStatusSchema,
} from "@/modules/inquiry/application/schemas/inquiry-input-schema";
import type { ListSchoolInquiriesUseCase } from "@/modules/inquiry/application/use-cases/list-school-inquiries-use-case";
import type { SubmitSchoolInquiryUseCase } from "@/modules/inquiry/application/use-cases/submit-school-inquiry-use-case";
import type { UpdateInquiryStatusUseCase } from "@/modules/inquiry/application/use-cases/update-inquiry-status-use-case";
import { toSchoolInquiryDTO } from "@/modules/inquiry/domain/school-inquiry";

export interface InquiryControllerDeps {
  readonly listSchoolInquiriesUseCase: ListSchoolInquiriesUseCase;
  readonly submitSchoolInquiryUseCase: SubmitSchoolInquiryUseCase;
  readonly updateInquiryStatusUseCase: UpdateInquiryStatusUseCase;
  readonly sessionManager: CmsSessionManager;
  readonly csrfGuard: CsrfGuard;
}

/**
 * Primary HTTP Adapter Controller for /api/inquiry.
 * Enforces session RBAC, Same-Origin/CSRF verification, and strict Zod boundary validation
 * before delegating to inquiry application use cases.
 */
export class InquiryController extends BaseController {
  private readonly listSchoolInquiriesUseCase: ListSchoolInquiriesUseCase;
  private readonly submitSchoolInquiryUseCase: SubmitSchoolInquiryUseCase;
  private readonly updateInquiryStatusUseCase: UpdateInquiryStatusUseCase;
  private readonly sessionManager: CmsSessionManager;
  private readonly csrfGuard: CsrfGuard;

  public constructor(deps: InquiryControllerDeps) {
    super();
    this.listSchoolInquiriesUseCase = deps.listSchoolInquiriesUseCase;
    this.submitSchoolInquiryUseCase = deps.submitSchoolInquiryUseCase;
    this.updateInquiryStatusUseCase = deps.updateInquiryStatusUseCase;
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
      const result = await this.listSchoolInquiriesUseCase.execute();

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
      const created = await this.submitSchoolInquiryUseCase.execute(parsedBody.data);

      return this.okNoStore(
        {
          referenceId: created.id,
          topic: created.topic,
          status: created.status,
          receivedAt: created.createdAt,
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
      const updated = await this.updateInquiryStatusUseCase.execute(
        parsedBody.data,
        auth.session.role,
      );
      return this.okNoStore(toSchoolInquiryDTO(updated), 200);
    } catch (error) {
      return this.handleError(error);
    }
  }
}
