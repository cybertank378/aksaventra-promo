import type { GetInquiryByIdUseCase } from "@/modules/inquiry/application/usecases/GetInquiryByIdUseCase";
import type {
  ListCustomerInquiriesResult,
  ListCustomerInquiriesUseCase,
} from "@/modules/inquiry/application/usecases/ListCustomerInquiriesUseCase";
import type {
  ListSchoolInquiriesResult,
  ListSchoolInquiriesUseCase,
} from "@/modules/inquiry/application/usecases/ListSchoolInquiriesUseCase";
import type {
  SubmitInquiryContext,
  SubmitSchoolInquiryOutcome,
  SubmitSchoolInquiryUseCase,
} from "@/modules/inquiry/application/usecases/SubmitSchoolInquiryUseCase";
import type { UpdateInquiryStatusUseCase } from "@/modules/inquiry/application/usecases/UpdateInquiryStatusUseCase";
import type { SchoolInquiry } from "@/modules/inquiry/domain/entities/InquiryEntity";
import type {
  InquiryNotificationChannelStatus,
  InquiryNotifierPort,
} from "@/modules/inquiry/domain/interfaces/InquiryInterfaces";

export class InquiryService {
  constructor(
    private readonly listSchoolInquiriesUseCase: ListSchoolInquiriesUseCase,
    private readonly listCustomerInquiriesUseCase: ListCustomerInquiriesUseCase,
    private readonly getInquiryByIdUseCase: GetInquiryByIdUseCase,
    private readonly submitSchoolInquiryUseCase: SubmitSchoolInquiryUseCase,
    private readonly updateInquiryStatusUseCase: UpdateInquiryStatusUseCase,
    private readonly notifier?: InquiryNotifierPort,
  ) {}

  public listAll(): Promise<ListSchoolInquiriesResult> {
    return this.listSchoolInquiriesUseCase.execute();
  }

  public listForCustomer(customerId: string, email: string): Promise<ListCustomerInquiriesResult> {
    return this.listCustomerInquiriesUseCase.execute(customerId, email);
  }

  public getById(id: string): Promise<SchoolInquiry> {
    return this.getInquiryByIdUseCase.execute(id);
  }

  public submit(rawInput: unknown, context?: SubmitInquiryContext): Promise<SchoolInquiry> {
    return this.submitSchoolInquiryUseCase.execute(rawInput, context);
  }

  public submitWithReport(
    rawInput: unknown,
    context?: SubmitInquiryContext,
  ): Promise<SubmitSchoolInquiryOutcome> {
    return this.submitSchoolInquiryUseCase.executeWithReport(rawInput, context);
  }

  public getNotificationChannelStatus(): InquiryNotificationChannelStatus {
    if (this.notifier) {
      return this.notifier.getChannelStatus();
    }
    return {
      configured: false,
      provider: "whatsapp-business-cloud",
      recipientCount: 0,
      maskedRecipients: [],
    };
  }

  public updateStatus(rawInput: unknown, actorRole = "CMS_ADMIN"): Promise<SchoolInquiry> {
    return this.updateInquiryStatusUseCase.execute(rawInput, actorRole);
  }
}
