import type {
  BillingCycle,
  ProductIconKey,
  PublicationStatus,
  SchoolServiceCategory,
  SiteContentBlockId,
} from "@/modules/catalog/domain/value-objects/CatalogCode";
import type { CurrencyCode } from "@/modules/catalog/domain/value-objects/Money";

export interface CreateProductRequestDTO {
  readonly kind: "product";
  readonly id?: string;
  readonly title: string;
  readonly tagline: string;
  readonly summary: string;
  readonly iconKey: ProductIconKey;
  readonly highlights: readonly string[];
  readonly status?: PublicationStatus;
}

export interface CreateServiceRequestDTO {
  readonly kind: "service";
  readonly id?: string;
  readonly name: string;
  readonly category: SchoolServiceCategory;
  readonly shortDescription: string;
  readonly estimatedDuration: string;
  readonly priceAmount: number;
  readonly currency?: CurrencyCode;
  readonly status?: PublicationStatus;
}

export interface CreatePricingRequestDTO {
  readonly kind: "pricing";
  readonly id?: string;
  readonly name: string;
  readonly schoolTarget: string;
  readonly description: string;
  readonly priceAmount: number;
  readonly currency?: CurrencyCode;
  readonly billingCycle: BillingCycle;
  readonly features: readonly string[];
  readonly isPopular?: boolean;
  readonly status?: PublicationStatus;
}

export interface UpdateSiteContentRequestDTO {
  readonly kind: "content";
  readonly id: SiteContentBlockId;
  readonly badge?: string;
  readonly heading?: string;
  readonly bodyRichText?: string;
  readonly primaryCtaLabel?: string;
  readonly secondaryCtaLabel?: string;
  readonly highlights?: readonly string[];
}
