import type { CreateCatalogItemUseCase } from "@/modules/catalog/application/usecases/CreateCatalogItemUseCase";
import type {
  DeleteCatalogItemResult,
  DeleteCatalogItemUseCase,
} from "@/modules/catalog/application/usecases/DeleteCatalogItemUseCase";
import type {
  AdminCatalogResult,
  GetAdminCatalogUseCase,
} from "@/modules/catalog/application/usecases/GetAdminCatalogUseCase";
import type { GetCatalogItemByIdUseCase } from "@/modules/catalog/application/usecases/GetCatalogItemByIdUseCase";
import type { GetPublicCatalogUseCase } from "@/modules/catalog/application/usecases/GetPublicCatalogUseCase";
import type { UpdateCatalogItemUseCase } from "@/modules/catalog/application/usecases/UpdateCatalogItemUseCase";
import type { CatalogItem, CatalogSnapshot } from "@/modules/catalog/domain/entities/CatalogEntity";
import type { CatalogItemKind } from "@/modules/catalog/domain/value-objects/CatalogCode";

export class CatalogService {
  constructor(
    private readonly getPublicCatalogUseCase: GetPublicCatalogUseCase,
    private readonly getAdminCatalogUseCase: GetAdminCatalogUseCase,
    private readonly getCatalogItemByIdUseCase: GetCatalogItemByIdUseCase,
    private readonly createCatalogItemUseCase: CreateCatalogItemUseCase,
    private readonly updateCatalogItemUseCase: UpdateCatalogItemUseCase,
    private readonly deleteCatalogItemUseCase: DeleteCatalogItemUseCase,
  ) {}

  public getPublicCatalog(rawFilter?: unknown): Promise<CatalogSnapshot> {
    return this.getPublicCatalogUseCase.execute(rawFilter);
  }

  public getAdminCatalog(): Promise<AdminCatalogResult> {
    return this.getAdminCatalogUseCase.execute();
  }

  public getItemById(kind: CatalogItemKind, id: string): Promise<CatalogItem> {
    return this.getCatalogItemByIdUseCase.execute(kind, id);
  }

  public createItem(rawInput: unknown, actorRole = "CMS_ADMIN"): Promise<CatalogItem> {
    return this.createCatalogItemUseCase.execute(rawInput, actorRole);
  }

  public updateItem(rawInput: unknown, actorRole = "CMS_ADMIN"): Promise<CatalogItem> {
    return this.updateCatalogItemUseCase.execute(rawInput, actorRole);
  }

  public deleteItem(rawInput: unknown, actorRole = "CMS_ADMIN"): Promise<DeleteCatalogItemResult> {
    return this.deleteCatalogItemUseCase.execute(rawInput, actorRole);
  }
}
