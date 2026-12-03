import { getCsrfGuard } from "@/core/auth/csrf-guard";
import { getCustomerSessionManager } from "@/core/auth/customer-session-manager";
import { InquiryService } from "@/modules/inquiry/application/services/InquiryService";
import { GetInquiryByIdUseCase } from "@/modules/inquiry/application/usecases/GetInquiryByIdUseCase";
import { ListCustomerInquiriesUseCase } from "@/modules/inquiry/application/usecases/ListCustomerInquiriesUseCase";
import { ListSchoolInquiriesUseCase } from "@/modules/inquiry/application/usecases/ListSchoolInquiriesUseCase";
import { SubmitSchoolInquiryUseCase } from "@/modules/inquiry/application/usecases/SubmitSchoolInquiryUseCase";
import { UpdateInquiryStatusUseCase } from "@/modules/inquiry/application/usecases/UpdateInquiryStatusUseCase";
import { CustomerInquiryController } from "@/modules/inquiry/infrastructure/http/CustomerInquiryController";
import { resolveInquiryNotifier } from "@/modules/inquiry/infrastructure/http/WhatsAppInquiryNotifier";
import {
  resolveInquiryAuditLogger,
  resolveInquiryRepository,
} from "@/modules/inquiry/infrastructure/repo/InquiryRepository";

/**
 * Composition root factory for /api/customer/inquiries.
 */
export function makeCustomerInquiryController(): CustomerInquiryController {
  const repository = resolveInquiryRepository();
  const auditLogger = resolveInquiryAuditLogger();
  const notifier = resolveInquiryNotifier();
  const inquiryService = new InquiryService(
    new ListSchoolInquiriesUseCase(repository),
    new ListCustomerInquiriesUseCase(repository),
    new GetInquiryByIdUseCase(repository),
    new SubmitSchoolInquiryUseCase(repository, auditLogger, notifier),
    new UpdateInquiryStatusUseCase(repository, auditLogger),
    notifier,
  );

  return new CustomerInquiryController({
    inquiryService,
    sessionManager: getCustomerSessionManager(),
    csrfGuard: getCsrfGuard(),
  });
}
