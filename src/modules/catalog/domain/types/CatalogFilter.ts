import type {
  PublicationStatus,
  SchoolServiceCategory,
} from "@/modules/catalog/domain/value-objects/CatalogCode";

export interface CatalogFilter {
  readonly category?: SchoolServiceCategory;
  readonly search?: string;
  readonly status?: PublicationStatus;
}
