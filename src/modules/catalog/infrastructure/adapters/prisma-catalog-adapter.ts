import type { CatalogRepositoryPort } from "@/modules/catalog/application/ports/catalog-repository-port";
import type { CatalogSnapshot } from "@/modules/catalog/domain/catalog-snapshot";
import {
  type BillingCycle,
  createPricingPlan,
  type PricingPlan,
} from "@/modules/catalog/domain/pricing-plan";
import {
  createProductOverview,
  type ProductOverview,
} from "@/modules/catalog/domain/product-overview";
import type { PublicationStatus } from "@/modules/catalog/domain/publication-status";
import {
  createSchoolService,
  type SchoolService,
  type SchoolServiceCategory,
} from "@/modules/catalog/domain/school-service";
import {
  createSiteContentBlock,
  type SiteContentBlock,
  type SiteContentBlockId,
  type SiteContentPageKey,
} from "@/modules/catalog/domain/site-content";

export interface PrismaProductRow {
  readonly id: string;
  readonly title: string;
  readonly tagline: string;
  readonly summary: string;
  readonly iconKey: string;
  readonly highlights: string[];
  readonly status: PublicationStatus;
  readonly updatedAt: Date;
}

export interface PrismaServiceRow {
  readonly id: string;
  readonly name: string;
  readonly category: SchoolServiceCategory;
  readonly shortDescription: string;
  readonly estimatedDuration: string;
  readonly priceAmount: number;
  readonly currency: string;
  readonly status: PublicationStatus;
  readonly updatedAt: Date;
}

export interface PrismaPricingRow {
  readonly id: string;
  readonly name: string;
  readonly schoolTarget: string;
  readonly description: string;
  readonly priceAmount: number;
  readonly currency: string;
  readonly billingCycle: BillingCycle;
  readonly features: string[];
  readonly isPopular: boolean;
  readonly status: PublicationStatus;
  readonly updatedAt: Date;
}

export interface PrismaSiteContentRow {
  readonly id: string;
  readonly pageKey: string;
  readonly badge: string;
  readonly heading: string;
  readonly bodyRichText: string;
  readonly primaryCtaLabel: string;
  readonly secondaryCtaLabel: string;
  readonly highlights: string[];
  readonly updatedAt: Date;
}

export interface CatalogPrismaClient {
  productOverviewRecord: {
    findMany(args: { orderBy: { createdAt: "asc" } }): Promise<PrismaProductRow[]>;
    findUnique(args: { where: { id: string } }): Promise<PrismaProductRow | null>;
    upsert(args: {
      where: { id: string };
      create: {
        id: string;
        title: string;
        tagline: string;
        summary: string;
        iconKey: string;
        highlights: string[];
        status: PublicationStatus;
      };
      update: {
        title: string;
        tagline: string;
        summary: string;
        iconKey: string;
        highlights: string[];
        status: PublicationStatus;
      };
    }): Promise<PrismaProductRow>;
    deleteMany(args: { where: { id: string } }): Promise<{ count: number }>;
  };
  schoolServiceRecord: {
    findMany(args: { orderBy: { createdAt: "asc" } }): Promise<PrismaServiceRow[]>;
    findUnique(args: { where: { id: string } }): Promise<PrismaServiceRow | null>;
    upsert(args: {
      where: { id: string };
      create: {
        id: string;
        name: string;
        category: SchoolServiceCategory;
        shortDescription: string;
        estimatedDuration: string;
        priceAmount: number;
        currency: string;
        status: PublicationStatus;
      };
      update: {
        name: string;
        category: SchoolServiceCategory;
        shortDescription: string;
        estimatedDuration: string;
        priceAmount: number;
        currency: string;
        status: PublicationStatus;
      };
    }): Promise<PrismaServiceRow>;
    deleteMany(args: { where: { id: string } }): Promise<{ count: number }>;
  };
  pricingPlanRecord: {
    findMany(args: { orderBy: { createdAt: "asc" } }): Promise<PrismaPricingRow[]>;
    findUnique(args: { where: { id: string } }): Promise<PrismaPricingRow | null>;
    upsert(args: {
      where: { id: string };
      create: {
        id: string;
        name: string;
        schoolTarget: string;
        description: string;
        priceAmount: number;
        currency: string;
        billingCycle: BillingCycle;
        features: string[];
        isPopular: boolean;
        status: PublicationStatus;
      };
      update: {
        name: string;
        schoolTarget: string;
        description: string;
        priceAmount: number;
        currency: string;
        billingCycle: BillingCycle;
        features: string[];
        isPopular: boolean;
        status: PublicationStatus;
      };
    }): Promise<PrismaPricingRow>;
    deleteMany(args: { where: { id: string } }): Promise<{ count: number }>;
  };
  siteContentRecord: {
    findMany(args: { orderBy: { createdAt: "asc" } }): Promise<PrismaSiteContentRow[]>;
    findUnique(args: { where: { id: string } }): Promise<PrismaSiteContentRow | null>;
    upsert(args: {
      where: { id: string };
      create: {
        id: string;
        pageKey: string;
        badge: string;
        heading: string;
        bodyRichText: string;
        primaryCtaLabel: string;
        secondaryCtaLabel: string;
        highlights: string[];
      };
      update: {
        pageKey: string;
        badge: string;
        heading: string;
        bodyRichText: string;
        primaryCtaLabel: string;
        secondaryCtaLabel: string;
        highlights: string[];
      };
    }): Promise<PrismaSiteContentRow>;
  };
}

