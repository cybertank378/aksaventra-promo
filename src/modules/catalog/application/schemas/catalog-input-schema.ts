import { z } from "zod";
import { SUPPORTED_CURRENCIES } from "@/modules/catalog/domain/money";
import { BILLING_CYCLES } from "@/modules/catalog/domain/pricing-plan";
import { PRODUCT_ICON_KEYS } from "@/modules/catalog/domain/product-overview";
import { PUBLICATION_STATUSES } from "@/modules/catalog/domain/publication-status";
import { SCHOOL_SERVICE_CATEGORIES } from "@/modules/catalog/domain/school-service";

const identifierSchema = z
  .string()
  .trim()
  .min(2, "ID minimal 2 karakter.")
  .max(64, "ID maksimal 64 karakter.")
  .regex(/^[a-zA-Z0-9_-]+$/, "ID hanya boleh berisi huruf, angka, tanda hubung, atau garis bawah.");

const safeShortTextSchema = z
  .string()
  .trim()
  .min(3, "Teks wajib diisi minimal 3 karakter.")
  .max(160, "Teks maksimal 160 karakter.");

const safeLongTextSchema = z
  .string()
  .trim()
  .min(10, "Deskripsi wajib diisi minimal 10 karakter.")
  .max(1000, "Deskripsi maksimal 1000 karakter.");

const priceAmountSchema = z
  .number({ error: "Nominal harga harus berupa angka." })
  .finite("Nominal harga harus berupa angka valid.")
  .int("Nominal harga IDR harus bilangan bulat.")
  .min(0, "Nominal harga tidak boleh bernilai negatif.")
  .max(1_000_000_000_000, "Nominal harga melebihi batas maksimum.");

const currencySchema = z.enum(SUPPORTED_CURRENCIES).default("IDR");
const publicationStatusSchema = z.enum(PUBLICATION_STATUSES);

const featureListSchema = z
  .array(z.string().trim().min(2, "Setiap poin minimal 2 karakter.").max(180))
  .min(1, "Minimal satu poin keunggulan/fitur wajib diisi.")
  .max(12, "Maksimal 12 poin fitur.");

export const createProductOverviewInputSchema = z
  .object({
    kind: z.literal("product"),
    id: identifierSchema.optional(),
    title: safeShortTextSchema,
    tagline: safeShortTextSchema,
    summary: safeLongTextSchema,
    iconKey: z.enum(PRODUCT_ICON_KEYS),
    highlights: featureListSchema,
    status: publicationStatusSchema.default("PUBLISHED"),
  })
  .strict();

export const updateProductOverviewInputSchema = z
  .object({
    kind: z.literal("product"),
    id: identifierSchema,
    title: safeShortTextSchema.optional(),
    tagline: safeShortTextSchema.optional(),
    summary: safeLongTextSchema.optional(),
    iconKey: z.enum(PRODUCT_ICON_KEYS).optional(),
    highlights: featureListSchema.optional(),
    status: publicationStatusSchema.optional(),
  })
  .strict();

export const createSchoolServiceInputSchema = z
  .object({
    kind: z.literal("service"),
    id: identifierSchema.optional(),
    name: safeShortTextSchema,
    category: z.enum(SCHOOL_SERVICE_CATEGORIES, {
      error: "Kategori jasa sekolah tidak valid.",
    }),
    shortDescription: safeLongTextSchema,
    estimatedDuration: z
      .string()
      .trim()
      .min(2, "Estimasi durasi wajib diisi.")
      .max(80, "Estimasi durasi maksimal 80 karakter."),
    priceAmount: priceAmountSchema,
    currency: currencySchema,
    status: publicationStatusSchema.default("DRAFT"),
  })
  .strict();

