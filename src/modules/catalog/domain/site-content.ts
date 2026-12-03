import { CatalogDomainError } from "@/modules/catalog/domain/errors";
import { sanitizeRichText } from "@/modules/catalog/domain/text-sanitizer";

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

export interface SiteContentBlockProps {
  readonly id: SiteContentBlockId;
  readonly pageKey: SiteContentPageKey;
  readonly badge?: string;
  readonly heading: string;
  readonly bodyRichText: string;
  readonly primaryCtaLabel?: string;
  readonly secondaryCtaLabel?: string;
  readonly highlights?: readonly string[];
  readonly updatedAt?: string;
}

export interface SiteContentBlock {
  readonly id: SiteContentBlockId;
  readonly pageKey: SiteContentPageKey;
  readonly badge: string;
  readonly heading: string;
  readonly bodyRichText: string;
  readonly primaryCtaLabel: string;
  readonly secondaryCtaLabel: string;
  readonly highlights: readonly string[];
  readonly updatedAt: string;
}

const UNSAFE_HTML_PATTERN =
  /<\s*\/?\s*(script|iframe|object|embed|style|svg|math|form|input|img)\b|javascript:|vbscript:|on[a-z]+\s*=/i;

export function assertSafeRichText(value: string, fieldName: string, maxLength = 5000): string {
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new CatalogDomainError("VALIDATION_ERROR", `${fieldName} tidak boleh kosong.`);
  }
  if (trimmed.length > maxLength) {
    throw new CatalogDomainError(
      "VALIDATION_ERROR",
      `${fieldName} maksimal ${maxLength} karakter.`,
    );
  }
  if (UNSAFE_HTML_PATTERN.test(trimmed)) {
    throw new CatalogDomainError(
      "VALIDATION_ERROR",
      `${fieldName} mengandung markup berbahaya yang tidak diizinkan.`,
    );
  }
  return trimmed;
}

function sanitizeOptionalLabel(
  value: string | undefined,
  fieldName: string,
  maxLength = 140,
): string {
  const trimmed = (value ?? "").trim();
  if (trimmed.length > maxLength) {
    throw new CatalogDomainError(
      "VALIDATION_ERROR",
      `${fieldName} maksimal ${maxLength} karakter.`,
    );
  }
  if (UNSAFE_HTML_PATTERN.test(trimmed)) {
    throw new CatalogDomainError(
      "VALIDATION_ERROR",
      `${fieldName} mengandung karakter tidak aman.`,
    );
  }
  return trimmed;
}

export function isSiteContentBlockId(value: string): value is SiteContentBlockId {
  return (SITE_CONTENT_BLOCK_IDS as readonly string[]).includes(value);
}

export function isSiteContentPageKey(value: string): value is SiteContentPageKey {
  return (SITE_CONTENT_PAGE_KEYS as readonly string[]).includes(value);
}

export function createSiteContentBlock(props: SiteContentBlockProps): SiteContentBlock {
  if (!isSiteContentBlockId(props.id)) {
    throw new CatalogDomainError(
      "VALIDATION_ERROR",
      `ID konten halaman tidak dikenali: ${props.id}`,
    );
  }
  if (!isSiteContentPageKey(props.pageKey)) {
    throw new CatalogDomainError(
      "VALIDATION_ERROR",
      `Page key konten tidak valid: ${props.pageKey}`,
    );
  }

  const heading = assertSafeRichText(props.heading, "Judul konten halaman", 180);
  const rawBodyRichText = assertSafeRichText(props.bodyRichText, "Isi rich text halaman", 5000);
  const bodyRichText = sanitizeRichText(rawBodyRichText);
  if (bodyRichText.length === 0) {
    throw new CatalogDomainError("VALIDATION_ERROR", "Isi rich text halaman tidak boleh kosong.");
  }
  const badge = sanitizeOptionalLabel(props.badge, "Badge / kicker", 100);
  const primaryCtaLabel = sanitizeOptionalLabel(props.primaryCtaLabel, "Label CTA utama", 80);
  const secondaryCtaLabel = sanitizeOptionalLabel(
    props.secondaryCtaLabel,
    "Label CTA sekunder",
    80,
  );

  const highlights = (props.highlights ?? [])
    .map((item) => sanitizeOptionalLabel(item, "Poin sorotan", 180))
    .filter((item) => item.length > 0);

  return Object.freeze({
    id: props.id,
    pageKey: props.pageKey,
    badge,
    heading,
    bodyRichText,
    primaryCtaLabel,
    secondaryCtaLabel,
    highlights: Object.freeze(highlights),
    updatedAt: props.updatedAt ?? new Date().toISOString(),
  });
}
