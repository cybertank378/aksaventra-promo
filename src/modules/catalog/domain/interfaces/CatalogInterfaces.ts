import type {
  CatalogSnapshot,
  PricingPlan,
  ProductOverview,
  SchoolService,
  SiteContentBlock,
} from "@/modules/catalog/domain/entities/CatalogEntity";
import type {
  CatalogItemKind,
  PublicationStatus,
  SiteContentBlockId,
} from "@/modules/catalog/domain/value-objects/CatalogCode";

export type CatalogAuditAction = "CREATE" | "UPDATE" | "DELETE";

export interface CatalogAuditEvent {
  readonly action: CatalogAuditAction;
  readonly resourceKind: CatalogItemKind;
  readonly resourceId: string;
  readonly actorRole: string;
  readonly previousStatus?: PublicationStatus;
  readonly nextStatus?: PublicationStatus;
  readonly timestamp: string;
}

export interface AuditLoggerPort {
  record(event: CatalogAuditEvent): Promise<void> | void;
}

export interface ReadableAuditLoggerPort extends AuditLoggerPort {
  getRecentEntries(
    limit?: number,
  ): Promise<readonly CatalogAuditEvent[]> | readonly CatalogAuditEvent[];
}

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
