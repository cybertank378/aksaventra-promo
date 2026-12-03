import { getCsrfGuard } from "@/core/auth/csrf-guard";
import { getCustomerSessionManager } from "@/core/auth/customer-session-manager";
import { getAppConfig } from "@/core/config/app-config";
import { CustomerService } from "@/modules/customer/application/services/CustomerService";
import { AuthenticateCustomerUseCase } from "@/modules/customer/application/usecases/AuthenticateCustomerUseCase";
import { GetCustomerByIdUseCase } from "@/modules/customer/application/usecases/GetCustomerByIdUseCase";
import { RegisterCustomerUseCase } from "@/modules/customer/application/usecases/RegisterCustomerUseCase";
import { CustomerController } from "@/modules/customer/infrastructure/http/CustomerController";
import { resolveCustomerRepository } from "@/modules/customer/infrastructure/repo/CustomerRepository";

/**
 * Composition root factory for /api/customer/auth.
 */
export function makeCustomerAuthController(): CustomerController {
  const customerRepository = resolveCustomerRepository();
  const sessionManager = getCustomerSessionManager();
  const customerService = new CustomerService(
    new RegisterCustomerUseCase(customerRepository, sessionManager),
    new AuthenticateCustomerUseCase(customerRepository, sessionManager),
    new GetCustomerByIdUseCase(customerRepository),
  );

  return new CustomerController({
    customerService,
    sessionManager,
    csrfGuard: getCsrfGuard(),
    appConfig: getAppConfig(),
  });
}