function mapProductRow(row: PrismaProductRow): ProductOverview {
  return createProductOverview({
    id: row.id,
    title: row.title,
    tagline: row.tagline,
    summary: row.summary,
    iconKey: row.iconKey,
    highlights: row.highlights,
    status: row.status,
    updatedAt: row.updatedAt.toISOString(),
  });
}

function mapServiceRow(row: PrismaServiceRow): SchoolService {
  return createSchoolService({
    id: row.id,
    name: row.name,
    category: row.category,
    shortDescription: row.shortDescription,
    estimatedDuration: row.estimatedDuration,
    price: row.priceAmount,
    currency: row.currency,
    status: row.status,
    updatedAt: row.updatedAt.toISOString(),
  });
}

function mapPricingRow(row: PrismaPricingRow): PricingPlan {
  return createPricingPlan({
    id: row.id,
    name: row.name,
    schoolTarget: row.schoolTarget,
    description: row.description,
    price: row.priceAmount,
    currency: row.currency,
    billingCycle: row.billingCycle,
    features: row.features,
    isPopular: row.isPopular,
    status: row.status,
    updatedAt: row.updatedAt.toISOString(),
  });
}

function mapSiteContentRow(row: PrismaSiteContentRow): SiteContentBlock {
  return createSiteContentBlock({
    id: row.id as SiteContentBlockId,
    pageKey: row.pageKey as SiteContentPageKey,
    badge: row.badge,
    heading: row.heading,
    bodyRichText: row.bodyRichText,
    primaryCtaLabel: row.primaryCtaLabel,
    secondaryCtaLabel: row.secondaryCtaLabel,
    highlights: row.highlights,
    updatedAt: row.updatedAt.toISOString(),
  });
}

/**
 * Secondary PostgreSQL Adapter backed by Prisma 7 (@prisma/adapter-pg).
 * Uses strictly parameterized Prisma Client calls and explicit field allowlists
 * to prevent SQL injection and mass assignment (ISO 27001 A.8.28 / OWASP A03).
 */
export class PrismaCatalogAdapter implements CatalogRepositoryPort {
  constructor(private readonly prisma: CatalogPrismaClient) {}

  public async getSnapshot(): Promise<CatalogSnapshot> {
    const [productRows, serviceRows, pricingRows, contentRows] = await Promise.all([
      this.prisma.productOverviewRecord.findMany({ orderBy: { createdAt: "asc" } }),
      this.prisma.schoolServiceRecord.findMany({ orderBy: { createdAt: "asc" } }),
      this.prisma.pricingPlanRecord.findMany({ orderBy: { createdAt: "asc" } }),
      this.prisma.siteContentRecord.findMany({ orderBy: { createdAt: "asc" } }),
    ]);

    return Object.freeze({
      products: Object.freeze(productRows.map(mapProductRow)),
      services: Object.freeze(serviceRows.map(mapServiceRow)),
      pricingPlans: Object.freeze(pricingRows.map(mapPricingRow)),
      siteContents: Object.freeze(contentRows.map(mapSiteContentRow)),
    });
  }

  public async findProductById(id: string): Promise<ProductOverview | null> {
    const row = await this.prisma.productOverviewRecord.findUnique({ where: { id } });
    return row ? mapProductRow(row) : null;
  }

