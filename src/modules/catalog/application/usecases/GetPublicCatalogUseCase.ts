import { CatalogQueryBuilder } from "@/modules/catalog/domain/builders/CatalogQueryBuilder";
import {
  CatalogDomainError,
  type CatalogSnapshot,
} from "@/modules/catalog/domain/entities/CatalogEntity";
import type { CatalogRepositoryPort } from "@/modules/catalog/domain/interfaces/CatalogInterfaces";
import {
  type PublicCatalogFilter,
  publicCatalogFilterSchema,
} from "@/modules/catalog/infrastructure/validators/catalog.validator";

export class GetPublicCatalogUseCase {
  constructor(private readonly repository: CatalogRepositoryPort) {}

  public async execute(rawFilter?: unknown): Promise<CatalogSnapshot> {
    let filter: PublicCatalogFilter = {};

    if (rawFilter !== undefined) {
      const parsed = publicCatalogFilterSchema.safeParse(rawFilter);
      if (!parsed.success) {
        const message = parsed.error.issues[0]?.message ?? "Parameter filter katalog tidak valid.";
        throw new CatalogDomainError("VALIDATION_ERROR", message);
      }
      filter = parsed.data;
    }

    let snapshot: CatalogSnapshot;
    try {
      snapshot = await this.repository.getSnapshot();
    } catch {
      throw new CatalogDomainError(
        "REPOSITORY_ERROR",
        "Gagal mengambil data katalog publik dari penyimpanan.",
      );
    }

    return new CatalogQueryBuilder()
      .withStatus("PUBLISHED")
      .withCategory(filter.category)
      .withSearch(filter.search)
      .applyToSnapshot(snapshot);
  }
}
