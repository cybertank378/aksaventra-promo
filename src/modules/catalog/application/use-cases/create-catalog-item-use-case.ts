import type { AuditLoggerPort } from "@/modules/catalog/application/ports/audit-logger-port";
import type { CatalogRepositoryPort } from "@/modules/catalog/application/ports/catalog-repository-port";
import { createCatalogItemInputSchema } from "@/modules/catalog/application/schemas/catalog-input-schema";
import type { CatalogItem, CatalogItemKind } from "@/modules/catalog/domain/catalog-snapshot";
import { CatalogDomainError } from "@/modules/catalog/domain/errors";
import { createPricingPlan } from "@/modules/catalog/domain/pricing-plan";
import { createProductOverview } from "@/modules/catalog/domain/product-overview";
import { createSchoolService } from "@/modules/catalog/domain/school-service";

function generateItemId(prefix: CatalogItemKind): string {
  const uniquePart =
    typeof globalThis.crypto?.randomUUID === "function"
      ? globalThis.crypto.randomUUID().slice(0, 8)
      : Date.now().toString(36);
  return `${prefix}-${uniquePart}`;
}

export class CreateCatalogItemUseCase {
  constructor(
    private readonly repository: CatalogRepositoryPort,
    private readonly auditLogger?: AuditLoggerPort,
  ) {}

  public async execute(rawInput: unknown, actorRole = "CMS_ADMIN"): Promise<CatalogItem> {
    if (actorRole !== "CMS_ADMIN") {
      throw new CatalogDomainError(
        "FORBIDDEN",
        "Hanya administrator CMS_ADMIN yang berwenang menambahkan item katalog.",
      );
    }

    const parsed = createCatalogItemInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Data masukan katalog tidak valid.";
      throw new CatalogDomainError("VALIDATION_ERROR", message);
    }

    const input = parsed.data;
    const now = new Date().toISOString();

    if (input.kind === "product") {
      const id = input.id ?? generateItemId("product");
      const existing = await this.safeCall(() => this.repository.findProductById(id));
      if (existing) {
        throw new CatalogDomainError("DUPLICATE_ID", `Produk dengan ID "${id}" sudah terdaftar.`);
      }

      const entity = createProductOverview({
        id,
        title: input.title,
        tagline: input.tagline,
        summary: input.summary,
        iconKey: input.iconKey,
        highlights: input.highlights,
        status: input.status,
        updatedAt: now,
      });

      const saved = await this.safeCall(() => this.repository.saveProduct(entity));
      await this.auditLogger?.record({
        action: "CREATE",
        resourceKind: "product",
        resourceId: saved.id,
        actorRole,
        nextStatus: saved.status,
        timestamp: now,
      });

      return { kind: "product", data: saved };
    }

    if (input.kind === "service") {
      const id = input.id ?? generateItemId("service");
      const existing = await this.safeCall(() => this.repository.findServiceById(id));
      if (existing) {
        throw new CatalogDomainError("DUPLICATE_ID", `Jasa dengan ID "${id}" sudah terdaftar.`);
      }

      const entity = createSchoolService({
        id,
        name: input.name,
        category: input.category,
        shortDescription: input.shortDescription,
        estimatedDuration: input.estimatedDuration,
        price: input.priceAmount,
        currency: input.currency,
        status: input.status,
        updatedAt: now,
      });

      const saved = await this.safeCall(() => this.repository.saveService(entity));
      await this.auditLogger?.record({
        action: "CREATE",
        resourceKind: "service",
        resourceId: saved.id,
        actorRole,
        nextStatus: saved.status,
        timestamp: now,
      });

      return { kind: "service", data: saved };
    }

    const id = input.id ?? generateItemId("pricing");
    const existing = await this.safeCall(() => this.repository.findPricingPlanById(id));
    if (existing) {
      throw new CatalogDomainError(
        "DUPLICATE_ID",
        `Paket harga dengan ID "${id}" sudah terdaftar.`,
      );
    }

    const entity = createPricingPlan({
      id,
      name: input.name,
      schoolTarget: input.schoolTarget,
      description: input.description,
      price: input.priceAmount,
      currency: input.currency,
      billingCycle: input.billingCycle,
      features: input.features,
      isPopular: input.isPopular,
      status: input.status,
      updatedAt: now,
    });

    const saved = await this.safeCall(() => this.repository.savePricingPlan(entity));
    await this.auditLogger?.record({
      action: "CREATE",
      resourceKind: "pricing",
      resourceId: saved.id,
      actorRole,
      nextStatus: saved.status,
      timestamp: now,
    });

    return { kind: "pricing", data: saved };
  }

  private async safeCall<T>(operation: () => Promise<T>): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      if (error instanceof CatalogDomainError) {
        throw error;
      }
      throw new CatalogDomainError(
        "REPOSITORY_ERROR",
        "Gagal menyimpan item katalog ke penyimpanan.",
      );
    }
  }
}
