export interface RegisterCustomerRequestDTO {
  readonly schoolName: string;
  readonly contactName: string;
  readonly email: string;
  readonly phone: string;
  readonly studentCount: string;
  readonly password: string;
}

export interface LoginCustomerRequestDTO {
  readonly email: string;
  readonly password: string;
}