  public async saveProduct(product: ProductOverview): Promise<ProductOverview> {
    const row = await this.prisma.productOverviewRecord.upsert({
      where: { id: product.id },
      create: {
        id: product.id,
        title: product.title,
        tagline: product.tagline,
        summary: product.summary,
        iconKey: product.iconKey,
        highlights: [...product.highlights],
        status: product.status,
      },
      update: {
        title: product.title,
        tagline: product.tagline,
        summary: product.summary,
        iconKey: product.iconKey,
        highlights: [...product.highlights],
        status: product.status,
      },
    });
    return mapProductRow(row);
  }

  public async deleteProduct(id: string): Promise<boolean> {
    const result = await this.prisma.productOverviewRecord.deleteMany({ where: { id } });
    return result.count > 0;
  }

  public async findServiceById(id: string): Promise<SchoolService | null> {
    const row = await this.prisma.schoolServiceRecord.findUnique({ where: { id } });
    return row ? mapServiceRow(row) : null;
  }

  public async saveService(service: SchoolService): Promise<SchoolService> {
    const row = await this.prisma.schoolServiceRecord.upsert({
      where: { id: service.id },
      create: {
        id: service.id,
        name: service.name,
        category: service.category,
        shortDescription: service.shortDescription,
        estimatedDuration: service.estimatedDuration,
        priceAmount: service.price.amount,
        currency: service.price.currency,
        status: service.status,
      },
      update: {
        name: service.name,
        category: service.category,
        shortDescription: service.shortDescription,
        estimatedDuration: service.estimatedDuration,
        priceAmount: service.price.amount,
        currency: service.price.currency,
        status: service.status,
      },
    });
    return mapServiceRow(row);
  }

  public async deleteService(id: string): Promise<boolean> {
    const result = await this.prisma.schoolServiceRecord.deleteMany({ where: { id } });
    return result.count > 0;
  }

  public async findPricingPlanById(id: string): Promise<PricingPlan | null> {
    const row = await this.prisma.pricingPlanRecord.findUnique({ where: { id } });
    return row ? mapPricingRow(row) : null;
  }

  public async savePricingPlan(plan: PricingPlan): Promise<PricingPlan> {
    const row = await this.prisma.pricingPlanRecord.upsert({
      where: { id: plan.id },
      create: {
        id: plan.id,
        name: plan.name,
        schoolTarget: plan.schoolTarget,
        description: plan.description,
        priceAmount: plan.price.amount,
        currency: plan.price.currency,
        billingCycle: plan.billingCycle,
        features: [...plan.features],
        isPopular: plan.isPopular,
        status: plan.status,
      },
      update: {
        name: plan.name,
        schoolTarget: plan.schoolTarget,
        description: plan.description,
        priceAmount: plan.price.amount,
        currency: plan.price.currency,
        billingCycle: plan.billingCycle,
        features: [...plan.features],
        isPopular: plan.isPopular,
        status: plan.status,
      },
    });
    return mapPricingRow(row);
  }

  public async deletePricingPlan(id: string): Promise<boolean> {
    const result = await this.prisma.pricingPlanRecord.deleteMany({ where: { id } });
    return result.count > 0;
  }

  public async findSiteContentById(id: SiteContentBlockId): Promise<SiteContentBlock | null> {
    const row = await this.prisma.siteContentRecord.findUnique({ where: { id } });
    return row ? mapSiteContentRow(row) : null;
  }

  public async saveSiteContent(content: SiteContentBlock): Promise<SiteContentBlock> {
    const row = await this.prisma.siteContentRecord.upsert({
      where: { id: content.id },
      create: {
        id: content.id,
        pageKey: content.pageKey,
        badge: content.badge,
        heading: content.heading,
        bodyRichText: content.bodyRichText,
        primaryCtaLabel: content.primaryCtaLabel,
        secondaryCtaLabel: content.secondaryCtaLabel,
        highlights: [...content.highlights],
      },
      update: {
        pageKey: content.pageKey,
        badge: content.badge,
        heading: content.heading,
        bodyRichText: content.bodyRichText,
        primaryCtaLabel: content.primaryCtaLabel,
        secondaryCtaLabel: content.secondaryCtaLabel,
        highlights: [...content.highlights],
      },
    });
    return mapSiteContentRow(row);
  }
}
