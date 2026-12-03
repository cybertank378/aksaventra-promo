import type { AuthenticateCustomerUseCase } from "@/modules/customer/application/usecases/AuthenticateCustomerUseCase";
import type { GetCustomerByIdUseCase } from "@/modules/customer/application/usecases/GetCustomerByIdUseCase";
import type { RegisterCustomerUseCase } from "@/modules/customer/application/usecases/RegisterCustomerUseCase";
import type { CustomerAccount } from "@/modules/customer/domain/entities/CustomerEntity";

export class CustomerService {
  constructor(
    private readonly registerCustomerUseCase: RegisterCustomerUseCase,
    private readonly authenticateCustomerUseCase: AuthenticateCustomerUseCase,
    private readonly getCustomerByIdUseCase: GetCustomerByIdUseCase,
  ) {}

  public register(rawInput: unknown): Promise<CustomerAccount> {
    return this.registerCustomerUseCase.execute(rawInput);
  }

  public authenticate(rawInput: unknown): Promise<CustomerAccount> {
    return this.authenticateCustomerUseCase.execute(rawInput);
  }

  public getActiveById(id: string): Promise<CustomerAccount | null> {
    return this.getCustomerByIdUseCase.execute(id);
  }
}
