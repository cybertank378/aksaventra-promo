import { describe, expect, it, vi } from "vitest";
import type {
  AuditLoggerPort,
  CatalogAuditEvent,
} from "@/modules/catalog/application/ports/audit-logger-port";
import type { CatalogRepositoryPort } from "@/modules/catalog/application/ports/catalog-repository-port";
import { CreateCatalogItemUseCase } from "@/modules/catalog/application/use-cases/create-catalog-item-use-case";
import { DeleteCatalogItemUseCase } from "@/modules/catalog/application/use-cases/delete-catalog-item-use-case";
import { GetAdminCatalogUseCase } from "@/modules/catalog/application/use-cases/get-admin-catalog-use-case";
import { GetPublicCatalogUseCase } from "@/modules/catalog/application/use-cases/get-public-catalog-use-case";
import { UpdateCatalogItemUseCase } from "@/modules/catalog/application/use-cases/update-catalog-item-use-case";
import { CatalogDomainError } from "@/modules/catalog/domain/errors";
import { InMemoryCatalogAdapter } from "@/modules/catalog/infrastructure/adapters/in-memory-catalog-adapter";

function createAuditSpy(): { logger: AuditLoggerPort; events: CatalogAuditEvent[] } {
  const events: CatalogAuditEvent[] = [];
  return {
    events,
    logger: {
      record: vi.fn((event: CatalogAuditEvent) => {
        events.push(event);
      }),
    },
  };
}

