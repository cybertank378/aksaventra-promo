import type { CatalogRepositoryPort } from "@/modules/catalog/application/ports/catalog-repository-port";
import {
  type PublicCatalogFilter,
  publicCatalogFilterSchema,
} from "@/modules/catalog/application/schemas/catalog-input-schema";
import type { CatalogSnapshot } from "@/modules/catalog/domain/catalog-snapshot";
import { CatalogDomainError } from "@/modules/catalog/domain/errors";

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

    const normalizedSearch = filter.search?.toLowerCase() ?? "";

    const publishedProducts = snapshot.products.filter((product) => product.status === "PUBLISHED");

    const publishedServices = snapshot.services.filter((service) => {
      if (service.status !== "PUBLISHED") {
        return false;
      }
      if (filter.category && service.category !== filter.category) {
        return false;
      }
      if (normalizedSearch.length > 0) {
        const haystack = `${service.name} ${service.shortDescription}`.toLowerCase();
        return haystack.includes(normalizedSearch);
      }
      return true;
    });

    const publishedPricingPlans = snapshot.pricingPlans.filter(
      (plan) => plan.status === "PUBLISHED",
    );

    return Object.freeze({
      products: Object.freeze(publishedProducts),
      services: Object.freeze(publishedServices),
      pricingPlans: Object.freeze(publishedPricingPlans),
      siteContents: snapshot.siteContents,
    });
  }
}
