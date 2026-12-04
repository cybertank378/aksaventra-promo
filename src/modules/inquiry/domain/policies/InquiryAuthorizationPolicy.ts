import {
  InquiryDomainError,
  type SchoolInquiry,
} from "@/modules/inquiry/domain/entities/InquiryEntity";

/**
 * ISO/IEC 27001 Annex A.5.15 domain policy for inquiry status management and anti-IDOR ownership.
 */
export class InquiryAuthorizationPolicy {
  public assertAdminStatusMutation(actorRole: string): void {
    if (actorRole !== "CMS_ADMIN") {
      throw new InquiryDomainError(
        "FORBIDDEN",
        "Hanya administrator CMS_ADMIN yang berwenang memperbarui status inquiry.",
      );
    }
  }

  public assertCustomerIdentity(
    customerId: string,
    email: string,
  ): {
    readonly customerId: string;
    readonly email: string;
  } {
    const normalizedId = customerId.trim();
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedId.length < 4 || normalizedEmail.length < 5) {
      throw new InquiryDomainError("UNAUTHORIZED", "Identitas sesi pelanggan tidak valid.");
    }
    return { customerId: normalizedId, email: normalizedEmail };
  }

  public isOwnedByCustomer(inquiry: SchoolInquiry, customerId: string, email: string): boolean {
    const normalizedId = customerId.trim();
    const normalizedEmail = email.trim().toLowerCase();
    return (
      (inquiry.customerId !== null && inquiry.customerId === normalizedId) ||
      inquiry.email.toLowerCase() === normalizedEmail
    );
  }
}
