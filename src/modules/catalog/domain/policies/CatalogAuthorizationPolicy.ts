import { CatalogDomainError } from "@/modules/catalog/domain/entities/CatalogEntity";
import type { PublicationStatus } from "@/modules/catalog/domain/value-objects/CatalogCode";

/**
 * ISO/IEC 27001 Annex A.5.15 domain policy for CMS catalog mutations & public publication gating.
 */
export class CatalogAuthorizationPolicy {
  public assertAdminRole(actorRole: string, actionLabel: string): void {
    if (actorRole !== "CMS_ADMIN") {
      throw new CatalogDomainError(
        "FORBIDDEN",
        `Hanya administrator CMS_ADMIN yang berwenang ${actionLabel}.`,
      );
    }
  }

  public isPubliclyVisible(status: PublicationStatus): boolean {
    return status === "PUBLISHED";
  }
}
