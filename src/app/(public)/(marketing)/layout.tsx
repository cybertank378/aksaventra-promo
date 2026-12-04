import type * as React from "react";
import { getAppLoggerService } from "@/core/services/app-logger-service";
import { GetPublicCatalogUseCase } from "@/modules/catalog/application/usecases/GetPublicCatalogUseCase";
import type { CatalogSnapshotDTO } from "@/modules/catalog/domain/dto/CatalogResponseDTO";
import { toCatalogSnapshotDTO } from "@/modules/catalog/domain/mappers/CatalogMapper";
import { resolveCatalogRepository } from "@/modules/catalog/infrastructure/repo/CatalogRepository";
import { PromotionShellSection } from "@/sections/promotion/pages/PromotionShellSection";

export const dynamic = "force-dynamic";

interface MarketingLayoutProps {
  readonly children: React.ReactNode;
}

export default async function MarketingLayout({ children }: MarketingLayoutProps) {
  let initialCatalog: CatalogSnapshotDTO | undefined;

  try {
    const useCase = new GetPublicCatalogUseCase(resolveCatalogRepository());
    const snapshot = await useCase.execute();
    initialCatalog = toCatalogSnapshotDTO(snapshot);
  } catch {
    getAppLoggerService().error({
      type: "SSR_PUBLIC_CATALOG_LOAD_FAILED",
      route: "/(public)/(marketing)",
      message: "Gagal memuat snapshot katalog publik saat SSR; menyerahkan ke error state klien.",
    });
  }

  return <PromotionShellSection initialCatalog={initialCatalog}>{children}</PromotionShellSection>;
}
