import {
  CatalogDomainError,
  type CatalogItem,
} from "@/modules/catalog/domain/entities/CatalogEntity";
import type { CatalogRepositoryPort } from "@/modules/catalog/domain/interfaces/CatalogInterfaces";
import {
  type CatalogItemKind,
  isSiteContentBlockId,
} from "@/modules/catalog/domain/value-objects/CatalogCode";

export class GetCatalogItemByIdUseCase {
  constructor(private readonly repository: CatalogRepositoryPort) {}

  public async execute(kind: CatalogItemKind, id: string): Promise<CatalogItem> {
    try {
      if (kind === "product") {
        const found = await this.repository.findProductById(id);
        if (found) {
          return { kind: "product", data: found };
        }
      } else if (kind === "service") {
        const found = await this.repository.findServiceById(id);
        if (found) {
          return { kind: "service", data: found };
        }
      } else if (kind === "pricing") {
        const found = await this.repository.findPricingPlanById(id);
        if (found) {
          return { kind: "pricing", data: found };
        }
      } else if (isSiteContentBlockId(id)) {
        const found = await this.repository.findSiteContentById(id);
        if (found) {
          return { kind: "content", data: found };
        }
      }
    } catch {
      throw new CatalogDomainError(
        "REPOSITORY_ERROR",
        "Gagal membaca detail item katalog dari penyimpanan.",
      );
    }

    throw new CatalogDomainError(
      "ITEM_NOT_FOUND",
      `Item katalog (${kind}) dengan ID "${id}" tidak ditemukan.`,
    );
  }
}
