import { z } from "zod";

const ctaSchema = z
  .object({
    label: z.string().trim().min(2, "Label CTA minimal 2 karakter.").max(60),
    target: z
      .string()
      .trim()
      .min(2)
      .max(120)
      .refine(
        (value) =>
          value.startsWith("#") ||
          (value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\")),
        "Target CTA harus berupa anchor (#...) atau path internal (/...).",
      ),
  })
  .strict();

const metricSchema = z
  .object({
    id: z
      .string()
      .trim()
      .min(2)
      .max(48)
      .regex(/^[a-zA-Z0-9_-]+$/),
    label: z.string().trim().min(2).max(80),
    value: z.string().trim().min(1).max(40),
    detail: z.string().trim().min(3).max(160),
  })
  .strict();

export const updateWelcomeHeroInputSchema = z
  .object({
    badgeText: z.string().trim().min(3).max(80).optional(),
    headline: z.string().trim().min(10).max(180).optional(),
    subheadline: z.string().trim().min(15).max(400).optional(),
    primaryCta: ctaSchema.optional(),
    secondaryCta: ctaSchema.optional(),
    metrics: z.array(metricSchema).min(1).max(6).optional(),
  })
  .strict();

export type UpdateWelcomeHeroInput = z.infer<typeof updateWelcomeHeroInputSchema>;
