import { getAppConfig } from "@/core/config/app-config";
import { getBrowserStorageService } from "@/core/storage/browser-storage-service";
import type { CatalogRepositoryPort } from "@/modules/catalog/application/ports/catalog-repository-port";
import {
  type CatalogSnapshot,
  type CatalogSnapshotDTO,
  fromCatalogSnapshotDTO,
  toCatalogSnapshotDTO,
} from "@/modules/catalog/domain/catalog-snapshot";
import type { PricingPlan } from "@/modules/catalog/domain/pricing-plan";
import type { ProductOverview } from "@/modules/catalog/domain/product-overview";
import type { SchoolService } from "@/modules/catalog/domain/school-service";
import type { SiteContentBlock, SiteContentBlockId } from "@/modules/catalog/domain/site-content";
import { createInitialCatalogSeed } from "@/modules/catalog/infrastructure/seed/catalog-seed-data";

export const CATALOG_LOCAL_STORAGE_KEY = getAppConfig().storageKeys.catalog;

function isCatalogSnapshotDTO(value: unknown): value is CatalogSnapshotDTO {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    Array.isArray(candidate.products) &&
    Array.isArray(candidate.services) &&
    Array.isArray(candidate.pricingPlans)
  );
}

export class LocalStorageCatalogAdapter implements CatalogRepositoryPort {
  private readonly storageKey: string;
  private fallbackSnapshot: CatalogSnapshot;

  constructor(
    storageKey = CATALOG_LOCAL_STORAGE_KEY,
    initialSeed: CatalogSnapshot = createInitialCatalogSeed(),
  ) {
    this.storageKey = storageKey;
    this.fallbackSnapshot = initialSeed;
  }

  private readSnapshot(): CatalogSnapshot {
    const storage = getBrowserStorageService();
    if (!storage.isAvailable()) {
      return this.fallbackSnapshot;
    }

    const parsed = storage.getJson<CatalogSnapshotDTO>(this.storageKey, isCatalogSnapshotDTO);
    if (!parsed) {
      this.writeSnapshot(this.fallbackSnapshot);
      return this.fallbackSnapshot;
    }

    try {
      const hydrated = fromCatalogSnapshotDTO(parsed);
      const merged: CatalogSnapshot =
        hydrated.siteContents.length > 0
          ? hydrated
          : Object.freeze({
              ...hydrated,
              siteContents: this.fallbackSnapshot.siteContents,
            });
      this.fallbackSnapshot = merged;
      return merged;
    } catch {
      this.writeSnapshot(this.fallbackSnapshot);
      return this.fallbackSnapshot;
    }
  }

  private writeSnapshot(snapshot: CatalogSnapshot): void {
    this.fallbackSnapshot = snapshot;
    getBrowserStorageService().setJson(this.storageKey, toCatalogSnapshotDTO(snapshot));
  }

  public async getSnapshot(): Promise<CatalogSnapshot> {
    return this.readSnapshot();
  }

  public async findProductById(id: string): Promise<ProductOverview | null> {
    const snapshot = this.readSnapshot();
    return snapshot.products.find((item) => item.id === id) ?? null;
  }

  public async saveProduct(product: ProductOverview): Promise<ProductOverview> {
    const snapshot = this.readSnapshot();
    const exists = snapshot.products.some((item) => item.id === product.id);
    const nextProducts = exists
      ? snapshot.products.map((item) => (item.id === product.id ? product : item))
      : [...snapshot.products, product];

    this.writeSnapshot({
      ...snapshot,
      products: Object.freeze(nextProducts),
    });
    return product;
  }

  public async deleteProduct(id: string): Promise<boolean> {
    const snapshot = this.readSnapshot();
    const nextProducts = snapshot.products.filter((item) => item.id !== id);
    if (nextProducts.length === snapshot.products.length) {
      return false;
    }
    this.writeSnapshot({
      ...snapshot,
      products: Object.freeze(nextProducts),
    });
    return true;
  }

  public async findServiceById(id: string): Promise<SchoolService | null> {
    const snapshot = this.readSnapshot();
    return snapshot.services.find((item) => item.id === id) ?? null;
  }

  public async saveService(service: SchoolService): Promise<SchoolService> {
    const snapshot = this.readSnapshot();
    const exists = snapshot.services.some((item) => item.id === service.id);
    const nextServices = exists
      ? snapshot.services.map((item) => (item.id === service.id ? service : item))
      : [...snapshot.services, service];

    this.writeSnapshot({
      ...snapshot,
      services: Object.freeze(nextServices),
    });
    return service;
  }

  public async deleteService(id: string): Promise<boolean> {
    const snapshot = this.readSnapshot();
    const nextServices = snapshot.services.filter((item) => item.id !== id);
    if (nextServices.length === snapshot.services.length) {
      return false;
    }
    this.writeSnapshot({
      ...snapshot,
      services: Object.freeze(nextServices),
    });
    return true;
  }

  public async findPricingPlanById(id: string): Promise<PricingPlan | null> {
    const snapshot = this.readSnapshot();
    return snapshot.pricingPlans.find((item) => item.id === id) ?? null;
  }

  public async savePricingPlan(plan: PricingPlan): Promise<PricingPlan> {
    const snapshot = this.readSnapshot();
    const exists = snapshot.pricingPlans.some((item) => item.id === plan.id);
    const nextPlans = exists
      ? snapshot.pricingPlans.map((item) => (item.id === plan.id ? plan : item))
      : [...snapshot.pricingPlans, plan];

    this.writeSnapshot({
      ...snapshot,
      pricingPlans: Object.freeze(nextPlans),
    });
    return plan;
  }

  public async deletePricingPlan(id: string): Promise<boolean> {
    const snapshot = this.readSnapshot();
    const nextPlans = snapshot.pricingPlans.filter((item) => item.id !== id);
    if (nextPlans.length === snapshot.pricingPlans.length) {
      return false;
    }
    this.writeSnapshot({
      ...snapshot,
      pricingPlans: Object.freeze(nextPlans),
    });
    return true;
  }

  public async findSiteContentById(id: SiteContentBlockId): Promise<SiteContentBlock | null> {
    const snapshot = this.readSnapshot();
    return snapshot.siteContents.find((item) => item.id === id) ?? null;
  }

  public async saveSiteContent(content: SiteContentBlock): Promise<SiteContentBlock> {
    const snapshot = this.readSnapshot();
    const exists = snapshot.siteContents.some((item) => item.id === content.id);
    const nextContents = exists
      ? snapshot.siteContents.map((item) => (item.id === content.id ? content : item))
      : [...snapshot.siteContents, content];

    this.writeSnapshot({
      ...snapshot,
      siteContents: Object.freeze(nextContents),
    });
    return content;
  }
}
