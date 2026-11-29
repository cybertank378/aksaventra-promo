import type { WelcomeRepositoryPort } from "@/modules/welcome/application/ports/welcome-repository-port";
import { WelcomeDomainError } from "@/modules/welcome/domain/errors";
import type { WelcomeHero } from "@/modules/welcome/domain/welcome-hero";

export class GetWelcomeHeroUseCase {
  constructor(private readonly repository: WelcomeRepositoryPort) {}

  public async execute(): Promise<WelcomeHero> {
    try {
      return await this.repository.getHero();
    } catch (error) {
      if (error instanceof WelcomeDomainError) {
        throw error;
      }
      throw new WelcomeDomainError(
        "REPOSITORY_ERROR",
        "Gagal mengambil konten hero Aksaventra dari penyimpanan.",
      );
    }
  }
}
