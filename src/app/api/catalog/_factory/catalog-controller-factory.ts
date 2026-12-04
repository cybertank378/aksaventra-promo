import { getCmsSessionManager } from "@/core/auth/cms-session-manager";
import { getCsrfGuard } from "@/core/auth/csrf-guard";
import { CatalogService } from "@/modules/catalog/application/services/CatalogService";
import { CreateCatalogItemUseCase } from "@/modules/catalog/application/usecases/CreateCatalogItemUseCase";
import { DeleteCatalogItemUseCase } from "@/modules/catalog/application/usecases/DeleteCatalogItemUseCase";
import { GetAdminCatalogUseCase } from "@/modules/catalog/application/usecases/GetAdminCatalogUseCase";
import { GetCatalogItemByIdUseCase } from "@/modules/catalog/application/usecases/GetCatalogItemByIdUseCase";
import { GetPublicCatalogUseCase } from "@/modules/catalog/application/usecases/GetPublicCatalogUseCase";
import { UpdateCatalogItemUseCase } from "@/modules/catalog/application/usecases/UpdateCatalogItemUseCase";
import { CatalogController } from "@/modules/catalog/infrastructure/http/CatalogController";
import {
  resolveCatalogAuditLogger,
  resolveCatalogRepository,
} from "@/modules/catalog/infrastructure/repo/CatalogRepository";

/**
 * Composition root factory for /api/catalog.
 */
export function makeCatalogController(): CatalogController {
  const repository = resolveCatalogRepository();
  const auditLogger = resolveCatalogAuditLogger();
  const catalogService = new CatalogService(
    new GetPublicCatalogUseCase(repository),
    new GetAdminCatalogUseCase(repository),
    new GetCatalogItemByIdUseCase(repository),
    new CreateCatalogItemUseCase(repository, auditLogger),
    new UpdateCatalogItemUseCase(repository, auditLogger),
    new DeleteCatalogItemUseCase(repository, auditLogger),
  );

  return new CatalogController({
    catalogService,
    auditLogger,
    sessionManager: getCmsSessionManager(),
    csrfGuard: getCsrfGuard(),
  });
}