describe("Catalog Application Use Cases (Triple A)", () => {
  describe("Positive Scenarios", () => {
    it("should create a new school service with PUBLISHED status and record an audit event", async () => {
      // Arrange
      const repository = new InMemoryCatalogAdapter();
      const { logger, events } = createAuditSpy();
      const useCase = new CreateCatalogItemUseCase(repository, logger);
      const validInput = {
        kind: "service" as const,
        name: "Jasa Pendampingan Asesmen Nasional",
        category: "MAINTENANCE" as const,
        shortDescription: "Pendampingan teknis operator dan server ujian sekolah selama ANBK.",
        estimatedDuration: "3 Hari Kerja",
        priceAmount: 1_200_000,
        currency: "IDR" as const,
        status: "PUBLISHED" as const,
      };

      // Act
      const created = await useCase.execute(validInput, "CMS_ADMIN");

      // Assert
      expect(created.kind).toBe("service");
      if (created.kind === "service") {
        expect(created.data.name).toBe("Jasa Pendampingan Asesmen Nasional");
        expect(created.data.price.amount).toBe(1_200_000);
        expect(created.data.status).toBe("PUBLISHED");
        const stored = await repository.findServiceById(created.data.id);
        expect(stored?.name).toBe("Jasa Pendampingan Asesmen Nasional");
      }
      expect(events).toHaveLength(1);
      expect(events[0]?.action).toBe("CREATE");
      expect(events[0]?.resourceKind).toBe("service");
    });

    it("should filter public catalog so DRAFT items never leak to promotional pages", async () => {
      // Arrange
      const repository = new InMemoryCatalogAdapter();
      const useCase = new GetPublicCatalogUseCase(repository);

      // Act
      const publicCatalog = await useCase.execute();

      // Assert
      expect(publicCatalog.products.length).toBeGreaterThanOrEqual(3);
      expect(publicCatalog.services.every((item) => item.status === "PUBLISHED")).toBe(true);
      expect(publicCatalog.services.some((item) => item.id === "svc-audit-lab-draft")).toBe(false);
      expect(publicCatalog.pricingPlans.every((item) => item.status === "PUBLISHED")).toBe(true);
    });

    it("should filter public school services by category and search query", async () => {
      // Arrange
      const repository = new InMemoryCatalogAdapter();
      const useCase = new GetPublicCatalogUseCase(repository);

      // Act
      const filtered = await useCase.execute({
        category: "MIGRASI_BANK_SOAL",
        search: "HOTS",
      });

      // Assert
      expect(filtered.services).toHaveLength(1);
      expect(filtered.services[0]?.id).toBe("svc-migrasi-soal");
    });

    it("should update an Aksaventra pricing plan nominal amount and record status audit", async () => {
      // Arrange
      const repository = new InMemoryCatalogAdapter();
      const { logger, events } = createAuditSpy();
      const useCase = new UpdateCatalogItemUseCase(repository, logger);

      // Act
      const updated = await useCase.execute({
        kind: "pricing",
        id: "plan-sekolah-mandiri",
        priceAmount: 1_750_000,
      });

      // Assert
      expect(updated.kind).toBe("pricing");
      if (updated.kind === "pricing") {
        expect(updated.data.price.amount).toBe(1_750_000);
        expect(updated.data.price.format()).toBe("Rp 1.750.000");
      }
      expect(events).toHaveLength(1);
      expect(events[0]?.action).toBe("UPDATE");
    });

    it("should compute accurate admin catalog dashboard summary including DRAFT items", async () => {
      // Arrange
      const repository = new InMemoryCatalogAdapter();
      const useCase = new GetAdminCatalogUseCase(repository);

      // Act
      const adminResult = await useCase.execute();

      // Assert
      expect(adminResult.summary.totalProducts).toBe(3);
      expect(adminResult.summary.totalServices).toBe(5);
      expect(adminResult.summary.publishedServices).toBe(4);
      expect(adminResult.summary.draftServices).toBe(1);
      expect(adminResult.summary.totalPricingPlans).toBe(4);
      expect(adminResult.summary.totalSiteContents).toBe(9);
    });

    it("should update a database-driven SiteContentBlock with rich text and record an audit event", async () => {
      // Arrange
      const repository = new InMemoryCatalogAdapter();
      const { logger, events } = createAuditSpy();
      const useCase = new UpdateCatalogItemUseCase(repository, logger);

      // Act
      const updated = await useCase.execute({
        kind: "content",
        id: "home-hero",
        heading: "Ujian Digital Sekolah Modern",
        bodyRichText: "Mendukung **Cloud VPS** dan *Mini PC Local Hybrid* tanpa lag.",
        primaryCtaLabel: "Mulai Demo",
      });

      // Assert
      expect(updated.kind).toBe("content");
      if (updated.kind === "content") {
        expect(updated.data.heading).toBe("Ujian Digital Sekolah Modern");
        expect(updated.data.bodyRichText).toContain("**Cloud VPS**");
        expect(updated.data.primaryCtaLabel).toBe("Mulai Demo");
      }
      expect(events).toHaveLength(1);
      expect(events[0]?.action).toBe("UPDATE");
      expect(events[0]?.resourceKind).toBe("content");
    });

    it("should delete an existing catalog item and log a DELETE audit event", async () => {
      // Arrange
      const repository = new InMemoryCatalogAdapter();
      const { logger, events } = createAuditSpy();
      const useCase = new DeleteCatalogItemUseCase(repository, logger);

      // Act
      const result = await useCase.execute({
        kind: "service",
        id: "svc-audit-lab-draft",
      });

      // Assert
      expect(result.deleted).toBe(true);
      expect(await repository.findServiceById("svc-audit-lab-draft")).toBeNull();
      expect(events[0]?.action).toBe("DELETE");
    });
  });

  describe("Negative Scenarios", () => {
    it("should fail to create a pricing plan when priceAmount is negative (< 0)", async () => {
      // Arrange
      const repository = new InMemoryCatalogAdapter();
      const useCase = new CreateCatalogItemUseCase(repository);
      const invalidPricingInput = {
        kind: "pricing",
        name: "Paket Harga Negatif",
        schoolTarget: "< 300 siswa",
        description: "Paket dengan nominal tidak valid.",
        priceAmount: -250_000,
        currency: "IDR",
        billingCycle: "SEMESTER",
        features: ["CBT Proctoring"],
        isPopular: false,
        status: "PUBLISHED",
      };

      // Act
      const act = () => useCase.execute(invalidPricingInput);

      // Assert
      await expect(act()).rejects.toThrowError(CatalogDomainError);
      await expect(act()).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    });

    it("should fail to save a school service when title is empty or category is outside enum", async () => {
      // Arrange
      const repository = new InMemoryCatalogAdapter();
      const useCase = new CreateCatalogItemUseCase(repository);
      const emptyTitleInput = {
        kind: "service",
        name: "",
        category: "INSTALASI_SERVER",
        shortDescription: "Deskripsi lengkap instalasi server ujian lokal.",
        estimatedDuration: "2 Hari",
        priceAmount: 1_500_000,
      };
      const invalidCategoryInput = {
        kind: "service",
        name: "Jasa Kustom Ilegal",
        category: "UNKNOWN_CATEGORY",
        shortDescription: "Deskripsi lengkap instalasi server ujian lokal.",
        estimatedDuration: "2 Hari",
        priceAmount: 1_500_000,
      };

      // Act
      const emptyTitleCall = useCase.execute(emptyTitleInput);
      const invalidCategoryCall = useCase.execute(invalidCategoryInput);

      // Assert
      await expect(emptyTitleCall).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
      await expect(invalidCategoryCall).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    });

    it("should reject mass-assignment payloads containing unexpected properties", async () => {
      // Arrange
      const repository = new InMemoryCatalogAdapter();
      const useCase = new CreateCatalogItemUseCase(repository);
      const massAssignmentPayload = {
        kind: "service",
        name: "Jasa Valid",
        category: "MAINTENANCE",
        shortDescription: "Deskripsi lengkap layanan maintenance sekolah.",
        estimatedDuration: "1 Hari",
        priceAmount: 900_000,
        isAdminOverride: true,
      };

      // Act
      const act = () => useCase.execute(massAssignmentPayload);

      // Assert
      await expect(act()).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    });

    it("should return ITEM_NOT_FOUND when updating or deleting a non-existent ID", async () => {
      // Arrange
      const repository = new InMemoryCatalogAdapter();
      const updateUseCase = new UpdateCatalogItemUseCase(repository);
      const deleteUseCase = new DeleteCatalogItemUseCase(repository);

      // Act
      const updateCall = updateUseCase.execute({
        kind: "service",
        id: "svc-does-not-exist",
        status: "PUBLISHED",
      });
      const deleteCall = deleteUseCase.execute({
        kind: "pricing",
        id: "plan-does-not-exist",
      });

      // Assert
      await expect(updateCall).rejects.toMatchObject({ code: "ITEM_NOT_FOUND" });
      await expect(deleteCall).rejects.toMatchObject({ code: "ITEM_NOT_FOUND" });
    });

    it("should handle repository connection failure gracefully with REPOSITORY_ERROR", async () => {
      // Arrange
      const failingRepository: CatalogRepositoryPort = {
        getSnapshot: vi.fn().mockRejectedValue(new Error("ECONNREFUSED 127.0.0.1:5432")),
        findProductById: vi.fn().mockRejectedValue(new Error("DB timeout")),
        saveProduct: vi.fn().mockRejectedValue(new Error("DB timeout")),
        deleteProduct: vi.fn().mockRejectedValue(new Error("DB timeout")),
        findServiceById: vi.fn().mockRejectedValue(new Error("DB timeout")),
        saveService: vi.fn().mockRejectedValue(new Error("DB timeout")),
        deleteService: vi.fn().mockRejectedValue(new Error("DB timeout")),
        findPricingPlanById: vi.fn().mockRejectedValue(new Error("DB timeout")),
        savePricingPlan: vi.fn().mockRejectedValue(new Error("DB timeout")),
        deletePricingPlan: vi.fn().mockRejectedValue(new Error("DB timeout")),
        findSiteContentById: vi.fn().mockRejectedValue(new Error("DB timeout")),
        saveSiteContent: vi.fn().mockRejectedValue(new Error("DB timeout")),
      };
      const getPublicUseCase = new GetPublicCatalogUseCase(failingRepository);

      // Act
      const act = () => getPublicUseCase.execute();

      // Assert
      await expect(act()).rejects.toThrowError(CatalogDomainError);
      try {
        await act();
      } catch (error) {
        const domainError = error as CatalogDomainError;
        expect(domainError.code).toBe("REPOSITORY_ERROR");
        expect(domainError.message).not.toContain("127.0.0.1");
        expect(domainError.message).not.toContain("5432");
      }
    });

    it("should reject catalog create, update, and delete mutations for unauthorized actor roles (Annex A.5.15)", async () => {
      // Arrange
      const repository = new InMemoryCatalogAdapter();
      const audit = createAuditSpy();
      const createUseCase = new CreateCatalogItemUseCase(repository, audit.logger);
      const updateUseCase = new UpdateCatalogItemUseCase(repository, audit.logger);
      const deleteUseCase = new DeleteCatalogItemUseCase(repository, audit.logger);

      // Act
      const createCall = createUseCase.execute(
        {
          kind: "service",
          name: "Jasa Unauthorized",
          category: "MAINTENANCE",
          shortDescription: "Mencoba menambah jasa tanpa peran CMS_ADMIN.",
          estimatedDuration: "1 Hari",
          priceAmount: 500_000,
          currency: "IDR",
          status: "PUBLISHED",
        },
        "PUBLIC_VISITOR",
      );
      const updateCall = updateUseCase.execute(
        { kind: "service", id: "svc-instalasi-server", status: "DRAFT" },
        "GUEST",
      );
      const deleteCall = deleteUseCase.execute(
        { kind: "service", id: "svc-instalasi-server" },
        "VIEWER",
      );

      // Assert
      await expect(createCall).rejects.toMatchObject({ code: "FORBIDDEN" });
      await expect(updateCall).rejects.toMatchObject({ code: "FORBIDDEN" });
      await expect(deleteCall).rejects.toMatchObject({ code: "FORBIDDEN" });
      expect(audit.events).toHaveLength(0);
    });

    it("should reject SiteContentBlock update containing unsafe script or javascript URI payloads", async () => {
      // Arrange
      const repository = new InMemoryCatalogAdapter();
      const updateUseCase = new UpdateCatalogItemUseCase(repository);

      // Act
      const scriptCall = updateUseCase.execute({
        kind: "content",
        id: "home-hero",
        bodyRichText: "Halo <script>alert(1)</script> dunia ujian sekolah.",
      });
      const jsUriCall = updateUseCase.execute({
        kind: "content",
        id: "home-hero",
        bodyRichText: "Klik [bahaya](javascript:alert(1)) untuk mencoba XSS.",
      });

      // Assert
      await expect(scriptCall).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
      await expect(jsUriCall).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    });
  });
});
