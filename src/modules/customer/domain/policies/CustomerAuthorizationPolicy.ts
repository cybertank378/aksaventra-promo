import {
  type CustomerAccount,
  CustomerDomainError,
} from "@/modules/customer/domain/entities/CustomerEntity";

/**
 * ISO/IEC 27001 Annex A.5.15 domain policy enforcing strict CUSTOMER identity invariants.
 */
export class CustomerAuthorizationPolicy {
  public assertActiveCustomer(account: CustomerAccount | null): CustomerAccount {
    if (!account?.isActive || account.role !== "CUSTOMER") {
      throw new CustomerDomainError(
        "UNAUTHORIZED",
        "Email atau kata sandi akun sekolah tidak valid.",
      );
    }
    return account;
  }

  public canAccessProfile(actorRole: string, actorId: string, targetCustomerId: string): boolean {
    return actorRole === "CUSTOMER" && actorId.trim() === targetCustomerId.trim();
  }
}
