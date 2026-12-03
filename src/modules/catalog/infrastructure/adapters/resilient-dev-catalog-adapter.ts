import { getAppLoggerService } from "@/core/services/app-logger-service";
import type {
  AuditLoggerPort,
  CatalogAuditEvent,
} from "@/modules/catalog/application/ports/audit-logger-port";
import type { CatalogRepositoryPort } from "@/modules/catalog/application/ports/catalog-repository-port";
import type { CatalogSnapshot } from "@/modules/catalog/domain/catalog-snapshot";
import type { PricingPlan } from "@/modules/catalog/domain/pricing-plan";
import type { ProductOverview } from "@/modules/catalog/domain/product-overview";
import type { SchoolService } from "@/modules/catalog/domain/school-service";
import type { SiteContentBlock, SiteContentBlockId } from "@/modules/catalog/domain/site-content";

const RETRY_INTERVAL_MS = 30_000;

interface DevFallbackState {
  fallbackUntil: number;
  hasWarned: boolean;
}

const CATALOG_DEV_FALLBACK_SYMBOL = Symbol.for("aksaventra.catalog.dev_fallback_state");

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

export interface ReadableCatalogAuditPort extends AuditLoggerPort {
  getRecentEntries(
    limit?: number,
  ): Promise<readonly CatalogAuditEvent[]> | readonly CatalogAuditEvent[];
}

/**
 * Development-only resilient wrapper (ISO/IEC 27001 Annex A.8.31).
 * Never instantiated when NODE_ENV === "production".
 * Falls back cleanly to in-memory storage when local PostgreSQL is offline or unmigrated.
 */
export class ResilientDevCatalogAdapter implements CatalogRepositoryPort {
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
            "PostgreSQL lokal belum tersedia atau skema belum dimigrasi. Beralih sementara ke in-memory (mode development). Jalankan PostgreSQL lalu `npm run db:push && npm run db:seed`.",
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

export class ResilientDevCatalogAuditLogger implements ReadableCatalogAuditPort {
  constructor(
    private readonly primary: ReadableCatalogAuditPort,
    private readonly fallback: ReadableCatalogAuditPort,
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
