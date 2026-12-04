import { existsSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import argon2 from "argon2";
import { Pool } from "pg";
import { normalizeArgon2idHashEnv } from "../src/core/env";
import { PrismaClient } from "../src/generated/prisma/client";
import { createInitialCatalogSeed } from "../src/modules/catalog/infrastructure/repo/CatalogSeedData";
import { createInitialInquirySeed } from "../src/modules/inquiry/infrastructure/repo/InquiryRepository";

function loadEnvIfPresent(filePath: string): void {
  if (existsSync(filePath) && typeof process.loadEnvFile === "function") {
    process.loadEnvFile(filePath);
  }
}

loadEnvIfPresent(".env.local");
loadEnvIfPresent(".env");

async function seedDatabase(): Promise<void> {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error("DATABASE_URL wajib diatur di environment sebelum menjalankan prisma/seed.ts.");
  }

  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    const catalogSeed = createInitialCatalogSeed();

    for (const product of catalogSeed.products) {
      await prisma.productOverviewRecord.upsert({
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
    }

    for (const service of catalogSeed.services) {
      await prisma.schoolServiceRecord.upsert({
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
    }

    await prisma.pricingPlanRecord.deleteMany({
      where: {
        id: {
          in: ["plan-rintisan", "plan-sekolah-unggulan"],
        },
      },
    });

    for (const plan of catalogSeed.pricingPlans) {
      await prisma.pricingPlanRecord.upsert({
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
    }

    const inquirySeed = createInitialInquirySeed();

    for (const content of catalogSeed.siteContents) {
      await prisma.siteContentRecord.upsert({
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
    }
    for (const inquiry of inquirySeed) {
      await prisma.schoolInquiryRecord.upsert({
        where: { id: inquiry.id },
        create: {
          id: inquiry.id,
          requestType: inquiry.requestType,
          schoolName: inquiry.schoolName,
          contactName: inquiry.contactName,
          email: inquiry.email,
          phone: inquiry.phone,
          studentCount: inquiry.studentCount,
          topic: inquiry.topic,
          selectedPlanOrService: inquiry.selectedPlanOrService,
          preferredSchedule: inquiry.preferredSchedule,
          notes: inquiry.notes,
          status: inquiry.status,
          customerId: inquiry.customerId,
        },
        update: {
          requestType: inquiry.requestType,
          selectedPlanOrService: inquiry.selectedPlanOrService,
          preferredSchedule: inquiry.preferredSchedule,
          status: inquiry.status,
          notes: inquiry.notes,
        },
      });
    }

    const adminEmail = process.env.CMS_ADMIN_EMAIL?.trim().toLowerCase();
    const adminPasswordHash =
      normalizeArgon2idHashEnv(process.env.CMS_ADMIN_PASSWORD_HASH_B64) ??
      normalizeArgon2idHashEnv(process.env.CMS_ADMIN_PASSWORD_HASH);
    const adminPlainPassword = process.env.CMS_ADMIN_INITIAL_PASSWORD?.trim();

    if (adminEmail && (adminPasswordHash?.startsWith("$argon2id$") || adminPlainPassword)) {
      const resolvedHash = adminPasswordHash?.startsWith("$argon2id$")
        ? adminPasswordHash
        : await argon2.hash(adminPlainPassword ?? "", {
            type: argon2.argon2id,
            memoryCost: 19_456,
            timeCost: 2,
            parallelism: 1,
            raw: false,
          });

      await prisma.cmsAdminUserRecord.upsert({
        where: { email: adminEmail },
        create: {
          email: adminEmail,
          passwordHash: resolvedHash,
          role: "CMS_ADMIN",
          isActive: true,
        },
        update: {
          passwordHash: resolvedHash,
          isActive: true,
        },
      });
    }

    console.info("Aksaventra PostgreSQL seed completed successfully.");
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

seedDatabase().catch((error: unknown) => {
  console.error(
    "Failed to seed Aksaventra database:",
    error instanceof Error ? error.message : "Unknown error",
  );
  process.exitCode = 1;
});
