import { CustomerDomainError } from "@/modules/customer/domain/entities/CustomerEntity";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[0-9+\-\s()]{8,20}$/;

export class CustomerCode {
  public readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  public static create(raw: string): CustomerCode {
    const normalized = raw.trim().replace(/[^a-zA-Z0-9_-]/g, "");
    if (normalized.length < 4) {
      throw new CustomerDomainError("INVALID_CUSTOMER_FIELD", "ID akun pelanggan tidak valid.");
    }
    return new CustomerCode(normalized);
  }

  public static generate(): CustomerCode {
    const randomSegment =
      typeof globalThis.crypto?.randomUUID === "function"
        ? globalThis.crypto.randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase()
        : Date.now().toString(36).toUpperCase();
    return new CustomerCode(`CUST-${randomSegment}`);
  }
}

export function normalizeCustomerEmail(raw: string): string {
  const email = raw.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(email) || email.length > 120) {
    throw new CustomerDomainError("INVALID_CUSTOMER_FIELD", "Alamat email sekolah tidak valid.");
  }
  return email;
}

export function validateCustomerPhone(raw: string): string {
  const phone = raw.trim();
  if (!PHONE_PATTERN.test(phone)) {
    throw new CustomerDomainError(
      "INVALID_CUSTOMER_FIELD",
      "Nomor telepon / WhatsApp wajib 8 hingga 20 karakter angka atau simbol +, -, ().",
    );
  }
  return phone;
}
