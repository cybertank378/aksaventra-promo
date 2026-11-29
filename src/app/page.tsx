import { GetPublicCatalogUseCase } from "@/modules/catalog/application/use-cases/get-public-catalog-use-case";
import { toCatalogSnapshotDTO } from "@/modules/catalog/domain/catalog-snapshot";
import { resolveCatalogRepository } from "@/modules/catalog/infrastructure/catalog-repository-factory";
import { PromotionLandingSection } from "@/sections/promotion/components/promotion-landing-section";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const useCase = new GetPublicCatalogUseCase(resolveCatalogRepository());
  const snapshot = await useCase.execute();
  const initialCatalog = toCatalogSnapshotDTO(snapshot);

  return <PromotionLandingSection initialCatalog={initialCatalog} />;
}
