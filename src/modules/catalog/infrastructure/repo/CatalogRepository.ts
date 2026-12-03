import { getAppConfig } from "@/core/config/app-config";
import { getAppLoggerService } from "@/core/services/app-logger-service";
import { getPrismaService } from "@/core/services/prisma-service";
import { getBrowserStorageService } from "@/core/storage/browser-storage-service";
import type { CatalogSnapshotDTO } from "@/modules/catalog/domain/dto/CatalogResponseDTO";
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
import type {
  AuditLoggerPort,
  CatalogAuditAction,
  CatalogAuditEvent,
  CatalogRepositoryPort,
  ReadableAuditLoggerPort,
} from "@/modules/catalog/domain/interfaces/CatalogInterfaces";
import {
  fromCatalogSnapshotDTO,
  toCatalogSnapshotDTO,
} from "@/modules/catalog/domain/mappers/CatalogMapper";
import type {
  BillingCycle,
  CatalogItemKind,
  PublicationStatus,
  SchoolServiceCategory,
  SiteContentBlockId,
  SiteContentPageKey,
} from "@/modules/catalog/domain/value-objects/CatalogCode";
import { createInitialCatalogSeed } from "@/modules/catalog/infrastructure/repo/CatalogSeedData";

export const CATALOG_LOCAL_STORAGE_KEY = getAppConfig().storageKeys.catalog;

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

export class PrismaCatalogRepository implements CatalogRepositoryPort {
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

export class InMemoryCatalogRepository implements CatalogRepositoryPort {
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

export class LocalStorageCatalogRepository implements CatalogRepositoryPort {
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
    this.writeSnapshot({ ...snapshot, products: Object.freeze(nextProducts) });
    return product;
  }

  public async deleteProduct(id: string): Promise<boolean> {
    const snapshot = this.readSnapshot();
    const nextProducts = snapshot.products.filter((item) => item.id !== id);
    if (nextProducts.length === snapshot.products.length) {
      return false;
    }
    this.writeSnapshot({ ...snapshot, products: Object.freeze(nextProducts) });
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
    this.writeSnapshot({ ...snapshot, services: Object.freeze(nextServices) });
    return service;
  }

  public async deleteService(id: string): Promise<boolean> {
    const snapshot = this.readSnapshot();
    const nextServices = snapshot.services.filter((item) => item.id !== id);
    if (nextServices.length === snapshot.services.length) {
      return false;
    }
    this.writeSnapshot({ ...snapshot, services: Object.freeze(nextServices) });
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
    this.writeSnapshot({ ...snapshot, pricingPlans: Object.freeze(nextPlans) });
    return plan;
  }

  public async deletePricingPlan(id: string): Promise<boolean> {
    const snapshot = this.readSnapshot();
    const nextPlans = snapshot.pricingPlans.filter((item) => item.id !== id);
    if (nextPlans.length === snapshot.pricingPlans.length) {
      return false;
    }
    this.writeSnapshot({ ...snapshot, pricingPlans: Object.freeze(nextPlans) });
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
    this.writeSnapshot({ ...snapshot, siteContents: Object.freeze(nextContents) });
    return content;
  }
}

type PrismaItemKind = "PRODUCT" | "SERVICE" | "PRICING" | "CONTENT";

export interface PrismaAuditLogRow {
  readonly action: CatalogAuditAction;
  readonly resourceKind: PrismaItemKind;
  readonly resourceId: string;
  readonly actorRole: string;
  readonly previousStatus: PublicationStatus | null;
  readonly nextStatus: PublicationStatus | null;
  readonly createdAt: Date;
}

export interface AuditLogPrismaClient {
  catalogAuditLogRecord: {
    create(args: {
      data: {
        action: CatalogAuditAction;
        resourceKind: PrismaItemKind;
        resourceId: string;
        actorRole: string;
        previousStatus: PublicationStatus | null;
        nextStatus: PublicationStatus | null;
      };
    }): Promise<PrismaAuditLogRow>;
    findMany(args: { orderBy: { createdAt: "desc" }; take: number }): Promise<PrismaAuditLogRow[]>;
  };
}

function toPrismaKind(kind: CatalogItemKind): PrismaItemKind {
  if (kind === "product") {
    return "PRODUCT";
  }
  if (kind === "service") {
    return "SERVICE";
  }
  if (kind === "content") {
    return "CONTENT";
  }
  return "PRICING";
}

function fromPrismaKind(kind: PrismaItemKind): CatalogItemKind {
  if (kind === "PRODUCT") {
    return "product";
  }
  if (kind === "SERVICE") {
    return "service";
  }
  if (kind === "CONTENT") {
    return "content";
  }
  return "pricing";
}

export class PrismaAuditLogger implements AuditLoggerPort {
  constructor(private readonly prisma: AuditLogPrismaClient) {}

  public async record(event: CatalogAuditEvent): Promise<void> {
    await this.prisma.catalogAuditLogRecord.create({
      data: {
        action: event.action,
        resourceKind: toPrismaKind(event.resourceKind),
        resourceId: event.resourceId,
        actorRole: event.actorRole,
        previousStatus: event.previousStatus ?? null,
        nextStatus: event.nextStatus ?? null,
      },
    });
  }

