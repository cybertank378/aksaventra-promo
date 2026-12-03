import { CatalogDomainError } from "@/modules/catalog/domain/errors";
import { createMoney, Money } from "@/modules/catalog/domain/money";
import {
  assertPublicationStatus,
  type PublicationStatus,
} from "@/modules/catalog/domain/publication-status";
import {
  sanitizeIdentifier,
  sanitizePlainText,
  sanitizeRichText,
} from "@/modules/catalog/domain/text-sanitizer";

export const BILLING_CYCLES = ["TRIAL", "BULANAN", "SEMESTER", "TAHUNAN", "CUSTOM"] as const;

export type BillingCycle = (typeof BILLING_CYCLES)[number];

export const BILLING_CYCLE_LABELS: Record<BillingCycle, string> = {
  TRIAL: "Gratis / Uji Coba",
  BULANAN: "/ bulan",
  SEMESTER: "/ semester",
  TAHUNAN: "/ tahun",
  CUSTOM: "Penawaran Khusus",
};

export function isBillingCycle(value: string): value is BillingCycle {
  return (BILLING_CYCLES as readonly string[]).includes(value);
}

export interface PricingPlan {
  readonly id: string;
  readonly name: string;
  readonly schoolTarget: string;
  readonly description: string;
  readonly price: Money;
  readonly billingCycle: BillingCycle;
  readonly features: readonly string[];
  readonly isPopular: boolean;
  readonly status: PublicationStatus;
  readonly updatedAt: string;
}

export interface CreatePricingPlanParams {
  readonly id: string;
  readonly name: string;
  readonly schoolTarget: string;
  readonly description: string;
  readonly price: Money | number;
  readonly currency?: string;
  readonly billingCycle: string;
  readonly features: readonly string[];
  readonly isPopular?: boolean;
  readonly status?: string;
  readonly updatedAt?: string;
}

export function createPricingPlan(params: CreatePricingPlanParams): PricingPlan {
  const id = sanitizeIdentifier(params.id);
  if (id.length < 2) {
    throw new CatalogDomainError(
      "INVALID_ENTITY_FIELD",
      "ID paket harga minimal 2 karakter alfanumerik.",
    );
  }

  const name = sanitizePlainText(params.name);
  if (name.length < 3) {
    throw new CatalogDomainError(
      "INVALID_ENTITY_FIELD",
      "Nama paket harga wajib diisi minimal 3 karakter.",
    );
  }

  const schoolTarget = sanitizePlainText(params.schoolTarget);
  if (schoolTarget.length < 3) {
    throw new CatalogDomainError(
      "INVALID_ENTITY_FIELD",
      "Target sekolah pada paket harga wajib diisi.",
    );
  }

  const description = sanitizeRichText(params.description);
  if (description.length < 5) {
    throw new CatalogDomainError(
      "INVALID_ENTITY_FIELD",
      "Deskripsi singkat paket harga wajib diisi minimal 5 karakter.",
    );
  }

  if (!isBillingCycle(params.billingCycle)) {
    throw new CatalogDomainError(
      "INVALID_BILLING_CYCLE",
      `Siklus penagihan tidak valid: "${params.billingCycle}".`,
    );
  }

  const price =
    params.price instanceof Money
      ? params.price
      : createMoney(params.price, params.currency ?? "IDR");

  const sanitizedFeatures = params.features
    .map((feature) => sanitizePlainText(feature))
    .filter((feature) => feature.length > 0);

  if (sanitizedFeatures.length === 0) {
    throw new CatalogDomainError(
      "INVALID_ENTITY_FIELD",
      "Daftar fitur paket harga minimal berisi satu fitur.",
    );
  }

  const status = assertPublicationStatus(params.status ?? "PUBLISHED");
  const updatedAt = params.updatedAt ?? new Date().toISOString();

  return Object.freeze({
    id,
    name,
    schoolTarget,
    description,
    price,
    billingCycle: params.billingCycle,
    features: Object.freeze(sanitizedFeatures),
    isPopular: Boolean(params.isPopular),
    status,
    updatedAt,
  });
}
