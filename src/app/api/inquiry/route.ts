import type { NextRequest } from "next/server";
import { getCmsSessionManager } from "@/core/auth/cms-session-manager";
import { getCsrfGuard } from "@/core/auth/csrf-guard";
import { DomainError } from "@/core/errors/DomainError";
import { HttpResultHandler } from "@/core/utils/HttpResultHandler";
import { ListSchoolInquiriesUseCase } from "@/modules/inquiry/application/use-cases/list-school-inquiries-use-case";
import { SubmitSchoolInquiryUseCase } from "@/modules/inquiry/application/use-cases/submit-school-inquiry-use-case";
import { UpdateInquiryStatusUseCase } from "@/modules/inquiry/application/use-cases/update-inquiry-status-use-case";
import { toSchoolInquiryDTO } from "@/modules/inquiry/domain/school-inquiry";
import {
  resolveInquiryAuditLogger,
  resolveInquiryRepository,
} from "@/modules/inquiry/infrastructure/inquiry-repository-factory";

export async function GET(request: NextRequest) {
  const session = getCmsSessionManager().verifySessionFromRequest(request);
  if (!session) {
    return HttpResultHandler.handleError(
      DomainError.unauthorized("Autentikasi admin CMS diperlukan untuk melihat inbox inquiry."),
    );
  }

  try {
    const useCase = new ListSchoolInquiriesUseCase(resolveInquiryRepository());
    const result = await useCase.execute();

    return HttpResultHandler.jsonNoStore(
      {
        inquiries: result.inquiries.map(toSchoolInquiryDTO),
        summary: result.summary,
      },
      200,
    );
  } catch (error) {
    return HttpResultHandler.handleError(error);
  }
}

export async function POST(request: NextRequest) {
  if (!getCsrfGuard().verifySameOrigin(request)) {
    return HttpResultHandler.handleError(
      DomainError.forbidden("Origin permintaan tidak diizinkan."),
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return HttpResultHandler.handleError(
      DomainError.badRequest("Format JSON permintaan konsultasi tidak valid."),
    );
  }

  try {
    const useCase = new SubmitSchoolInquiryUseCase(
      resolveInquiryRepository(),
      resolveInquiryAuditLogger(),
    );
    const created = await useCase.execute(body);

    return HttpResultHandler.jsonNoStore(
      {
        referenceId: created.id,
        topic: created.topic,
        status: created.status,
        receivedAt: created.createdAt,
      },
      201,
    );
  } catch (error) {
    return HttpResultHandler.handleError(error);
  }
}

export async function PUT(request: NextRequest) {
  const auth = getCsrfGuard().authorizeCmsMutation(request);
  if (!auth.ok) {
    return auth.response;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return HttpResultHandler.handleError(DomainError.badRequest("Body JSON tidak valid."));
  }

  try {
    const useCase = new UpdateInquiryStatusUseCase(
      resolveInquiryRepository(),
      resolveInquiryAuditLogger(),
    );
    const updated = await useCase.execute(body, auth.session.role);
    return HttpResultHandler.jsonNoStore(toSchoolInquiryDTO(updated), 200);
  } catch (error) {
    return HttpResultHandler.handleError(error);
  }
}
