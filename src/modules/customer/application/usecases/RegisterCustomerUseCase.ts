import {
  type CustomerAccount,
  CustomerDomainError,
  createCustomerAccount,
} from "@/modules/customer/domain/entities/CustomerEntity";
import type {
  CustomerPasswordHasherPort,
  CustomerRepositoryPort,
} from "@/modules/customer/domain/interfaces/CustomerInterfaces";
import { CustomerCode } from "@/modules/customer/domain/value-objects/CustomerCode";
import { registerCustomerSchema } from "@/modules/customer/infrastructure/validators/customer.validator";

export class RegisterCustomerUseCase {
  constructor(
    private readonly repository: CustomerRepositoryPort,
    private readonly passwordHasher: CustomerPasswordHasherPort,
  ) {}

  public async execute(rawInput: unknown): Promise<CustomerAccount> {
    const parsed = registerCustomerSchema.safeParse(rawInput);
    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message ?? "Data pendaftaran akun sekolah tidak valid.";
      throw new CustomerDomainError("VALIDATION_ERROR", message);
    }

    const input = parsed.data;
    const normalizedEmail = input.email.trim().toLowerCase();

    let existing: CustomerAccount | null;
    try {
      existing = await this.repository.findByEmail(normalizedEmail);
    } catch {
      throw new CustomerDomainError(
        "REPOSITORY_ERROR",
        "Gagal memeriksa ketersediaan akun sekolah.",
      );
    }

    if (existing) {
      throw new CustomerDomainError(
        "CONFLICT",
        "Alamat email sekolah sudah terdaftar. Silakan masuk menggunakan akun Anda.",
      );
    }

    const passwordHash = await this.passwordHasher.hashPassword(input.password);
    const now = new Date().toISOString();

    const account = createCustomerAccount({
      id: CustomerCode.generate().value,
      schoolName: input.schoolName,
      contactName: input.contactName,
      email: normalizedEmail,
      phone: input.phone,
      studentCount: input.studentCount,
      passwordHash,
      role: "CUSTOMER",
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });

    try {
      return await this.repository.save(account);
    } catch {
      throw new CustomerDomainError(
        "REPOSITORY_ERROR",
        "Gagal menyimpan pendaftaran akun pelanggan sekolah.",
      );
    }
  }
}
