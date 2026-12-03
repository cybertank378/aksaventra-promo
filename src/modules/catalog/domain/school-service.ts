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

export function isSchoolServiceCategory(value: string): value is SchoolServiceCategory {
  return (SCHOOL_SERVICE_CATEGORIES as readonly string[]).includes(value);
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
  const id = sanitizeIdentifier(params.id);
  if (id.length < 2) {
    throw new CatalogDomainError(
      "INVALID_ENTITY_FIELD",
      "ID jasa sekolah minimal 2 karakter alfanumerik.",
    );
  }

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
