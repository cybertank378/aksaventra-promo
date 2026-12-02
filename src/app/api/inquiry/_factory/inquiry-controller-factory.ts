import { getCmsSessionManager } from "@/core/auth/cms-session-manager";
import { getCsrfGuard } from "@/core/auth/csrf-guard";
import { ListSchoolInquiriesUseCase } from "@/modules/inquiry/application/use-cases/list-school-inquiries-use-case";
import { SubmitSchoolInquiryUseCase } from "@/modules/inquiry/application/use-cases/submit-school-inquiry-use-case";
import { UpdateInquiryStatusUseCase } from "@/modules/inquiry/application/use-cases/update-inquiry-status-use-case";
import { InquiryController } from "@/modules/inquiry/infrastructure/controllers/inquiry-controller";
import {
  resolveInquiryAuditLogger,
  resolveInquiryRepository,
} from "@/modules/inquiry/infrastructure/inquiry-repository-factory";

/**
 * Composition root factory for /api/inquiry.
 */
export function makeInquiryController(): InquiryController {
  const repository = resolveInquiryRepository();
  const auditLogger = resolveInquiryAuditLogger();

  return new InquiryController({
    listSchoolInquiriesUseCase: new ListSchoolInquiriesUseCase(repository),
    submitSchoolInquiryUseCase: new SubmitSchoolInquiryUseCase(repository, auditLogger),
    updateInquiryStatusUseCase: new UpdateInquiryStatusUseCase(repository, auditLogger),
    sessionManager: getCmsSessionManager(),
    csrfGuard: getCsrfGuard(),
  });
}
