import {
  CatalogDomainError,
  type CatalogItem,
  createPricingPlan,
  createProductOverview,
  createSchoolService,
  createSiteContentBlock,
} from "@/modules/catalog/domain/entities/CatalogEntity";
import type {
  AuditLoggerPort,
  CatalogRepositoryPort,
} from "@/modules/catalog/domain/interfaces/CatalogInterfaces";
import { CatalogAuthorizationPolicy } from "@/modules/catalog/domain/policies/CatalogAuthorizationPolicy";
import { updateCatalogItemInputSchema } from "@/modules/catalog/infrastructure/validators/catalog.validator";

export class UpdateCatalogItemUseCase {
  private readonly policy = new CatalogAuthorizationPolicy();

  constructor(
    private readonly repository: CatalogRepositoryPort,
    private readonly auditLogger?: AuditLoggerPort,
  ) {}

  public async execute(rawInput: unknown, actorRole = "CMS_ADMIN"): Promise<CatalogItem> {
    this.policy.assertAdminRole(actorRole, "memperbarui item katalog");

    const parsed = updateCatalogItemInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Data pembaruan katalog tidak valid.";
      throw new CatalogDomainError("VALIDATION_ERROR", message);
    }

    const input = parsed.data;
    const now = new Date().toISOString();

    if (input.kind === "product") {
      const current = await this.safeCall(() => this.repository.findProductById(input.id));
      if (!current) {
        throw new CatalogDomainError(
          "ITEM_NOT_FOUND",
          `Produk dengan ID "${input.id}" tidak ditemukan.`,
        );
      }

      const updated = createProductOverview({
        id: current.id,
        title: input.title ?? current.title,
        tagline: input.tagline ?? current.tagline,
        summary: input.summary ?? current.summary,
        iconKey: input.iconKey ?? current.iconKey,
        highlights: input.highlights ?? current.highlights,
        status: input.status ?? current.status,
        updatedAt: now,
      });

      const saved = await this.safeCall(() => this.repository.saveProduct(updated));
      await this.auditLogger?.record({
        action: "UPDATE",
        resourceKind: "product",
        resourceId: saved.id,
        actorRole,
        previousStatus: current.status,
        nextStatus: saved.status,
        timestamp: now,
      });

      return { kind: "product", data: saved };
    }

    if (input.kind === "service") {
      const current = await this.safeCall(() => this.repository.findServiceById(input.id));
      if (!current) {
        throw new CatalogDomainError(
          "ITEM_NOT_FOUND",
          `Jasa sekolah dengan ID "${input.id}" tidak ditemukan.`,
        );
      }

      const updated = createSchoolService({
        id: current.id,
        name: input.name ?? current.name,
        category: input.category ?? current.category,
        shortDescription: input.shortDescription ?? current.shortDescription,
        estimatedDuration: input.estimatedDuration ?? current.estimatedDuration,
        price: input.priceAmount ?? current.price.amount,
        currency: input.currency ?? current.price.currency,
        status: input.status ?? current.status,
        updatedAt: now,
      });

      const saved = await this.safeCall(() => this.repository.saveService(updated));
      await this.auditLogger?.record({
        action: "UPDATE",
        resourceKind: "service",
        resourceId: saved.id,
        actorRole,
        previousStatus: current.status,
        nextStatus: saved.status,
        timestamp: now,
      });

      return { kind: "service", data: saved };
    }

    if (input.kind === "content") {
      const current = await this.safeCall(() => this.repository.findSiteContentById(input.id));
      if (!current) {
        throw new CatalogDomainError(
          "ITEM_NOT_FOUND",
          `Blok konten halaman "${input.id}" tidak ditemukan.`,
        );
      }

      const updated = createSiteContentBlock({
        id: current.id,
        pageKey: current.pageKey,
        badge: input.badge ?? current.badge,
        heading: input.heading ?? current.heading,
        bodyRichText: input.bodyRichText ?? current.bodyRichText,
        primaryCtaLabel: input.primaryCtaLabel ?? current.primaryCtaLabel,
        secondaryCtaLabel: input.secondaryCtaLabel ?? current.secondaryCtaLabel,
        highlights: input.highlights ?? current.highlights,
        updatedAt: now,
      });

      const saved = await this.safeCall(() => this.repository.saveSiteContent(updated));
      await this.auditLogger?.record({
        action: "UPDATE",
        resourceKind: "content",
        resourceId: saved.id,
        actorRole,
        timestamp: now,
      });

      return { kind: "content", data: saved };
    }

    const current = await this.safeCall(() => this.repository.findPricingPlanById(input.id));
    if (!current) {
      throw new CatalogDomainError(
        "ITEM_NOT_FOUND",
        `Paket harga dengan ID "${input.id}" tidak ditemukan.`,
      );
    }

    const updated = createPricingPlan({
      id: current.id,
      name: input.name ?? current.name,
      schoolTarget: input.schoolTarget ?? current.schoolTarget,
      description: input.description ?? current.description,
      price: input.priceAmount ?? current.price.amount,
      currency: input.currency ?? current.price.currency,
      billingCycle: input.billingCycle ?? current.billingCycle,
      features: input.features ?? current.features,
      isPopular: input.isPopular ?? current.isPopular,
      status: input.status ?? current.status,
      updatedAt: now,
    });

    const saved = await this.safeCall(() => this.repository.savePricingPlan(updated));
    await this.auditLogger?.record({
      action: "UPDATE",
      resourceKind: "pricing",
      resourceId: saved.id,
      actorRole,
      previousStatus: current.status,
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
        "Gagal memperbarui item katalog pada penyimpanan.",
      );
    }
  }
}
