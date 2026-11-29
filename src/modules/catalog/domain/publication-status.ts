import { CatalogDomainError } from "@/modules/catalog/domain/errors";

export const PUBLICATION_STATUSES = ["DRAFT", "PUBLISHED"] as const;

export type PublicationStatus = (typeof PUBLICATION_STATUSES)[number];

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
