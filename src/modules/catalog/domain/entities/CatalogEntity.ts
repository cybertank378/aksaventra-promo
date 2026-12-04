import {
  assertPublicationStatus,
  type BillingCycle,
  CatalogCode,
  isBillingCycle,
  isProductIconKey,
  isSchoolServiceCategory,
  isSiteContentBlockId,
  isSiteContentPageKey,
  type ProductIconKey,
  type PublicationStatus,
  type SchoolServiceCategory,
  type SiteContentBlockId,
  type SiteContentPageKey,
} from "@/modules/catalog/domain/value-objects/CatalogCode";
import { createMoney, Money } from "@/modules/catalog/domain/value-objects/Money";

export type CatalogErrorCode =
  | "INVALID_MONEY"
  | "INVALID_CURRENCY"
  | "INVALID_SERVICE_CATEGORY"
  | "INVALID_PUBLICATION_STATUS"
  | "INVALID_BILLING_CYCLE"
  | "INVALID_ENTITY_FIELD"
  | "ITEM_NOT_FOUND"
  | "DUPLICATE_ID"
  | "FORBIDDEN"
  | "VALIDATION_ERROR"
  | "REPOSITORY_ERROR";

export class CatalogDomainError extends Error {
  public readonly code: CatalogErrorCode;

  constructor(code: CatalogErrorCode, message: string) {
    super(message);
    this.name = "CatalogDomainError";
    this.code = code;
    Object.setPrototypeOf(this, CatalogDomainError.prototype);
  }
}

const HTML_TAG_PATTERN = /<[^>]*>/g;
const DANGEROUS_URI_PATTERN = /(?:javascript|vbscript|data)\s*:/gi;
const DANGEROUS_HTML_BLOCK_PATTERN =
  /<\s*(script|style|iframe|object|embed|svg|math|noscript|template)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi;
const UNSAFE_HTML_PATTERN =
  /<\s*\/?\s*(script|iframe|object|embed|style|svg|math|form|input|img)\b|javascript:|vbscript:|on[a-z]+\s*=/i;

const ALLOWED_RICH_TEXT_TAGS = new Set([
  "p",
  "br",
  "hr",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "del",
  "code",
  "pre",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "ul",
  "ol",
  "li",
  "blockquote",
  "span",
  "mark",
  "sub",
  "sup",
  "div",
  "a",
]);

const SAFE_HREF_PATTERN = /^(?:https?:\/\/[^\s"'<>]+|\/[^\s"'<>]*|#[^\s"'<>]*)$/i;

function stripControlCharacters(raw: string): string {
  let result = "";
  for (let index = 0; index < raw.length; index += 1) {
    const code = raw.charCodeAt(index);
    const isAllowedWhitespace = code === 9 || code === 10 || code === 13;
    const isControl = (code < 32 && !isAllowedWhitespace) || code === 127;
    if (!isControl) {
      result += raw[index] ?? "";
    }
  }
  return result;
}

