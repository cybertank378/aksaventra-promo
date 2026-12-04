import {
  type CustomerAccount,
  CustomerDomainError,
} from "@/modules/customer/domain/entities/CustomerEntity";
import type { CustomerRepositoryPort } from "@/modules/customer/domain/interfaces/CustomerInterfaces";

export class GetCustomerByIdUseCase {
  constructor(private readonly repository: CustomerRepositoryPort) {}

  public async execute(id: string): Promise<CustomerAccount | null> {
    const trimmed = id.trim();
    if (trimmed.length < 4) {
      return null;
    }

    try {
      const account = await this.repository.findById(trimmed);
      if (!account?.isActive) {
        return null;
      }
      return account;
    } catch {
      throw new CustomerDomainError(
        "REPOSITORY_ERROR",
        "Gagal membaca profil akun pelanggan sekolah.",
      );
    }
  }
}
