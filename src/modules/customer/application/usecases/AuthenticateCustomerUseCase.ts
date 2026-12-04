import {
  type CustomerAccount,
  CustomerDomainError,
} from "@/modules/customer/domain/entities/CustomerEntity";
import type {
  CustomerPasswordHasherPort,
  CustomerRepositoryPort,
} from "@/modules/customer/domain/interfaces/CustomerInterfaces";
import { CustomerAuthorizationPolicy } from "@/modules/customer/domain/policies/CustomerAuthorizationPolicy";
import { loginCustomerSchema } from "@/modules/customer/infrastructure/validators/customer.validator";

export class AuthenticateCustomerUseCase {
  private readonly policy = new CustomerAuthorizationPolicy();

  constructor(
    private readonly repository: CustomerRepositoryPort,
    private readonly passwordHasher: CustomerPasswordHasherPort,
  ) {}

  public async execute(rawInput: unknown): Promise<CustomerAccount> {
    const parsed = loginCustomerSchema.safeParse(rawInput);
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Kredensial masuk tidak valid.";
      throw new CustomerDomainError("VALIDATION_ERROR", message);
    }

    const normalizedEmail = parsed.data.email.trim().toLowerCase();

    let account: CustomerAccount | null;
    try {
      account = await this.repository.findByEmail(normalizedEmail);
    } catch {
      throw new CustomerDomainError(
        "REPOSITORY_ERROR",
        "Gagal memverifikasi akun pelanggan sekolah.",
      );
    }

    const activeAccount = this.policy.assertActiveCustomer(account);

    const passwordMatched = await this.passwordHasher.verifyPassword(
      parsed.data.password,
      activeAccount.passwordHash,
    );
    if (!passwordMatched) {
      throw new CustomerDomainError(
        "UNAUTHORIZED",
        "Email atau kata sandi akun sekolah tidak valid.",
      );
    }

    return activeAccount;
  }
}