export function sanitizePlainText(raw: string): string {
  return stripControlCharacters(raw)
    .replace(HTML_TAG_PATTERN, "")
    .replace(DANGEROUS_URI_PATTERN, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function sanitizeRichText(raw: string): string {
  const withoutControls = stripControlCharacters(raw)
    .replace(/\r\n?/g, "\n")
    .replace(DANGEROUS_HTML_BLOCK_PATTERN, "")
    .replace(DANGEROUS_URI_PATTERN, "");

  const sanitizedTags = withoutControls.replace(
    /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g,
    (_full, slash: string, rawTagName: string, rawAttrs: string) => {
      const tag = rawTagName.toLowerCase();
      if (!ALLOWED_RICH_TEXT_TAGS.has(tag)) {
        return "";
      }
      if (slash === "/") {
        return `</${tag}>`;
      }
      if (tag === "br" || tag === "hr") {
        return `<${tag} />`;
      }
      if (tag === "a") {
        const hrefMatch = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i.exec(rawAttrs);
        const href = (hrefMatch?.[1] ?? hrefMatch?.[2] ?? hrefMatch?.[3] ?? "").trim();
        if (SAFE_HREF_PATTERN.test(href)) {
          return `<a href="${href.replace(/"/g, "&quot;")}">`;
        }
        return "<span>";
      }
      return `<${tag}>`;
    },
  );

  return sanitizedTags
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function sanitizeIdentifier(raw: string): string {
  return raw.trim().replace(/[^a-zA-Z0-9_-]/g, "");
}

export interface ProductOverview {
  readonly id: string;
  readonly title: string;
  readonly tagline: string;
  readonly summary: string;
  readonly iconKey: ProductIconKey;
  readonly highlights: readonly string[];
  readonly status: PublicationStatus;
  readonly updatedAt: string;
}

export interface CreateProductOverviewParams {
  readonly id: string;
  readonly title: string;
  readonly tagline: string;
  readonly summary: string;
  readonly iconKey: string;
  readonly highlights: readonly string[];
  readonly status?: string;
  readonly updatedAt?: string;
}

export function createProductOverview(params: CreateProductOverviewParams): ProductOverview {
  const id = CatalogCode.create(params.id, "ID modul produk Aksaventra").value;

  const title = sanitizePlainText(params.title);
  if (title.length < 3) {
    throw new CatalogDomainError(
      "INVALID_ENTITY_FIELD",
      "Judul modul produk Aksaventra wajib diisi minimal 3 karakter.",
    );
  }

  const tagline = sanitizePlainText(params.tagline);
  if (tagline.length < 3) {
    throw new CatalogDomainError(
      "INVALID_ENTITY_FIELD",
      "Tagline produk Aksaventra wajib diisi minimal 3 karakter.",
    );
  }

  const summary = sanitizeRichText(params.summary);
  if (summary.length < 10) {
    throw new CatalogDomainError(
      "INVALID_ENTITY_FIELD",
      "Ringkasan produk Aksaventra wajib diisi minimal 10 karakter.",
    );
  }

  if (!isProductIconKey(params.iconKey)) {
    throw new CatalogDomainError(
      "INVALID_ENTITY_FIELD",
      `Ikon produk tidak valid: "${params.iconKey}".`,
    );
  }

  const sanitizedHighlights = params.highlights
    .map((item) => sanitizePlainText(item))
    .filter((item) => item.length > 0);

  if (sanitizedHighlights.length === 0) {
    throw new CatalogDomainError(
      "INVALID_ENTITY_FIELD",
      "Minimal satu poin keunggulan fitur wajib diisi.",
    );
  }

  const status = assertPublicationStatus(params.status ?? "PUBLISHED");
  const updatedAt = params.updatedAt ?? new Date().toISOString();

  return Object.freeze({
    id,
    title,
    tagline,
    summary,
    iconKey: params.iconKey,
    highlights: Object.freeze(sanitizedHighlights),
    status,
    updatedAt,
  });
}

export interface SchoolService {
  readonly id: string;
  readonly name: string;
  readonly category: SchoolServiceCategory;
  readonly shortDescription: string;
  readonly estimatedDuration: string;
  readonly price: Money;
  readonly status: PublicationStatus;
  readonly updatedAt: string;
}

export interface CreateSchoolServiceParams {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  readonly shortDescription: string;
  readonly estimatedDuration: string;
  readonly price: Money | number;
  readonly currency?: string;
  readonly status?: string;
  readonly updatedAt?: string;
}

export function createSchoolService(params: CreateSchoolServiceParams): SchoolService {
  const id = CatalogCode.create(params.id, "ID jasa sekolah").value;

  const name = sanitizePlainText(params.name);
  if (name.length < 3) {
    throw new CatalogDomainError(
      "INVALID_ENTITY_FIELD",
      "Nama jasa sekolah tidak boleh kosong dan minimal 3 karakter.",
    );
  }

  if (!isSchoolServiceCategory(params.category)) {
    throw new CatalogDomainError(
      "INVALID_SERVICE_CATEGORY",
      `Kategori jasa sekolah tidak valid: "${params.category}".`,
    );
  }

  const shortDescription = sanitizeRichText(params.shortDescription);
  if (shortDescription.length < 10) {
    throw new CatalogDomainError(
      "INVALID_ENTITY_FIELD",
      "Deskripsi singkat jasa wajib diisi minimal 10 karakter.",
    );
  }

  const estimatedDuration = sanitizePlainText(params.estimatedDuration);
  if (estimatedDuration.length < 2) {
    throw new CatalogDomainError(
      "INVALID_ENTITY_FIELD",
      "Estimasi durasi pengerjaan jasa wajib diisi.",
    );
  }

  const price =
    params.price instanceof Money
      ? params.price
      : createMoney(params.price, params.currency ?? "IDR");

  const status = assertPublicationStatus(params.status ?? "DRAFT");
  const updatedAt = params.updatedAt ?? new Date().toISOString();

  return Object.freeze({
    id,
    name,
    category: params.category,
    shortDescription,
    estimatedDuration,
    price,
    status,
    updatedAt,
  });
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
  const id = CatalogCode.create(params.id, "ID paket harga").value;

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
    .map((item) => sanitizeOptionalLabel(item, "Poin sorotan", 260))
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

export type CatalogItem =
  | { readonly kind: "product"; readonly data: ProductOverview }
  | { readonly kind: "service"; readonly data: SchoolService }
  | { readonly kind: "pricing"; readonly data: PricingPlan }
  | { readonly kind: "content"; readonly data: SiteContentBlock };

export interface CatalogSnapshot {
  readonly products: readonly ProductOverview[];
  readonly services: readonly SchoolService[];
  readonly pricingPlans: readonly PricingPlan[];
  readonly siteContents: readonly SiteContentBlock[];
}
