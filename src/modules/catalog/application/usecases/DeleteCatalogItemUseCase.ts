import { CatalogDomainError } from "@/modules/catalog/domain/entities/CatalogEntity";
import type {
  AuditLoggerPort,
  CatalogRepositoryPort,
} from "@/modules/catalog/domain/interfaces/CatalogInterfaces";
import { CatalogAuthorizationPolicy } from "@/modules/catalog/domain/policies/CatalogAuthorizationPolicy";
import type { CatalogItemKind } from "@/modules/catalog/domain/value-objects/CatalogCode";
import { deleteCatalogItemInputSchema } from "@/modules/catalog/infrastructure/validators/catalog.validator";

export interface DeleteCatalogItemResult {
  readonly kind: CatalogItemKind;
  readonly id: string;
  readonly deleted: true;
}

export class DeleteCatalogItemUseCase {
  private readonly policy = new CatalogAuthorizationPolicy();

  constructor(
    private readonly repository: CatalogRepositoryPort,
    private readonly auditLogger?: AuditLoggerPort,
  ) {}

  public async execute(
    rawInput: unknown,
    actorRole = "CMS_ADMIN",
  ): Promise<DeleteCatalogItemResult> {
    this.policy.assertAdminRole(actorRole, "menghapus item katalog");

    const parsed = deleteCatalogItemInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message ?? "Parameter penghapusan item katalog tidak valid.";
      throw new CatalogDomainError("VALIDATION_ERROR", message);
    }

    const { kind, id } = parsed.data;
    const now = new Date().toISOString();

    let deleted: boolean;
    try {
      if (kind === "product") {
        deleted = await this.repository.deleteProduct(id);
      } else if (kind === "service") {
        deleted = await this.repository.deleteService(id);
      } else {
        deleted = await this.repository.deletePricingPlan(id);
      }
    } catch {
      throw new CatalogDomainError(
        "REPOSITORY_ERROR",
        "Gagal menghapus item katalog dari penyimpanan.",
      );
    }

    if (!deleted) {
      throw new CatalogDomainError(
        "ITEM_NOT_FOUND",
        `Item katalog (${kind}) dengan ID "${id}" tidak ditemukan.`,
      );
    }

    await this.auditLogger?.record({
      action: "DELETE",
      resourceKind: kind,
      resourceId: id,
      actorRole,
      timestamp: now,
    });

    return Object.freeze({ kind, id, deleted: true });
  }
}
