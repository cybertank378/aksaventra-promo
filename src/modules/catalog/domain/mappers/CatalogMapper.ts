import type {
  CatalogSnapshotDTO,
  PricingPlanDTO,
  ProductOverviewDTO,
  SchoolServiceDTO,
  SiteContentBlockDTO,
} from "@/modules/catalog/domain/dto/CatalogResponseDTO";
import {
  type CatalogSnapshot,
  createPricingPlan,
  createProductOverview,
  createSchoolService,
  createSiteContentBlock,
  type PricingPlan,
  type ProductOverview,
  type SchoolService,
  type SiteContentBlock,
} from "@/modules/catalog/domain/entities/CatalogEntity";
import type { CurrencyCode } from "@/modules/catalog/domain/value-objects/Money";

export function toProductOverviewDTO(entity: ProductOverview): ProductOverviewDTO {
  return {
    id: entity.id,
    title: entity.title,
    tagline: entity.tagline,
    summary: entity.summary,
    iconKey: entity.iconKey,
    highlights: [...entity.highlights],
    status: entity.status,
    updatedAt: entity.updatedAt,
  };
}

export function toSchoolServiceDTO(entity: SchoolService): SchoolServiceDTO {
  return {
    id: entity.id,
    name: entity.name,
    category: entity.category,
    shortDescription: entity.shortDescription,
    estimatedDuration: entity.estimatedDuration,
    price: entity.price.toDTO(),
    status: entity.status,
    updatedAt: entity.updatedAt,
  };
}

export function toPricingPlanDTO(entity: PricingPlan): PricingPlanDTO {
  return {
    id: entity.id,
    name: entity.name,
    schoolTarget: entity.schoolTarget,
    description: entity.description,
    price: entity.price.toDTO(),
    billingCycle: entity.billingCycle,
    features: [...entity.features],
    isPopular: entity.isPopular,
    status: entity.status,
    updatedAt: entity.updatedAt,
  };
}

export function toSiteContentBlockDTO(entity: SiteContentBlock): SiteContentBlockDTO {
  return {
    id: entity.id,
    pageKey: entity.pageKey,
    badge: entity.badge,
    heading: entity.heading,
    bodyRichText: entity.bodyRichText,
    primaryCtaLabel: entity.primaryCtaLabel,
    secondaryCtaLabel: entity.secondaryCtaLabel,
    highlights: [...entity.highlights],
    updatedAt: entity.updatedAt,
  };
}

export function toCatalogSnapshotDTO(snapshot: CatalogSnapshot): CatalogSnapshotDTO {
  return {
    products: snapshot.products.map(toProductOverviewDTO),
    services: snapshot.services.map(toSchoolServiceDTO),
    pricingPlans: snapshot.pricingPlans.map(toPricingPlanDTO),
    siteContents: snapshot.siteContents.map(toSiteContentBlockDTO),
  };
}

export function fromSchoolServiceDTO(dto: {
  id: string;
  name: string;
  category: string;
  shortDescription: string;
  estimatedDuration: string;
  price: { amount: number; currency: CurrencyCode | string };
  status: string;
  updatedAt?: string;
}): SchoolService {
  return createSchoolService({
    id: dto.id,
    name: dto.name,
    category: dto.category,
    shortDescription: dto.shortDescription,
    estimatedDuration: dto.estimatedDuration,
    price: dto.price.amount,
    currency: dto.price.currency,
    status: dto.status,
    updatedAt: dto.updatedAt,
  });
}

export function fromPricingPlanDTO(dto: {
  id: string;
  name: string;
  schoolTarget: string;
  description: string;
  price: { amount: number; currency: CurrencyCode | string };
  billingCycle: string;
  features: readonly string[];
  isPopular: boolean;
  status: string;
  updatedAt?: string;
}): PricingPlan {
  return createPricingPlan({
    id: dto.id,
    name: dto.name,
    schoolTarget: dto.schoolTarget,
    description: dto.description,
    price: dto.price.amount,
    currency: dto.price.currency,
    billingCycle: dto.billingCycle,
    features: dto.features,
    isPopular: dto.isPopular,
    status: dto.status,
    updatedAt: dto.updatedAt,
  });
}

export function fromSiteContentBlockDTO(dto: SiteContentBlockDTO): SiteContentBlock {
  return createSiteContentBlock({
    id: dto.id,
    pageKey: dto.pageKey,
    badge: dto.badge,
    heading: dto.heading,
    bodyRichText: dto.bodyRichText,
    primaryCtaLabel: dto.primaryCtaLabel,
    secondaryCtaLabel: dto.secondaryCtaLabel,
    highlights: dto.highlights,
    updatedAt: dto.updatedAt,
  });
}

export function fromCatalogSnapshotDTO(dto: CatalogSnapshotDTO): CatalogSnapshot {
  return Object.freeze({
    products: Object.freeze(dto.products.map((item) => createProductOverview(item))),
    services: Object.freeze(dto.services.map((item) => fromSchoolServiceDTO(item))),
    pricingPlans: Object.freeze(dto.pricingPlans.map((item) => fromPricingPlanDTO(item))),
    siteContents: Object.freeze(
      (dto.siteContents ?? []).map((item) => fromSiteContentBlockDTO(item)),
    ),
  });
}
