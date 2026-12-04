import type { CustomerAccount } from "@/modules/customer/domain/entities/CustomerEntity";

export interface CustomerRepositoryPort {
  findById(id: string): Promise<CustomerAccount | null>;
  findByEmail(email: string): Promise<CustomerAccount | null>;
  save(account: CustomerAccount): Promise<CustomerAccount>;
}

export interface CustomerPasswordHasherPort {
  hashPassword(plainPassword: string): Promise<string>;
  verifyPassword(plainPassword: string, storedHash: string): Promise<boolean>;
}
