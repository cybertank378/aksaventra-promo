import type { WelcomeHero } from "@/modules/welcome/domain/welcome-hero";

export interface WelcomeRepositoryPort {
  getHero(): Promise<WelcomeHero>;
  saveHero(hero: WelcomeHero): Promise<WelcomeHero>;
}
