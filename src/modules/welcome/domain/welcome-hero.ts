import { WelcomeDomainError } from "@/modules/welcome/domain/errors";

const HTML_TAG_PATTERN = /<[^>]*>/g;
const DANGEROUS_URI_PATTERN = /(?:javascript|vbscript|data)\s*:/gi;

function stripControlCharacters(raw: string): string {
  let result = "";
  for (let index = 0; index < raw.length; index += 1) {
    const code = raw.charCodeAt(index);
    const isAllowedWhitespace = code === 9 || code === 10 || code === 13;
    const isControl = (code < 32 && !isAllowedWhitespace) || code === 127;
    if (!isControl) {
      result += raw[index] ?? "";
    }
  }
  return result;
}

function sanitizeWelcomeText(raw: string): string {
  return stripControlCharacters(raw)
    .replace(HTML_TAG_PATTERN, "")
    .replace(DANGEROUS_URI_PATTERN, "")
    .replace(/\s+/g, " ")
    .trim();
}

function assertSafeCtaTarget(rawTarget: string): string {
  const trimmed = rawTarget.trim();
  const isAnchor = trimmed.startsWith("#") && trimmed.length > 1;
  const isInternalPath =
    trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.startsWith("/\\");

  if (!isAnchor && !isInternalPath) {
    throw new WelcomeDomainError(
      "INVALID_CTA",
      `Target CTA tidak valid atau tidak aman: "${trimmed}". Gunakan anchor (#...) atau path internal (/...).`,
    );
  }

  return trimmed;
}

export interface HeroMetric {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly detail: string;
}

export interface HeroCta {
  readonly label: string;
  readonly target: string;
}

export interface WelcomeHero {
  readonly badgeText: string;
  readonly headline: string;
  readonly subheadline: string;
  readonly primaryCta: HeroCta;
  readonly secondaryCta: HeroCta;
  readonly metrics: readonly HeroMetric[];
  readonly updatedAt: string;
}

export type WelcomeHeroDTO = WelcomeHero;

export interface CreateWelcomeHeroParams {
  readonly badgeText: string;
  readonly headline: string;
  readonly subheadline: string;
  readonly primaryCta: HeroCta;
  readonly secondaryCta: HeroCta;
  readonly metrics: readonly HeroMetric[];
  readonly updatedAt?: string;
}

export function createWelcomeHero(params: CreateWelcomeHeroParams): WelcomeHero {
  const badgeText = sanitizeWelcomeText(params.badgeText);
  if (badgeText.length < 3) {
    throw new WelcomeDomainError(
      "INVALID_HERO_CONTENT",
      "Label badge hero wajib diisi minimal 3 karakter.",
    );
  }

  const headline = sanitizeWelcomeText(params.headline);
  if (headline.length < 10) {
    throw new WelcomeDomainError(
      "INVALID_HERO_CONTENT",
      "Headline hero Aksaventra wajib diisi minimal 10 karakter.",
    );
  }

  const subheadline = sanitizeWelcomeText(params.subheadline);
  if (subheadline.length < 15) {
    throw new WelcomeDomainError(
      "INVALID_HERO_CONTENT",
      "Subheadline hero Aksaventra wajib diisi minimal 15 karakter.",
    );
  }

  const primaryLabel = sanitizeWelcomeText(params.primaryCta.label);
  const secondaryLabel = sanitizeWelcomeText(params.secondaryCta.label);
  if (primaryLabel.length < 2 || secondaryLabel.length < 2) {
    throw new WelcomeDomainError("INVALID_CTA", "Label tombol CTA wajib diisi minimal 2 karakter.");
  }

  const primaryCta: HeroCta = Object.freeze({
    label: primaryLabel,
    target: assertSafeCtaTarget(params.primaryCta.target),
  });

  const secondaryCta: HeroCta = Object.freeze({
    label: secondaryLabel,
    target: assertSafeCtaTarget(params.secondaryCta.target),
  });

  if (params.metrics.length === 0) {
    throw new WelcomeDomainError(
      "INVALID_METRIC",
      "Minimal satu metrik keunggulan wajib tersedia.",
    );
  }

  const sanitizedMetrics: HeroMetric[] = params.metrics.map((metric) => {
    const id = metric.id.trim().replace(/[^a-zA-Z0-9_-]/g, "");
    const label = sanitizeWelcomeText(metric.label);
    const value = sanitizeWelcomeText(metric.value);
    const detail = sanitizeWelcomeText(metric.detail);

    if (id.length < 2 || label.length < 2 || value.length < 1 || detail.length < 3) {
      throw new WelcomeDomainError(
        "INVALID_METRIC",
        "Setiap metrik hero wajib memiliki ID, label, nilai, dan deskripsi singkat yang valid.",
      );
    }

    return Object.freeze({ id, label, value, detail });
  });

  return Object.freeze({
    badgeText,
    headline,
    subheadline,
    primaryCta,
    secondaryCta,
    metrics: Object.freeze(sanitizedMetrics),
    updatedAt: params.updatedAt ?? new Date().toISOString(),
  });
}

export function toWelcomeHeroDTO(hero: WelcomeHero): WelcomeHeroDTO {
  return {
    badgeText: hero.badgeText,
    headline: hero.headline,
    subheadline: hero.subheadline,
    primaryCta: { ...hero.primaryCta },
    secondaryCta: { ...hero.secondaryCta },
    metrics: hero.metrics.map((metric) => ({ ...metric })),
    updatedAt: hero.updatedAt,
  };
}
