import { describe, expect, it, vi } from "vitest";
import { createSchoolService } from "@/modules/catalog/domain/school-service";
import { InMemoryCatalogAdapter } from "@/modules/catalog/infrastructure/adapters/in-memory-catalog-adapter";
import {
  type AuditLogPrismaClient,
  PrismaAuditLogger,
} from "@/modules/catalog/infrastructure/adapters/prisma-audit-logger";
import {
  type CatalogPrismaClient,
  PrismaCatalogAdapter,
} from "@/modules/catalog/infrastructure/adapters/prisma-catalog-adapter";
import { ResilientDevCatalogAdapter } from "@/modules/catalog/infrastructure/adapters/resilient-dev-catalog-adapter";

function createMockCatalogPrismaClient(): CatalogPrismaClient {
  const now = new Date("2026-04-01T08:00:00.000Z");

  return {
    productOverviewRecord: {
      findMany: vi.fn().mockResolvedValue([
        {
          id: "prod-cbt",
          title: "Aksaventra CBT Proctoring",
          tagline: "Anti-cheat browser & real-time proctoring",
          summary: "Platform ujian komputer anti-curang dan pemantauan langsung.",
          iconKey: "shield-check",
          highlights: ["Anti-Cheat Mode", "Zero Lag Exam"],
          status: "PUBLISHED",
          updatedAt: now,
        },
      ]),
      findUnique: vi.fn().mockResolvedValue(null),
      upsert: vi.fn(),
      deleteMany: vi.fn().mockResolvedValue({ count: 0 }),
    },
    schoolServiceRecord: {
      findMany: vi.fn().mockResolvedValue([
        {
          id: "svc-setup",
          name: "Jasa Setup Server Ujian Sekolah",
          category: "INSTALASI_SERVER",
          shortDescription: "Instalasi server ujian lokal/cloud sekolah siap pakai.",
          estimatedDuration: "2 Hari Kerja",
          priceAmount: 1_850_000,
          currency: "IDR",
          status: "PUBLISHED",
          updatedAt: now,
        },
      ]),
      findUnique: vi.fn().mockResolvedValue(null),
      upsert: vi.fn().mockImplementation(async ({ create }) => ({
        ...create,
        updatedAt: now,
      })),
      deleteMany: vi.fn().mockResolvedValue({ count: 1 }),
    },
    pricingPlanRecord: {
      findMany: vi.fn().mockResolvedValue([
        {
          id: "plan-mandiri",
          name: "Paket Sekolah Mandiri",
          schoolTarget: "300 – 1.000 siswa",
          description: "Solusi ujian sekolah menengah berbasis CBT dan LAN.",
          priceAmount: 1_500_000,
          currency: "IDR",
          billingCycle: "SEMESTER",
          features: ["CBT Proctoring", "Portable Exam Engine"],
          isPopular: true,
          status: "PUBLISHED",
          updatedAt: now,
        },
      ]),
      findUnique: vi.fn().mockResolvedValue(null),
      upsert: vi.fn(),
      deleteMany: vi.fn().mockResolvedValue({ count: 0 }),
    },
    siteContentRecord: {
      findMany: vi.fn().mockResolvedValue([
        {
          id: "home-hero",
          pageKey: "home",
          badge: "ISO/IEC 27001 Aligned",
          heading: "Ujian Sekolah Serentak",
          bodyRichText: "Platform ujian **Cloud VPS** dan **Mini PC Hybrid**.",
          primaryCtaLabel: "Jadwalkan Demo",
          secondaryCtaLabel: "Eksplor Fitur",
          highlights: ["500 Concurrent Stabil"],
          updatedAt: now,
        },
      ]),
      findUnique: vi.fn().mockResolvedValue(null),
      upsert: vi.fn().mockImplementation(async ({ create }) => ({
        ...create,
        updatedAt: now,
      })),
    },
  };
}

