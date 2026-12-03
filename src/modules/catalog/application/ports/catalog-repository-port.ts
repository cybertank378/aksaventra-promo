import type { CatalogSnapshot } from "@/modules/catalog/domain/catalog-snapshot";
import type { PricingPlan } from "@/modules/catalog/domain/pricing-plan";
import type { ProductOverview } from "@/modules/catalog/domain/product-overview";
import type { SchoolService } from "@/modules/catalog/domain/school-service";
import type { SiteContentBlock, SiteContentBlockId } from "@/modules/catalog/domain/site-content";

export interface CatalogRepositoryPort {
  getSnapshot(): Promise<CatalogSnapshot>;
  findProductById(id: string): Promise<ProductOverview | null>;
  saveProduct(product: ProductOverview): Promise<ProductOverview>;
  deleteProduct(id: string): Promise<boolean>;
  findServiceById(id: string): Promise<SchoolService | null>;
  saveService(service: SchoolService): Promise<SchoolService>;
  deleteService(id: string): Promise<boolean>;
  findPricingPlanById(id: string): Promise<PricingPlan | null>;
  savePricingPlan(plan: PricingPlan): Promise<PricingPlan>;
  deletePricingPlan(id: string): Promise<boolean>;
  findSiteContentById(id: SiteContentBlockId): Promise<SiteContentBlock | null>;
  saveSiteContent(content: SiteContentBlock): Promise<SiteContentBlock>;
}