  public async getRecentEntries(limit = 30): Promise<readonly CatalogAuditEvent[]> {
    const rows = await this.prisma.catalogAuditLogRecord.findMany({
      orderBy: { createdAt: "desc" },
      take: Math.min(Math.max(1, limit), 100),
    });

    return Object.freeze(
      rows.map((row) =>
        Object.freeze({
          action: row.action,
          resourceKind: fromPrismaKind(row.resourceKind),
          resourceId: row.resourceId,
          actorRole: row.actorRole,
          previousStatus: row.previousStatus ?? undefined,
          nextStatus: row.nextStatus ?? undefined,
          timestamp: row.createdAt.toISOString(),
        }),
      ),
    );
  }
}

const MAX_AUDIT_ENTRIES = 200;

export class StructuredAuditLogger implements AuditLoggerPort {
  private readonly entries: CatalogAuditEvent[] = [];

  public record(event: CatalogAuditEvent): void {
    const frozenEvent: CatalogAuditEvent = Object.freeze({
      action: event.action,
      resourceKind: event.resourceKind,
      resourceId: event.resourceId,
      actorRole: event.actorRole,
      previousStatus: event.previousStatus,
      nextStatus: event.nextStatus,
      timestamp: event.timestamp,
    });

    this.entries.unshift(frozenEvent);
    if (this.entries.length > MAX_AUDIT_ENTRIES) {
      this.entries.length = MAX_AUDIT_ENTRIES;
    }

    getAppLoggerService().info({
      type: "CMS_CATALOG_AUDIT",
      action: frozenEvent.action,
      resourceKind: frozenEvent.resourceKind,
      resourceId: frozenEvent.resourceId,
      actorRole: frozenEvent.actorRole,
      previousStatus: frozenEvent.previousStatus,
      nextStatus: frozenEvent.nextStatus,
    });
  }

  public getRecentEntries(limit = 50): readonly CatalogAuditEvent[] {
    return Object.freeze(this.entries.slice(0, Math.max(1, limit)));
  }

  public clear(): void {
    this.entries.length = 0;
  }
}

const RETRY_INTERVAL_MS = 30_000;
const CATALOG_DEV_FALLBACK_SYMBOL = Symbol.for("aksaventra.catalog.dev_fallback_state");

interface DevFallbackState {
  fallbackUntil: number;
  hasWarned: boolean;
}

interface GlobalWithCatalogFallbackState {
  [CATALOG_DEV_FALLBACK_SYMBOL]?: DevFallbackState;
}

function getFallbackState(): DevFallbackState {
  const globalContainer = globalThis as GlobalWithCatalogFallbackState;
  if (!globalContainer[CATALOG_DEV_FALLBACK_SYMBOL]) {
    globalContainer[CATALOG_DEV_FALLBACK_SYMBOL] = {
      fallbackUntil: 0,
      hasWarned: false,
    };
  }
  return globalContainer[CATALOG_DEV_FALLBACK_SYMBOL];
}

export class ResilientDevCatalogRepository implements CatalogRepositoryPort {
  constructor(
    private readonly primary: CatalogRepositoryPort,
    private readonly fallback: CatalogRepositoryPort,
    private readonly state: DevFallbackState = getFallbackState(),
  ) {}

  private async runWithFallback<T>(
    primaryOp: () => Promise<T>,
    fallbackOp: () => Promise<T>,
  ): Promise<T> {
    if (Date.now() < this.state.fallbackUntil) {
      return fallbackOp();
    }

    try {
      const result = await primaryOp();
      this.state.fallbackUntil = 0;
      return result;
    } catch {
      this.state.fallbackUntil = Date.now() + RETRY_INTERVAL_MS;
      if (!this.state.hasWarned) {
        this.state.hasWarned = true;
        getAppLoggerService().warn({
          type: "PRISMA_DEV_FALLBACK",
          module: "catalog",
          message:
            "PostgreSQL lokal belum tersedia atau skema belum dimigrasi. Beralih sementara ke in-memory (mode development).",
        });
      }
      return fallbackOp();
    }
  }

  public getSnapshot(): Promise<CatalogSnapshot> {
    return this.runWithFallback(
      () => this.primary.getSnapshot(),
      () => this.fallback.getSnapshot(),
    );
  }

  public findProductById(id: string): Promise<ProductOverview | null> {
    return this.runWithFallback(
      () => this.primary.findProductById(id),
      () => this.fallback.findProductById(id),
    );
  }

  public saveProduct(product: ProductOverview): Promise<ProductOverview> {
    return this.runWithFallback(
      () => this.primary.saveProduct(product),
      () => this.fallback.saveProduct(product),
    );
  }

  public deleteProduct(id: string): Promise<boolean> {
    return this.runWithFallback(
      () => this.primary.deleteProduct(id),
      () => this.fallback.deleteProduct(id),
    );
  }

  public findServiceById(id: string): Promise<SchoolService | null> {
    return this.runWithFallback(
      () => this.primary.findServiceById(id),
      () => this.fallback.findServiceById(id),
    );
  }

