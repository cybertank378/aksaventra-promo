import { getCmsSessionManager } from "@/core/auth/cms-session-manager";
import { getCsrfGuard } from "@/core/auth/csrf-guard";
import { CreateCatalogItemUseCase } from "@/modules/catalog/application/use-cases/create-catalog-item-use-case";
import { DeleteCatalogItemUseCase } from "@/modules/catalog/application/use-cases/delete-catalog-item-use-case";
import { GetAdminCatalogUseCase } from "@/modules/catalog/application/use-cases/get-admin-catalog-use-case";
import { GetPublicCatalogUseCase } from "@/modules/catalog/application/use-cases/get-public-catalog-use-case";
import { UpdateCatalogItemUseCase } from "@/modules/catalog/application/use-cases/update-catalog-item-use-case";
import {
  resolveCatalogAuditLogger,
  resolveCatalogRepository,
} from "@/modules/catalog/infrastructure/catalog-repository-factory";
import { CatalogController } from "@/modules/catalog/infrastructure/controllers/catalog-controller";

/**
 * Composition root factory for /api/catalog.
 */
export function makeCatalogController(): CatalogController {
  const repository = resolveCatalogRepository();
  const auditLogger = resolveCatalogAuditLogger();

  return new CatalogController({
    getPublicCatalogUseCase: new GetPublicCatalogUseCase(repository),
    getAdminCatalogUseCase: new GetAdminCatalogUseCase(repository),
    createCatalogItemUseCase: new CreateCatalogItemUseCase(repository, auditLogger),
    updateCatalogItemUseCase: new UpdateCatalogItemUseCase(repository, auditLogger),
    deleteCatalogItemUseCase: new DeleteCatalogItemUseCase(repository, auditLogger),
    auditLogger,
    sessionManager: getCmsSessionManager(),
    csrfGuard: getCsrfGuard(),
  });
}
