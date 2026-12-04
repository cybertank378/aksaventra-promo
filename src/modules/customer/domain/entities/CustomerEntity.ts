import {
  CustomerCode,
  normalizeCustomerEmail,
  validateCustomerPhone,
} from "@/modules/customer/domain/value-objects/CustomerCode";

const HTML_TAG_PATTERN = /<[^>]*>/g;
const DANGEROUS_URI_PATTERN = /(?:javascript|vbscript|data)\s*:/gi;

export type CustomerDomainErrorCode =
  | "VALIDATION_ERROR"
  | "INVALID_CUSTOMER_FIELD"
  | "CONFLICT"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "REPOSITORY_ERROR";

export class CustomerDomainError extends Error {
  public readonly code: CustomerDomainErrorCode;

  constructor(code: CustomerDomainErrorCode, message: string) {
    super(message);
    this.name = "CustomerDomainError";
    this.code = code;
    Object.setPrototypeOf(this, CustomerDomainError.prototype);
  }
}

function stripControlCharacters(raw: string): string {
  let output = "";
  for (let index = 0; index < raw.length; index += 1) {
    const code = raw.charCodeAt(index);
    const isAllowedWhitespace = code === 9 || code === 10 || code === 13;
    const isControl = (code < 32 && !isAllowedWhitespace) || code === 127;
    if (!isControl) {
      output += raw[index] ?? "";
    }
  }
  return output;
}

export function sanitizeCustomerText(raw: string): string {
  return stripControlCharacters(raw)
    .replace(HTML_TAG_PATTERN, "")
    .replace(DANGEROUS_URI_PATTERN, "")
    .replace(/\s+/g, " ")
    .trim();
}

export interface CustomerAccount {
  readonly id: string;
  readonly schoolName: string;
  readonly contactName: string;
  readonly email: string;
  readonly phone: string;
  readonly studentCount: string;
  readonly passwordHash: string;
  readonly role: "CUSTOMER";
  readonly isActive: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CreateCustomerAccountParams {
  readonly id: string;
  readonly schoolName: string;
  readonly contactName: string;
  readonly email: string;
  readonly phone: string;
  readonly studentCount: string;
  readonly passwordHash: string;
  readonly role?: string;
  readonly isActive?: boolean;
  readonly createdAt?: string;
  readonly updatedAt?: string;
}

export function createCustomerAccount(params: CreateCustomerAccountParams): CustomerAccount {
  const code = CustomerCode.create(params.id);

  const schoolName = sanitizeCustomerText(params.schoolName);
  if (schoolName.length < 3 || schoolName.length > 160) {
    throw new CustomerDomainError(
      "INVALID_CUSTOMER_FIELD",
      "Nama sekolah / yayasan wajib diisi 3 hingga 160 karakter.",
    );
  }

  const contactName = sanitizeCustomerText(params.contactName);
  if (contactName.length < 3 || contactName.length > 120) {
    throw new CustomerDomainError(
      "INVALID_CUSTOMER_FIELD",
      "Nama penanggung jawab wajib diisi 3 hingga 120 karakter.",
    );
  }

  const email = normalizeCustomerEmail(params.email);
  const phone = validateCustomerPhone(params.phone);

  const studentCount = sanitizeCustomerText(params.studentCount);
  if (studentCount.length < 1 || studentCount.length > 60) {
    throw new CustomerDomainError(
      "INVALID_CUSTOMER_FIELD",
      "Perkiraan jumlah siswa wajib dipilih.",
    );
  }

  const passwordHash = params.passwordHash.trim();
  if (!passwordHash.startsWith("$argon2id$")) {
    throw new CustomerDomainError(
      "INVALID_CUSTOMER_FIELD",
      "Hash kredensial akun pelanggan harus menggunakan format Argon2id yang valid.",
    );
  }

  if (params.role && params.role !== "CUSTOMER") {
    throw new CustomerDomainError(
      "FORBIDDEN",
      "Peran akun pelanggan hanya diizinkan bernilai CUSTOMER.",
    );
  }

  const now = new Date().toISOString();

  return Object.freeze({
    id: code.value,
    schoolName,
    contactName,
    email,
    phone,
    studentCount,
    passwordHash,
    role: "CUSTOMER",
    isActive: params.isActive ?? true,
    createdAt: params.createdAt ?? now,
    updatedAt: params.updatedAt ?? now,
  });
}
