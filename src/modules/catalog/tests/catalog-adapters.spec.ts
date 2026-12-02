import { beforeEach, describe, expect, it } from "vitest";
import { createSchoolService } from "@/modules/catalog/domain/school-service";
import { InMemoryCatalogAdapter } from "@/modules/catalog/infrastructure/adapters/in-memory-catalog-adapter";
import {
  CATALOG_LOCAL_STORAGE_KEY,
  LocalStorageCatalogAdapter,
} from "@/modules/catalog/infrastructure/adapters/local-storage-catalog-adapter";

describe("Catalog Infrastructure Adapters & Seed Data (Triple A)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  describe("Positive Scenarios", () => {
    it("should initialize InMemoryCatalogAdapter with realistic Aksaventra seed data", async () => {
      // Arrange
      const adapter = new InMemoryCatalogAdapter();

      // Act
      const snapshot = await adapter.getSnapshot();

      // Assert
      const productTitles = snapshot.products.map((product) => product.title);
      expect(productTitles).toContain("Aksaventra CBT Proctoring");
      expect(productTitles).toContain("Aksaventra Portable Exam Engine");
      expect(productTitles).toContain("Aksaventra LMS Sync");

      expect(snapshot.services.length).toBeGreaterThanOrEqual(4);
      expect(snapshot.services[0]?.price.amount).toBe(300_000);
      expect(snapshot.services[1]?.price.amount).toBe(200_000);
      expect(snapshot.services[2]?.price.amount).toBe(500_000);
      expect(snapshot.services[3]?.price.amount).toBe(3_500_000);

      expect(snapshot.pricingPlans.map((plan) => plan.name)).toEqual([
        "Paket Ekonomis (Cloud VPS Mitra)",
        "Paket Standar (VPS Cloud / Pinjam Pakai Mini PC)",
        "Paket Full Support (Cloud VPS Prioritas)",
        "Paket Beli Putus Mini PC Hybrid + Lisensi",
      ]);
      expect(snapshot.pricingPlans[0]?.price.amount).toBe(9_000_000);
      expect(snapshot.pricingPlans[1]?.price.amount).toBe(10_500_000);
      expect(snapshot.pricingPlans[2]?.price.amount).toBe(12_000_000);
      expect(snapshot.pricingPlans[3]?.price.amount).toBe(14_000_000);
    });

    it("should persist newly saved school services in LocalStorageCatalogAdapter across instances", async () => {
      // Arrange
      const writerAdapter = new LocalStorageCatalogAdapter();
      const newService = createSchoolService({
        id: "svc-persisted-01",
        name: "Jasa Migrasi Server CBT Terpadu",
        category: "INSTALASI_SERVER",
        shortDescription: "Migrasi server ujian sekolah ke lingkungan lokal terenkripsi.",
        estimatedDuration: "2 Hari Kerja",
        price: 1_650_000,
        status: "PUBLISHED",
      });

      // Act
      await writerAdapter.saveService(newService);
      const readerAdapter = new LocalStorageCatalogAdapter();
      const loaded = await readerAdapter.findServiceById("svc-persisted-01");

      // Assert
      expect(loaded).not.toBeNull();
      expect(loaded?.name).toBe("Jasa Migrasi Server CBT Terpadu");
      expect(loaded?.price.amount).toBe(1_650_000);
    });
  });

  describe("Negative Scenarios", () => {
    it("should recover gracefully to initial seed when localStorage contains corrupted JSON", async () => {
      // Arrange
      window.localStorage.setItem(CATALOG_LOCAL_STORAGE_KEY, "{corrupted-json!!!");
      const adapter = new LocalStorageCatalogAdapter();

      // Act
      const snapshot = await adapter.getSnapshot();

      // Assert
      expect(snapshot.products).toHaveLength(3);
      expect(snapshot.pricingPlans).toHaveLength(4);
    });

    it("should return false when deleting a non-existent record from LocalStorageCatalogAdapter", async () => {
      // Arrange
      const adapter = new LocalStorageCatalogAdapter();

      // Act
      const deleted = await adapter.deleteService("svc-nonexistent");

      // Assert
      expect(deleted).toBe(false);
    });
  });
});
