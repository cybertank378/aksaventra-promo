import { CatalogDomainError } from "@/modules/catalog/domain/errors";
import {
  assertPublicationStatus,
  type PublicationStatus,
} from "@/modules/catalog/domain/publication-status";
import {
  sanitizeIdentifier,
  sanitizePlainText,
  sanitizeRichText,
} from "@/modules/catalog/domain/text-sanitizer";

export const PRODUCT_ICON_KEYS = [
  "shield-check",
  "server",
  "refresh-cw",
  "cpu",
  "layers",
  "graduation-cap",
] as const;

export type ProductIconKey = (typeof PRODUCT_ICON_KEYS)[number];

export function isProductIconKey(value: string): value is ProductIconKey {
  return (PRODUCT_ICON_KEYS as readonly string[]).includes(value);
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
  const id = sanitizeIdentifier(params.id);
  if (id.length < 2) {
    throw new CatalogDomainError(
      "INVALID_ENTITY_FIELD",
      "ID modul produk Aksaventra minimal 2 karakter alfanumerik.",
    );
  }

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
