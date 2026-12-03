import type { CatalogRepositoryPort } from "@/modules/catalog/application/ports/catalog-repository-port";
import type { CatalogSnapshot } from "@/modules/catalog/domain/catalog-snapshot";
import type { PricingPlan } from "@/modules/catalog/domain/pricing-plan";
import type { ProductOverview } from "@/modules/catalog/domain/product-overview";
import type { SchoolService } from "@/modules/catalog/domain/school-service";
import type { SiteContentBlock, SiteContentBlockId } from "@/modules/catalog/domain/site-content";
import { createInitialCatalogSeed } from "@/modules/catalog/infrastructure/seed/catalog-seed-data";

export class InMemoryCatalogAdapter implements CatalogRepositoryPort {
  private readonly products: Map<string, ProductOverview>;
  private readonly services: Map<string, SchoolService>;
  private readonly pricingPlans: Map<string, PricingPlan>;
  private readonly siteContents: Map<SiteContentBlockId, SiteContentBlock>;

  constructor(initialSeed: CatalogSnapshot = createInitialCatalogSeed()) {
    this.products = new Map(initialSeed.products.map((item) => [item.id, item]));
    this.services = new Map(initialSeed.services.map((item) => [item.id, item]));
    this.pricingPlans = new Map(initialSeed.pricingPlans.map((item) => [item.id, item]));
    this.siteContents = new Map(initialSeed.siteContents.map((item) => [item.id, item]));
  }

  public async getSnapshot(): Promise<CatalogSnapshot> {
    return Object.freeze({
      products: Object.freeze(Array.from(this.products.values())),
      services: Object.freeze(Array.from(this.services.values())),
      pricingPlans: Object.freeze(Array.from(this.pricingPlans.values())),
      siteContents: Object.freeze(Array.from(this.siteContents.values())),
    });
  }

  public async findProductById(id: string): Promise<ProductOverview | null> {
    return this.products.get(id) ?? null;
  }

  public async saveProduct(product: ProductOverview): Promise<ProductOverview> {
    this.products.set(product.id, product);
    return product;
  }

  public async deleteProduct(id: string): Promise<boolean> {
    return this.products.delete(id);
  }

  public async findServiceById(id: string): Promise<SchoolService | null> {
    return this.services.get(id) ?? null;
  }

  public async saveService(service: SchoolService): Promise<SchoolService> {
    this.services.set(service.id, service);
    return service;
  }

  public async deleteService(id: string): Promise<boolean> {
    return this.services.delete(id);
  }

  public async findPricingPlanById(id: string): Promise<PricingPlan | null> {
    return this.pricingPlans.get(id) ?? null;
  }

  public async savePricingPlan(plan: PricingPlan): Promise<PricingPlan> {
    this.pricingPlans.set(plan.id, plan);
    return plan;
  }

  public async deletePricingPlan(id: string): Promise<boolean> {
    return this.pricingPlans.delete(id);
  }

  public async findSiteContentById(id: SiteContentBlockId): Promise<SiteContentBlock | null> {
    return this.siteContents.get(id) ?? null;
  }

  public async saveSiteContent(content: SiteContentBlock): Promise<SiteContentBlock> {
    this.siteContents.set(content.id, content);
    return content;
  }
}

const CATALOG_REPO_SYMBOL = Symbol.for("aksaventra.catalog.repository");

interface GlobalWithCatalogRepo {
  [CATALOG_REPO_SYMBOL]?: InMemoryCatalogAdapter;
}

export function getServerCatalogRepository(): InMemoryCatalogAdapter {
  const globalContainer = globalThis as GlobalWithCatalogRepo;
  if (!globalContainer[CATALOG_REPO_SYMBOL]) {
    globalContainer[CATALOG_REPO_SYMBOL] = new InMemoryCatalogAdapter();
  }
  return globalContainer[CATALOG_REPO_SYMBOL];
}

export function resetServerCatalogRepository(
  seed: CatalogSnapshot = createInitialCatalogSeed(),
): InMemoryCatalogAdapter {
  const globalContainer = globalThis as GlobalWithCatalogRepo;
  const freshAdapter = new InMemoryCatalogAdapter(seed);
  globalContainer[CATALOG_REPO_SYMBOL] = freshAdapter;
  return freshAdapter;
}
