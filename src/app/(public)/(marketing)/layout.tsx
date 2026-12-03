import type * as React from "react";
import { getAppLoggerService } from "@/core/services/app-logger-service";
import { GetPublicCatalogUseCase } from "@/modules/catalog/application/use-cases/get-public-catalog-use-case";
import {
  type CatalogSnapshotDTO,
  toCatalogSnapshotDTO,
} from "@/modules/catalog/domain/catalog-snapshot";
import { resolveCatalogRepository } from "@/modules/catalog/infrastructure/catalog-repository-factory";
import { PromotionShell } from "@/sections/promotion/components/promotion-shell";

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

  return <PromotionShell initialCatalog={initialCatalog}>{children}</PromotionShell>;
}