describe("PrismaCatalogAdapter & PrismaAuditLogger (Triple A)", () => {
  describe("Positive Scenarios", () => {
    it("should hydrate domain entities from Prisma rows via getSnapshot", async () => {
      // Arrange
      const prismaMock = createMockCatalogPrismaClient();
      const adapter = new PrismaCatalogAdapter(prismaMock);

      // Act
      const snapshot = await adapter.getSnapshot();

      // Assert
      expect(snapshot.products).toHaveLength(1);
      expect(snapshot.products[0]?.title).toBe("Aksaventra CBT Proctoring");
      expect(snapshot.services[0]?.price.amount).toBe(1_850_000);
      expect(snapshot.pricingPlans[0]?.price.format()).toBe("Rp 1.500.000");
      expect(snapshot.siteContents).toHaveLength(1);
      expect(snapshot.siteContents[0]?.id).toBe("home-hero");
    });

    it("should upsert SchoolService with explicit allowlisted columns and return domain entity", async () => {
      // Arrange
      const prismaMock = createMockCatalogPrismaClient();
      const adapter = new PrismaCatalogAdapter(prismaMock);
      const service = createSchoolService({
        id: "svc-anbk",
        name: "Jasa Pendampingan Asesmen Nasional",
        category: "MAINTENANCE",
        shortDescription: "Pendampingan teknis operator selama asesmen berlangsung.",
        estimatedDuration: "3 Hari Kerja",
        price: 1_200_000,
        status: "PUBLISHED",
      });

      // Act
      const saved = await adapter.saveService(service);

      // Assert
      expect(prismaMock.schoolServiceRecord.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: "svc-anbk" },
          create: expect.objectContaining({
            id: "svc-anbk",
            priceAmount: 1_200_000,
            currency: "IDR",
            status: "PUBLISHED",
          }),
        }),
      );
      expect(saved.id).toBe("svc-anbk");
      expect(saved.price.amount).toBe(1_200_000);
    });

    it("should persist and retrieve structured audit logs via PrismaAuditLogger", async () => {
      // Arrange
      const createdAt = new Date("2026-04-02T10:00:00.000Z");
      const prismaAuditMock: AuditLogPrismaClient = {
        catalogAuditLogRecord: {
          create: vi.fn().mockResolvedValue({
            action: "UPDATE",
            resourceKind: "SERVICE",
            resourceId: "svc-anbk",
            actorRole: "CMS_ADMIN",
            previousStatus: "DRAFT",
            nextStatus: "PUBLISHED",
            createdAt,
          }),
          findMany: vi.fn().mockResolvedValue([
            {
              action: "UPDATE",
              resourceKind: "SERVICE",
              resourceId: "svc-anbk",
              actorRole: "CMS_ADMIN",
              previousStatus: "DRAFT",
              nextStatus: "PUBLISHED",
              createdAt,
            },
          ]),
        },
      };
      const logger = new PrismaAuditLogger(prismaAuditMock);

      // Act
      await logger.record({
        action: "UPDATE",
        resourceKind: "service",
        resourceId: "svc-anbk",
        actorRole: "CMS_ADMIN",
        previousStatus: "DRAFT",
        nextStatus: "PUBLISHED",
        timestamp: createdAt.toISOString(),
      });
      const entries = await logger.getRecentEntries(10);

      // Assert
      expect(prismaAuditMock.catalogAuditLogRecord.create).toHaveBeenCalledOnce();
      expect(entries).toHaveLength(1);
      expect(entries[0]?.resourceKind).toBe("service");
      expect(entries[0]?.nextStatus).toBe("PUBLISHED");
    });
  });

  describe("Negative Scenarios", () => {
    it("should return null when findServiceById cannot locate a record and false when delete finds 0 rows", async () => {
      // Arrange
      const prismaMock = createMockCatalogPrismaClient();
      const adapter = new PrismaCatalogAdapter(prismaMock);

      // Act
      const missingService = await adapter.findServiceById("svc-unknown");
      const deletedProduct = await adapter.deleteProduct("prod-unknown");

      // Assert
      expect(missingService).toBeNull();
      expect(deletedProduct).toBe(false);
    });

    it("should reject corrupted negative price row returned from database during hydration", async () => {
      // Arrange
      const prismaMock = createMockCatalogPrismaClient();
      prismaMock.pricingPlanRecord.findMany = vi.fn().mockResolvedValue([
        {
          id: "plan-corrupt",
          name: "Paket Rusak",
          schoolTarget: "< 300 siswa",
          description: "Baris database tidak valid dengan harga negatif.",
          priceAmount: -999,
          currency: "IDR",
          billingCycle: "SEMESTER",
          features: ["Fitur A"],
          isPopular: false,
          status: "PUBLISHED",
          updatedAt: new Date(),
        },
      ]);
      const adapter = new PrismaCatalogAdapter(prismaMock);

      // Act
      const act = () => adapter.getSnapshot();

      // Assert
      await expect(act()).rejects.toThrowError();
    });

    it("should fall back cleanly to InMemoryCatalogAdapter in development when local PostgreSQL is unavailable", async () => {
      // Arrange
      const prismaMock = createMockCatalogPrismaClient();
      prismaMock.productOverviewRecord.findMany = vi
        .fn()
        .mockRejectedValue(new Error("ECONNREFUSED 127.0.0.1:5432"));
      const failingPrimary = new PrismaCatalogAdapter(prismaMock);
      const fallback = new InMemoryCatalogAdapter();
      const resilientAdapter = new ResilientDevCatalogAdapter(failingPrimary, fallback, {
        fallbackUntil: 0,
        hasWarned: true,
      });

      // Act
      const snapshot = await resilientAdapter.getSnapshot();

      // Assert
      expect(snapshot.products.length).toBeGreaterThanOrEqual(3);
      expect(snapshot.services.length).toBeGreaterThanOrEqual(1);
      expect(snapshot.pricingPlans.length).toBeGreaterThanOrEqual(3);
    });
  });
});
