import type { WelcomeRepositoryPort } from "@/modules/welcome/application/ports/welcome-repository-port";
import { updateWelcomeHeroInputSchema } from "@/modules/welcome/application/schemas/welcome-input-schema";
import { WelcomeDomainError } from "@/modules/welcome/domain/errors";
import { createWelcomeHero, type WelcomeHero } from "@/modules/welcome/domain/welcome-hero";

export class UpdateWelcomeHeroUseCase {
  constructor(private readonly repository: WelcomeRepositoryPort) {}

  public async execute(rawInput: unknown): Promise<WelcomeHero> {
    const parsed = updateWelcomeHeroInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message ?? "Data pembaruan hero Aksaventra tidak valid.";
      throw new WelcomeDomainError("VALIDATION_ERROR", message);
    }

    let current: WelcomeHero;
    try {
      current = await this.repository.getHero();
    } catch {
      throw new WelcomeDomainError(
        "REPOSITORY_ERROR",
        "Gagal membaca konten hero saat ini sebelum pembaruan.",
      );
    }

    const input = parsed.data;
    const updated = createWelcomeHero({
      badgeText: input.badgeText ?? current.badgeText,
      headline: input.headline ?? current.headline,
      subheadline: input.subheadline ?? current.subheadline,
      primaryCta: input.primaryCta ?? current.primaryCta,
      secondaryCta: input.secondaryCta ?? current.secondaryCta,
      metrics: input.metrics ?? current.metrics,
      updatedAt: new Date().toISOString(),
    });

    try {
      return await this.repository.saveHero(updated);
    } catch {
      throw new WelcomeDomainError(
        "REPOSITORY_ERROR",
        "Gagal menyimpan pembaruan konten hero Aksaventra.",
      );
    }
  }
}
