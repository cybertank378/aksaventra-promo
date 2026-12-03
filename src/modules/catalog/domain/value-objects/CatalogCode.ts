import { CatalogDomainError } from "@/modules/catalog/domain/entities/CatalogEntity";

export const PUBLICATION_STATUSES = ["DRAFT", "PUBLISHED"] as const;
export type PublicationStatus = (typeof PUBLICATION_STATUSES)[number];

export const PRODUCT_ICON_KEYS = [
  "shield-check",
  "server",
  "refresh-cw",
  "cpu",
  "layers",
  "graduation-cap",
] as const;
export type ProductIconKey = (typeof PRODUCT_ICON_KEYS)[number];

export const SCHOOL_SERVICE_CATEGORIES = [
  "INSTALASI_SERVER",
  "PELATIHAN_GURU",
  "MIGRASI_BANK_SOAL",
  "MAINTENANCE",
] as const;
export type SchoolServiceCategory = (typeof SCHOOL_SERVICE_CATEGORIES)[number];

export const SCHOOL_SERVICE_CATEGORY_LABELS: Record<SchoolServiceCategory, string> = {
  INSTALASI_SERVER: "Instalasi Server",
  PELATIHAN_GURU: "Pelatihan Guru & Operator",
  MIGRASI_BANK_SOAL: "Migrasi Bank Soal",
  MAINTENANCE: "Pendampingan & Maintenance",
};

export const BILLING_CYCLES = ["TRIAL", "BULANAN", "SEMESTER", "TAHUNAN", "CUSTOM"] as const;
export type BillingCycle = (typeof BILLING_CYCLES)[number];

export const BILLING_CYCLE_LABELS: Record<BillingCycle, string> = {
  TRIAL: "Gratis / Uji Coba",
  BULANAN: "/ bulan",
  SEMESTER: "/ semester",
  TAHUNAN: "/ tahun",
  CUSTOM: "Penawaran Khusus",
};

export const SITE_CONTENT_BLOCK_IDS = [
  "home-hero",
  "home-features-teaser",
  "home-services-teaser",
  "home-pricing-teaser",
  "home-cta-banner",
  "page-fitur",
  "page-layanan",
  "page-harga",
  "site-footer",
] as const;
export type SiteContentBlockId = (typeof SITE_CONTENT_BLOCK_IDS)[number];

export const SITE_CONTENT_PAGE_KEYS = ["home", "fitur", "layanan", "harga", "global"] as const;
export type SiteContentPageKey = (typeof SITE_CONTENT_PAGE_KEYS)[number];

export const SITE_CONTENT_PAGE_LABELS: Record<SiteContentPageKey, string> = {
  home: "Beranda (/)",
  fitur: "Halaman Fitur (/fitur)",
  layanan: "Halaman Layanan (/layanan)",
  harga: "Halaman Harga (/harga)",
  global: "Global / Footer",
};

export type CatalogItemKind = "product" | "service" | "pricing" | "content";

export class CatalogCode {
  public readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  public static create(raw: string, label = "ID item katalog"): CatalogCode {
    const normalized = raw.trim().replace(/[^a-zA-Z0-9_-]/g, "");
    if (normalized.length < 2) {
      throw new CatalogDomainError(
        "INVALID_ENTITY_FIELD",
        `${label} minimal 2 karakter alfanumerik.`,
      );
    }
    return new CatalogCode(normalized);
  }

  public static generate(prefix: CatalogItemKind): CatalogCode {
    const uniquePart =
      typeof globalThis.crypto?.randomUUID === "function"
        ? globalThis.crypto.randomUUID().slice(0, 8)
        : Date.now().toString(36);
    return new CatalogCode(`${prefix}-${uniquePart}`);
  }
}

export function isPublicationStatus(value: string): value is PublicationStatus {
  return (PUBLICATION_STATUSES as readonly string[]).includes(value);
}

export function assertPublicationStatus(value: string): PublicationStatus {
  if (!isPublicationStatus(value)) {
    throw new CatalogDomainError(
      "INVALID_PUBLICATION_STATUS",
      `Status publikasi tidak valid: "${value}". Gunakan DRAFT atau PUBLISHED.`,
    );
  }
  return value;
}

export function isProductIconKey(value: string): value is ProductIconKey {
  return (PRODUCT_ICON_KEYS as readonly string[]).includes(value);
}

export function isSchoolServiceCategory(value: string): value is SchoolServiceCategory {
  return (SCHOOL_SERVICE_CATEGORIES as readonly string[]).includes(value);
}

export function isBillingCycle(value: string): value is BillingCycle {
  return (BILLING_CYCLES as readonly string[]).includes(value);
}

export function isSiteContentBlockId(value: string): value is SiteContentBlockId {
  return (SITE_CONTENT_BLOCK_IDS as readonly string[]).includes(value);
}

export function isSiteContentPageKey(value: string): value is SiteContentPageKey {
  return (SITE_CONTENT_PAGE_KEYS as readonly string[]).includes(value);
}