  public saveService(service: SchoolService): Promise<SchoolService> {
    return this.runWithFallback(
      () => this.primary.saveService(service),
      () => this.fallback.saveService(service),
    );
  }

  public deleteService(id: string): Promise<boolean> {
    return this.runWithFallback(
      () => this.primary.deleteService(id),
      () => this.fallback.deleteService(id),
    );
  }

  public findPricingPlanById(id: string): Promise<PricingPlan | null> {
    return this.runWithFallback(
      () => this.primary.findPricingPlanById(id),
      () => this.fallback.findPricingPlanById(id),
    );
  }

  public savePricingPlan(plan: PricingPlan): Promise<PricingPlan> {
    return this.runWithFallback(
      () => this.primary.savePricingPlan(plan),
      () => this.fallback.savePricingPlan(plan),
    );
  }

  public deletePricingPlan(id: string): Promise<boolean> {
    return this.runWithFallback(
      () => this.primary.deletePricingPlan(id),
      () => this.fallback.deletePricingPlan(id),
    );
  }

  public findSiteContentById(id: SiteContentBlockId): Promise<SiteContentBlock | null> {
    return this.runWithFallback(
      () => this.primary.findSiteContentById(id),
      () => this.fallback.findSiteContentById(id),
    );
  }

  public saveSiteContent(content: SiteContentBlock): Promise<SiteContentBlock> {
    return this.runWithFallback(
      () => this.primary.saveSiteContent(content),
      () => this.fallback.saveSiteContent(content),
    );
  }
}

export class ResilientDevCatalogAuditLogger implements ReadableAuditLoggerPort {
  constructor(
    private readonly primary: ReadableAuditLoggerPort,
    private readonly fallback: ReadableAuditLoggerPort,
    private readonly state: DevFallbackState = getFallbackState(),
  ) {}

  public async record(event: CatalogAuditEvent): Promise<void> {
    if (Date.now() < this.state.fallbackUntil) {
      await this.fallback.record(event);
      return;
    }

    try {
      await this.primary.record(event);
    } catch {
      this.state.fallbackUntil = Date.now() + RETRY_INTERVAL_MS;
      await this.fallback.record(event);
    }
  }

  public async getRecentEntries(limit = 50): Promise<readonly CatalogAuditEvent[]> {
    if (Date.now() < this.state.fallbackUntil) {
      return this.fallback.getRecentEntries(limit);
    }

    try {
      return await this.primary.getRecentEntries(limit);
    } catch {
      this.state.fallbackUntil = Date.now() + RETRY_INTERVAL_MS;
      return this.fallback.getRecentEntries(limit);
    }
  }
}

const CATALOG_REPO_SYMBOL = Symbol.for("aksaventra.catalog.repository");
const AUDIT_LOGGER_SYMBOL = Symbol.for("aksaventra.catalog.audit_logger");

interface GlobalWithCatalogStores {
  [CATALOG_REPO_SYMBOL]?: InMemoryCatalogRepository;
  [AUDIT_LOGGER_SYMBOL]?: StructuredAuditLogger;
}

export function getServerCatalogRepository(): InMemoryCatalogRepository {
  const globalContainer = globalThis as GlobalWithCatalogStores;
  if (!globalContainer[CATALOG_REPO_SYMBOL]) {
    globalContainer[CATALOG_REPO_SYMBOL] = new InMemoryCatalogRepository();
  }
  return globalContainer[CATALOG_REPO_SYMBOL];
}

export function resetServerCatalogRepository(
  seed: CatalogSnapshot = createInitialCatalogSeed(),
): InMemoryCatalogRepository {
  const globalContainer = globalThis as GlobalWithCatalogStores;
  const freshAdapter = new InMemoryCatalogRepository(seed);
  globalContainer[CATALOG_REPO_SYMBOL] = freshAdapter;
  return freshAdapter;
}

export function getServerAuditLogger(): StructuredAuditLogger {
  const globalContainer = globalThis as GlobalWithCatalogStores;
  if (!globalContainer[AUDIT_LOGGER_SYMBOL]) {
    globalContainer[AUDIT_LOGGER_SYMBOL] = new StructuredAuditLogger();
  }
  return globalContainer[AUDIT_LOGGER_SYMBOL];
}

export function resolveCatalogRepository(): CatalogRepositoryPort {
  const prisma = getPrismaService().getClient();
  if (prisma) {
    const prismaAdapter = new PrismaCatalogRepository(prisma);
    if (getAppConfig().isProduction()) {
      return prismaAdapter;
    }
    return new ResilientDevCatalogRepository(prismaAdapter, getServerCatalogRepository());
  }
  return getServerCatalogRepository();
}

export function resolveCatalogAuditLogger(): ReadableAuditLoggerPort {
  const prisma = getPrismaService().getClient();
  if (prisma) {
    const prismaLogger = new PrismaAuditLogger(prisma);
    if (getAppConfig().isProduction()) {
      return prismaLogger;
    }
    return new ResilientDevCatalogAuditLogger(prismaLogger, getServerAuditLogger());
  }
  return getServerAuditLogger();
}
