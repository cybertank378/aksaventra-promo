import type { NextRequest } from "next/server";
import type { CmsSessionManager } from "@/core/auth/cms-session-manager";
import type { CsrfGuard } from "@/core/auth/csrf-guard";
import { BaseController } from "@/core/base/BaseController";
import { DomainError } from "@/core/errors/DomainError";
import {
  createCatalogItemInputSchema,
  deleteCatalogItemInputSchema,
  publicCatalogFilterSchema,
  updateCatalogItemInputSchema,
} from "@/modules/catalog/application/schemas/catalog-input-schema";
import type { CreateCatalogItemUseCase } from "@/modules/catalog/application/use-cases/create-catalog-item-use-case";
import type { DeleteCatalogItemUseCase } from "@/modules/catalog/application/use-cases/delete-catalog-item-use-case";
import type { GetAdminCatalogUseCase } from "@/modules/catalog/application/use-cases/get-admin-catalog-use-case";
import type { GetPublicCatalogUseCase } from "@/modules/catalog/application/use-cases/get-public-catalog-use-case";
import type { UpdateCatalogItemUseCase } from "@/modules/catalog/application/use-cases/update-catalog-item-use-case";
import {
  type CatalogItem,
  toCatalogSnapshotDTO,
  toPricingPlanDTO,
  toProductOverviewDTO,
  toSchoolServiceDTO,
  toSiteContentBlockDTO,
} from "@/modules/catalog/domain/catalog-snapshot";
import type { ReadableAuditLoggerPort } from "@/modules/catalog/infrastructure/catalog-repository-factory";

export interface CatalogControllerDeps {
  readonly getPublicCatalogUseCase: GetPublicCatalogUseCase;
  readonly getAdminCatalogUseCase: GetAdminCatalogUseCase;
  readonly createCatalogItemUseCase: CreateCatalogItemUseCase;
  readonly updateCatalogItemUseCase: UpdateCatalogItemUseCase;
  readonly deleteCatalogItemUseCase: DeleteCatalogItemUseCase;
  readonly auditLogger: ReadableAuditLoggerPort;
  readonly sessionManager: CmsSessionManager;
  readonly csrfGuard: CsrfGuard;
}

function serializeCatalogItem(item: CatalogItem) {
  if (item.kind === "product") {
    return { kind: item.kind, data: toProductOverviewDTO(item.data) };
  }
  if (item.kind === "service") {
    return { kind: item.kind, data: toSchoolServiceDTO(item.data) };
  }
  if (item.kind === "content") {
    return { kind: item.kind, data: toSiteContentBlockDTO(item.data) };
  }
  return { kind: item.kind, data: toPricingPlanDTO(item.data) };
}

/**
 * Primary HTTP Adapter Controller for /api/catalog.
 * Enforces session RBAC, Same-Origin/CSRF verification, and strict Zod boundary validation
 * before delegating to catalog application use cases.
 */
export class CatalogController extends BaseController {
  private readonly getPublicCatalogUseCase: GetPublicCatalogUseCase;
  private readonly getAdminCatalogUseCase: GetAdminCatalogUseCase;
  private readonly createCatalogItemUseCase: CreateCatalogItemUseCase;
  private readonly updateCatalogItemUseCase: UpdateCatalogItemUseCase;
  private readonly deleteCatalogItemUseCase: DeleteCatalogItemUseCase;
  private readonly auditLogger: ReadableAuditLoggerPort;
  private readonly sessionManager: CmsSessionManager;
  private readonly csrfGuard: CsrfGuard;

  public constructor(deps: CatalogControllerDeps) {
    super();
    this.getPublicCatalogUseCase = deps.getPublicCatalogUseCase;
    this.getAdminCatalogUseCase = deps.getAdminCatalogUseCase;
    this.createCatalogItemUseCase = deps.createCatalogItemUseCase;
    this.updateCatalogItemUseCase = deps.updateCatalogItemUseCase;
    this.deleteCatalogItemUseCase = deps.deleteCatalogItemUseCase;
    this.auditLogger = deps.auditLogger;
    this.sessionManager = deps.sessionManager;
    this.csrfGuard = deps.csrfGuard;
  }

