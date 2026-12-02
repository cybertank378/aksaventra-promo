import { getAppLoggerService } from "@/core/services/app-logger-service";
import { GetPublicCatalogUseCase } from "@/modules/catalog/application/use-cases/get-public-catalog-use-case";
import {
  type CatalogSnapshotDTO,
  toCatalogSnapshotDTO,
} from "@/modules/catalog/domain/catalog-snapshot";
import { resolveCatalogRepository } from "@/modules/catalog/infrastructure/catalog-repository-factory";
import { PromotionLandingSection } from "@/sections/promotion/components/promotion-landing-section";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let initialCatalog: CatalogSnapshotDTO | undefined;

  try {
    const useCase = new GetPublicCatalogUseCase(resolveCatalogRepository());
    const snapshot = await useCase.execute();
    initialCatalog = toCatalogSnapshotDTO(snapshot);
  } catch {
    getAppLoggerService().error({
      type: "SSR_PUBLIC_CATALOG_LOAD_FAILED",
      route: "/",
      message: "Gagal memuat snapshot katalog publik saat SSR; menyerahkan ke error state klien.",
    });
  }

  return <PromotionLandingSection initialCatalog={initialCatalog} />;
}
