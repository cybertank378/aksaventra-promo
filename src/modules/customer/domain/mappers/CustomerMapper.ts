import type { CustomerAccountPublicDTO } from "@/modules/customer/domain/dto/CustomerResponseDTO";
import type { CustomerAccount } from "@/modules/customer/domain/entities/CustomerEntity";

export function toCustomerAccountPublicDTO(account: CustomerAccount): CustomerAccountPublicDTO {
  return {
    id: account.id,
    schoolName: account.schoolName,
    contactName: account.contactName,
    email: account.email,
    phone: account.phone,
    studentCount: account.studentCount,
    role: account.role,
    createdAt: account.createdAt,
  };
}