export const updateSchoolServiceInputSchema = z
  .object({
    kind: z.literal("service"),
    id: identifierSchema,
    name: safeShortTextSchema.optional(),
    category: z
      .enum(SCHOOL_SERVICE_CATEGORIES, {
        error: "Kategori jasa sekolah tidak valid.",
      })
      .optional(),
    shortDescription: safeLongTextSchema.optional(),
    estimatedDuration: z.string().trim().min(2).max(80).optional(),
    priceAmount: priceAmountSchema.optional(),
    currency: z.enum(SUPPORTED_CURRENCIES).optional(),
    status: publicationStatusSchema.optional(),
  })
  .strict();

export const createPricingPlanInputSchema = z
  .object({
    kind: z.literal("pricing"),
    id: identifierSchema.optional(),
    name: safeShortTextSchema,
    schoolTarget: safeShortTextSchema,
    description: z
      .string()
      .trim()
      .min(5, "Deskripsi paket minimal 5 karakter.")
      .max(400, "Deskripsi paket maksimal 400 karakter."),
    priceAmount: priceAmountSchema,
    currency: currencySchema,
    billingCycle: z.enum(BILLING_CYCLES, {
      error: "Siklus penagihan tidak valid.",
    }),
    features: featureListSchema,
    isPopular: z.boolean().default(false),
    status: publicationStatusSchema.default("PUBLISHED"),
  })
  .strict();

export const updatePricingPlanInputSchema = z
  .object({
    kind: z.literal("pricing"),
    id: identifierSchema,
    name: safeShortTextSchema.optional(),
    schoolTarget: safeShortTextSchema.optional(),
    description: z.string().trim().min(5).max(400).optional(),
    priceAmount: priceAmountSchema.optional(),
    currency: z.enum(SUPPORTED_CURRENCIES).optional(),
    billingCycle: z.enum(BILLING_CYCLES).optional(),
    features: featureListSchema.optional(),
    isPopular: z.boolean().optional(),
    status: publicationStatusSchema.optional(),
  })
  .strict();

export const createCatalogItemInputSchema = z.discriminatedUnion("kind", [
  createProductOverviewInputSchema,
  createSchoolServiceInputSchema,
  createPricingPlanInputSchema,
]);

export const updateCatalogItemInputSchema = z.discriminatedUnion("kind", [
  updateProductOverviewInputSchema,
  updateSchoolServiceInputSchema,
  updatePricingPlanInputSchema,
]);

export const deleteCatalogItemInputSchema = z
  .object({
    kind: z.enum(["product", "service", "pricing"]),
    id: identifierSchema,
  })
  .strict();

export const publicCatalogFilterSchema = z
  .object({
    category: z.enum(SCHOOL_SERVICE_CATEGORIES).optional(),
    search: z.string().trim().max(120).optional(),
  })
  .strict();

export const schoolInquiryInputSchema = z
  .object({
    schoolName: safeShortTextSchema,
    contactName: safeShortTextSchema,
    email: z.string().trim().email("Alamat email sekolah tidak valid.").max(120),
    phone: z
      .string()
      .trim()
      .min(8, "Nomor WhatsApp/telepon minimal 8 digit.")
      .max(20, "Nomor telepon maksimal 20 karakter.")
      .regex(/^[0-9+\-\s()]+$/, "Nomor telepon hanya boleh berisi angka dan simbol +, -, ()."),
    studentCount: z.string().trim().min(1, "Perkiraan jumlah siswa wajib dipilih.").max(60),
    topic: safeShortTextSchema,
    notes: z.string().trim().max(600).optional(),
  })
  .strict();

export type CreateCatalogItemInput = z.infer<typeof createCatalogItemInputSchema>;
export type UpdateCatalogItemInput = z.infer<typeof updateCatalogItemInputSchema>;
export type DeleteCatalogItemInput = z.infer<typeof deleteCatalogItemInputSchema>;
export type PublicCatalogFilter = z.infer<typeof publicCatalogFilterSchema>;
export type SchoolInquiryInput = z.infer<typeof schoolInquiryInputSchema>;
