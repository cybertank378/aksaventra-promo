import { describe, expect, it } from "vitest";
import { CatalogDomainError } from "@/modules/catalog/domain/errors";
import { createPricingPlan } from "@/modules/catalog/domain/pricing-plan";
import { createProductOverview } from "@/modules/catalog/domain/product-overview";
import { createSchoolService } from "@/modules/catalog/domain/school-service";

describe("Catalog Domain Entities (Triple A)", () => {
  describe("Positive Scenarios", () => {
    it("should create a valid ProductOverview entity and sanitize HTML tags from inputs", () => {
      // Arrange
      const rawInput = {
        id: "prod-cbt-01",
        title: "<b>Aksaventra CBT Proctoring</b>",
        tagline: "Anti-cheat browser <script>alert(1)</script> aman",
        summary:
          "Platform ujian berbasis komputer yang menjaga integritas asesmen sekolah secara real-time.",
        iconKey: "shield-check",
        highlights: ["Zero Lag Exam", "<b>Anti-Cheat Mode</b>"],
        status: "PUBLISHED",
      };

      // Act
      const product = createProductOverview(rawInput);

      // Assert
      expect(product.id).toBe("prod-cbt-01");
      expect(product.title).toBe("Aksaventra CBT Proctoring");
      expect(product.tagline).not.toContain("<script>");
      expect(product.highlights).toEqual(["Zero Lag Exam", "Anti-Cheat Mode"]);
      expect(product.status).toBe("PUBLISHED");
    });

    it("should create a valid SchoolService entity with PUBLISHED status and Money price", () => {
      // Arrange
      const serviceParams = {
        id: "svc-anbk-01",
        name: "Jasa Pendampingan Asesmen Nasional",
        category: "MAINTENANCE",
        shortDescription: "Pendampingan teknis operator dan server selama asesmen berlangsung.",
        estimatedDuration: "3 Hari Kerja",
        price: 1_200_000,
        status: "PUBLISHED",
      };

      // Act
      const service = createSchoolService(serviceParams);

      // Assert
      expect(service.name).toBe("Jasa Pendampingan Asesmen Nasional");
      expect(service.category).toBe("MAINTENANCE");
      expect(service.price.amount).toBe(1_200_000);
      expect(service.price.format()).toBe("Rp 1.200.000");
      expect(service.status).toBe("PUBLISHED");
    });

    it("should create a valid PricingPlan entity with popular badge and IDR Money", () => {
      // Arrange
      const planParams = {
        id: "plan-mandiri",
        name: "Paket Sekolah Mandiri",
        schoolTarget: "300 – 1.000 siswa",
        description: "Paket unggulan ujian CBT dan server offline sekolah.",
        price: 1_500_000,
        billingCycle: "SEMESTER",
        features: ["CBT Proctoring", "Portable Exam Engine", "LMS Sync"],
        isPopular: true,
        status: "PUBLISHED",
      };

      // Act
      const plan = createPricingPlan(planParams);

      // Assert
      expect(plan.id).toBe("plan-mandiri");
      expect(plan.isPopular).toBe(true);
      expect(plan.price.format()).toBe("Rp 1.500.000");
      expect(plan.features).toHaveLength(3);
    });
  });

  describe("Negative Scenarios", () => {
    it("should throw CatalogDomainError when creating SchoolService with empty name", () => {
      // Arrange
      const invalidInput = {
        id: "svc-empty",
        name: "   ",
        category: "INSTALASI_SERVER",
        shortDescription: "Instalasi server lokal untuk ujian sekolah.",
        estimatedDuration: "2 Hari",
        price: 1_000_000,
      };

      // Act
      const act = () => createSchoolService(invalidInput);

      // Assert
      expect(act).toThrowError(CatalogDomainError);
    });

    it("should throw INVALID_SERVICE_CATEGORY when SchoolService category is outside allowed enum", () => {
      // Arrange
      const invalidCategoryInput = {
        id: "svc-bad-cat",
        name: "Jasa Tidak Terdaftar",
        category: "KATEGORI_ILEGAL",
        shortDescription: "Deskripsi layanan yang cukup panjang untuk validasi.",
        estimatedDuration: "1 Hari",
        price: 500_000,
      };

      // Act
      const act = () => createSchoolService(invalidCategoryInput);

      // Assert
      expect(act).toThrowError(CatalogDomainError);
      try {
        act();
      } catch (error) {
        expect((error as CatalogDomainError).code).toBe("INVALID_SERVICE_CATEGORY");
      }
    });

    it("should reject PricingPlan creation when price is negative or features list is empty", () => {
      // Arrange
      const negativePricePlan = {
        id: "plan-neg",
        name: "Paket Invalid",
        schoolTarget: "< 300 siswa",
        description: "Deskripsi paket uji negatif.",
        price: -100_000,
        billingCycle: "SEMESTER",
        features: ["Fitur A"],
      };
      const emptyFeaturesPlan = {
        ...negativePricePlan,
        price: 100_000,
        features: ["   "],
      };

      // Act
      const actNegative = () => createPricingPlan(negativePricePlan);
      const actEmptyFeatures = () => createPricingPlan(emptyFeaturesPlan);

      // Assert
      expect(actNegative).toThrowError(CatalogDomainError);
      expect(actEmptyFeatures).toThrowError(CatalogDomainError);
    });
  });
});
