import { CatalogDomainError } from "@/modules/catalog/domain/entities/CatalogEntity";

export const SUPPORTED_CURRENCIES = ["IDR"] as const;

export type CurrencyCode = (typeof SUPPORTED_CURRENCIES)[number];

const MAX_SUPPORTED_AMOUNT = 1_000_000_000_000;

export interface MoneyDTO {
  readonly amount: number;
  readonly currency: CurrencyCode;
}

export function isSupportedCurrency(value: string): value is CurrencyCode {
  return (SUPPORTED_CURRENCIES as readonly string[]).includes(value);
}

/**
 * Immutable Money Value Object enforcing non-negative integer IDR amounts
 * and strict ISO currency validation at the domain level.
 */
export class Money {
  public readonly amount: number;
  public readonly currency: CurrencyCode;

  private constructor(amount: number, currency: CurrencyCode) {
    this.amount = amount;
    this.currency = currency;
    Object.freeze(this);
  }

  public static create(amount: number, currency = "IDR"): Money {
    if (typeof amount !== "number" || !Number.isFinite(amount)) {
      throw new CatalogDomainError("INVALID_MONEY", "Nominal harga harus berupa angka yang valid.");
    }

    if (amount < 0) {
      throw new CatalogDomainError("INVALID_MONEY", "Nominal harga tidak boleh bernilai negatif.");
    }

    if (!Number.isInteger(amount)) {
      throw new CatalogDomainError(
        "INVALID_MONEY",
        "Nominal harga IDR harus berupa bilangan bulat.",
      );
    }

    if (amount > MAX_SUPPORTED_AMOUNT) {
      throw new CatalogDomainError(
        "INVALID_MONEY",
        "Nominal harga melebihi batas maksimum yang diizinkan.",
      );
    }

    if (typeof currency !== "string" || !isSupportedCurrency(currency)) {
      throw new CatalogDomainError(
        "INVALID_CURRENCY",
        `Kode mata uang tidak valid: "${String(currency)}". Hanya mendukung: ${SUPPORTED_CURRENCIES.join(", ")}.`,
      );
    }

    return new Money(amount, currency);
  }

  public isFree(): boolean {
    return this.amount === 0;
  }

  public formatNominal(): string {
    const formatted = this.amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return `Rp ${formatted}`;
  }

  public format(): string {
    if (this.isFree()) {
      return "Gratis / Trial";
    }
    return this.formatNominal();
  }

  public equals(other: Money): boolean {
    return this.amount === other.amount && this.currency === other.currency;
  }

  public toDTO(): MoneyDTO {
    return {
      amount: this.amount,
      currency: this.currency,
    };
  }
}

export function createMoney(amount: number, currency = "IDR"): Money {
  return Money.create(amount, currency);
}
