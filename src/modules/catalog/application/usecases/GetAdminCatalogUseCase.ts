import type { AdminCatalogSummary } from "@/modules/catalog/domain/dto/CatalogResponseDTO";
import {
  CatalogDomainError,
  type CatalogSnapshot,
} from "@/modules/catalog/domain/entities/CatalogEntity";
import type { CatalogRepositoryPort } from "@/modules/catalog/domain/interfaces/CatalogInterfaces";

export interface AdminCatalogResult {
  readonly snapshot: CatalogSnapshot;
  readonly summary: AdminCatalogSummary;
}

export class GetAdminCatalogUseCase {
  constructor(private readonly repository: CatalogRepositoryPort) {}

  public async execute(): Promise<AdminCatalogResult> {
    let snapshot: CatalogSnapshot;
    try {
      snapshot = await this.repository.getSnapshot();
    } catch {
      throw new CatalogDomainError(
        "REPOSITORY_ERROR",
        "Gagal memuat data katalog CMS dari penyimpanan.",
      );
    }

    const publishedServices = snapshot.services.filter(
      (service) => service.status === "PUBLISHED",
    ).length;

    const publishedPricingPlans = snapshot.pricingPlans.filter(
      (plan) => plan.status === "PUBLISHED",
    ).length;

    return Object.freeze({
      snapshot,
      summary: Object.freeze({
        totalProducts: snapshot.products.length,
        totalServices: snapshot.services.length,
        publishedServices,
        draftServices: snapshot.services.length - publishedServices,
        totalPricingPlans: snapshot.pricingPlans.length,
        publishedPricingPlans,
        totalSiteContents: snapshot.siteContents.length,
      }),
    });
  }
}
