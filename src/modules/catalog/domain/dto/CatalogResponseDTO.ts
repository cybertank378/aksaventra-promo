import type {
  BillingCycle,
  ProductIconKey,
  PublicationStatus,
  SchoolServiceCategory,
  SiteContentBlockId,
  SiteContentPageKey,
} from "@/modules/catalog/domain/value-objects/CatalogCode";
import type { MoneyDTO } from "@/modules/catalog/domain/value-objects/Money";

export interface ProductOverviewDTO {
  readonly id: string;
  readonly title: string;
  readonly tagline: string;
  readonly summary: string;
  readonly iconKey: ProductIconKey;
  readonly highlights: readonly string[];
  readonly status: PublicationStatus;
  readonly updatedAt: string;
}

export interface SchoolServiceDTO {
  readonly id: string;
  readonly name: string;
  readonly category: SchoolServiceCategory;
  readonly shortDescription: string;
  readonly estimatedDuration: string;
  readonly price: MoneyDTO;
  readonly status: PublicationStatus;
  readonly updatedAt: string;
}

export interface PricingPlanDTO {
  readonly id: string;
  readonly name: string;
  readonly schoolTarget: string;
  readonly description: string;
  readonly price: MoneyDTO;
  readonly billingCycle: BillingCycle;
  readonly features: readonly string[];
  readonly isPopular: boolean;
  readonly status: PublicationStatus;
  readonly updatedAt: string;
}

export interface SiteContentBlockDTO {
  readonly id: SiteContentBlockId;
  readonly pageKey: SiteContentPageKey;
  readonly badge: string;
  readonly heading: string;
  readonly bodyRichText: string;
  readonly primaryCtaLabel: string;
  readonly secondaryCtaLabel: string;
  readonly highlights: readonly string[];
  readonly updatedAt: string;
}

export interface CatalogSnapshotDTO {
  readonly products: readonly ProductOverviewDTO[];
  readonly services: readonly SchoolServiceDTO[];
  readonly pricingPlans: readonly PricingPlanDTO[];
  readonly siteContents: readonly SiteContentBlockDTO[];
}

export interface AdminCatalogSummary {
  readonly totalProducts: number;
  readonly totalServices: number;
  readonly publishedServices: number;
  readonly draftServices: number;
  readonly totalPricingPlans: number;
  readonly publishedPricingPlans: number;
  readonly totalSiteContents: number;
}