  public async handleGet(request: NextRequest) {
    const scope = request.nextUrl.searchParams.get("scope");

    if (scope === "admin") {
      const session = this.sessionManager.verifySessionFromRequest(request);
      if (session?.role !== "CMS_ADMIN") {
        return this.handleError(DomainError.unauthorized("Autentikasi admin CMS diperlukan."));
      }

      try {
        const result = await this.getAdminCatalogUseCase.execute();
        const auditLogs = await this.auditLogger.getRecentEntries(30);

        return this.okNoStore({
          snapshot: toCatalogSnapshotDTO(result.snapshot),
          summary: result.summary,
          auditLogs,
        });
      } catch (error) {
        return this.handleError(error);
      }
    }

    const category = request.nextUrl.searchParams.get("category") ?? undefined;
    const search = request.nextUrl.searchParams.get("search") ?? undefined;
    const rawFilter = category || search ? { category, search } : undefined;

    if (rawFilter) {
      const parsedFilter = publicCatalogFilterSchema.safeParse(rawFilter);
      if (!parsedFilter.success) {
        return this.handleError(
          DomainError.badRequest(
            parsedFilter.error.issues[0]?.message ?? "Parameter filter katalog tidak valid.",
          ),
        );
      }
    }

    try {
      const snapshot = await this.getPublicCatalogUseCase.execute(rawFilter);
      return this.okNoStore(toCatalogSnapshotDTO(snapshot), 200);
    } catch (error) {
      return this.handleError(error);
    }
  }

  public async handlePost(request: NextRequest) {
    const auth = this.csrfGuard.authorizeCmsMutation(request);
    if (!auth.ok) {
      return auth.response;
    }

    const bodyResult = await this.parseJsonBody(request, "Body JSON tidak valid.");
    if (!bodyResult.ok) {
      return bodyResult.response;
    }

    const parsedBody = createCatalogItemInputSchema.safeParse(bodyResult.data);
    if (!parsedBody.success) {
      return this.handleError(
        DomainError.badRequest(
          parsedBody.error.issues[0]?.message ?? "Payload pembuatan item katalog tidak valid.",
        ),
      );
    }

    try {
      const created = await this.createCatalogItemUseCase.execute(
        parsedBody.data,
        auth.session.role,
      );
      return this.okNoStore(serializeCatalogItem(created), 201);
    } catch (error) {
      return this.handleError(error);
    }
  }

  public async handlePut(request: NextRequest) {
    const auth = this.csrfGuard.authorizeCmsMutation(request);
    if (!auth.ok) {
      return auth.response;
    }

    const bodyResult = await this.parseJsonBody(request, "Body JSON tidak valid.");
    if (!bodyResult.ok) {
      return bodyResult.response;
    }

    const parsedBody = updateCatalogItemInputSchema.safeParse(bodyResult.data);
    if (!parsedBody.success) {
      return this.handleError(
        DomainError.badRequest(
          parsedBody.error.issues[0]?.message ?? "Payload pembaruan item katalog tidak valid.",
        ),
      );
    }

    try {
      const updated = await this.updateCatalogItemUseCase.execute(
        parsedBody.data,
        auth.session.role,
      );
      return this.okNoStore(serializeCatalogItem(updated), 200);
    } catch (error) {
      return this.handleError(error);
    }
  }

  public async handleDelete(request: NextRequest) {
    const auth = this.csrfGuard.authorizeCmsMutation(request);
    if (!auth.ok) {
      return auth.response;
    }

    const queryKind = request.nextUrl.searchParams.get("kind");
    const queryId = request.nextUrl.searchParams.get("id");

    let payload: unknown;
    if (queryKind && queryId) {
      payload = { kind: queryKind, id: queryId };
    } else {
      const bodyResult = await this.parseJsonBody(
        request,
        "Parameter kind dan id wajib disertakan.",
      );
      if (!bodyResult.ok) {
        return bodyResult.response;
      }
      payload = bodyResult.data;
    }

    const parsedPayload = deleteCatalogItemInputSchema.safeParse(payload);
    if (!parsedPayload.success) {
      return this.handleError(
        DomainError.badRequest(
          parsedPayload.error.issues[0]?.message ??
            "Parameter penghapusan item katalog tidak valid.",
        ),
      );
    }

    try {
      const result = await this.deleteCatalogItemUseCase.execute(
        parsedPayload.data,
        auth.session.role,
      );
      return this.okNoStore(result, 200);
    } catch (error) {
      return this.handleError(error);
    }
  }
}
