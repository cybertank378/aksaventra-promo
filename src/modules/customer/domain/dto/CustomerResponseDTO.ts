/**
 * Public-safe customer profile DTO (ISO/IEC 27001 Annex A.8.24).
 * Never contains passwordHash or authentication secrets.
 */
export interface CustomerAccountPublicDTO {
  readonly id: string;
  readonly schoolName: string;
  readonly contactName: string;
  readonly email: string;
  readonly phone: string;
  readonly studentCount: string;
  readonly role: "CUSTOMER";
  readonly createdAt: string;
}

export interface CustomerAuthSessionResponseDTO {
  readonly authenticated: boolean;
  readonly role?: "CUSTOMER";
  readonly customer?: CustomerAccountPublicDTO;
  readonly csrfConfigured?: boolean;
}
