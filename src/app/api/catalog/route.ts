import type { NextRequest } from "next/server";
import { getCmsSessionManager } from "@/app/core/auth/cms-session-manager";
import { getCsrfGuard } from "@/app/core/auth/csrf-guard";
import { DomainError } from "@/app/core/errors/DomainError";
import { HttpResultHandler } from "@/app/core/utils/HttpResultHandler";
import { CreateCatalogItemUseCase } from "@/modules/catalog/application/use-cases/create-catalog-item-use-case";
import { DeleteCatalogItemUseCase } from "@/modules/catalog/application/use-cases/delete-catalog-item-use-case";
import { GetAdminCatalogUseCase } from "@/modules/catalog/application/use-cases/get-admin-catalog-use-case";
import { GetPublicCatalogUseCase } from "@/modules/catalog/application/use-cases/get-public-catalog-use-case";
import { UpdateCatalogItemUseCase } from "@/modules/catalog/application/use-cases/update-catalog-item-use-case";
import {
  type CatalogItem,
  toCatalogSnapshotDTO,
  toPricingPlanDTO,
  toProductOverviewDTO,
  toSchoolServiceDTO,
} from "@/modules/catalog/domain/catalog-snapshot";
import {
  resolveCatalogAuditLogger,
  resolveCatalogRepository,
} from "@/modules/catalog/infrastructure/catalog-repository-factory";

function serializeCatalogItem(item: CatalogItem) {
  if (item.kind === "product") {
    return { kind: item.kind, data: toProductOverviewDTO(item.data) };
  }
  if (item.kind === "service") {
    return { kind: item.kind, data: toSchoolServiceDTO(item.data) };
  }
  return { kind: item.kind, data: toPricingPlanDTO(item.data) };
}

export async function GET(request: NextRequest) {
  const repository = resolveCatalogRepository();
  const scope = request.nextUrl.searchParams.get("scope");

  if (scope === "admin") {
    const session = getCmsSessionManager().verifySessionFromRequest(request);
    if (!session) {
      return HttpResultHandler.handleError(
        DomainError.unauthorized("Autentikasi admin CMS diperlukan."),
      );
    }

    try {
      const useCase = new GetAdminCatalogUseCase(repository);
      const result = await useCase.execute();
      const auditLogger = resolveCatalogAuditLogger();
      const auditLogs = await auditLogger.getRecentEntries(30);

      return HttpResultHandler.jsonNoStore({
        snapshot: toCatalogSnapshotDTO(result.snapshot),
        summary: result.summary,
        auditLogs,
      });
    } catch (error) {
      return HttpResultHandler.handleError(error);
    }
  }

  const category = request.nextUrl.searchParams.get("category") ?? undefined;
  const search = request.nextUrl.searchParams.get("search") ?? undefined;

  try {
    const useCase = new GetPublicCatalogUseCase(repository);
    const snapshot = await useCase.execute(category || search ? { category, search } : undefined);

    return HttpResultHandler.jsonNoStore(toCatalogSnapshotDTO(snapshot), 200);
  } catch (error) {
    return HttpResultHandler.handleError(error);
  }
}

export async function POST(request: NextRequest) {
  const auth = getCsrfGuard().authorizeCmsMutation(request);
  if (!auth.ok) {
    return auth.response;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return HttpResultHandler.handleError(DomainError.badRequest("Body JSON tidak valid."));
  }

  try {
    const useCase = new CreateCatalogItemUseCase(
      resolveCatalogRepository(),
      resolveCatalogAuditLogger(),
    );
    const created = await useCase.execute(body, auth.session.role);
    return HttpResultHandler.jsonNoStore(serializeCatalogItem(created), 201);
  } catch (error) {
    return HttpResultHandler.handleError(error);
  }
}

export async function PUT(request: NextRequest) {
  const auth = getCsrfGuard().authorizeCmsMutation(request);
  if (!auth.ok) {
    return auth.response;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return HttpResultHandler.handleError(DomainError.badRequest("Body JSON tidak valid."));
  }

  try {
    const useCase = new UpdateCatalogItemUseCase(
      resolveCatalogRepository(),
      resolveCatalogAuditLogger(),
    );
    const updated = await useCase.execute(body, auth.session.role);
    return HttpResultHandler.jsonNoStore(serializeCatalogItem(updated), 200);
  } catch (error) {
    return HttpResultHandler.handleError(error);
  }
}

export async function DELETE(request: NextRequest) {
  const auth = getCsrfGuard().authorizeCmsMutation(request);
  if (!auth.ok) {
    return auth.response;
  }

  const queryKind = request.nextUrl.searchParams.get("kind");
  const queryId = request.nextUrl.searchParams.get("id");

  let payload: unknown;
  if (queryKind && queryId) {
    payload = { kind: queryKind, id: queryId };
  } else {
    try {
      payload = await request.json();
    } catch {
      return HttpResultHandler.handleError(
        DomainError.badRequest("Parameter kind dan id wajib disertakan."),
      );
    }
  }

  try {
    const useCase = new DeleteCatalogItemUseCase(
      resolveCatalogRepository(),
      resolveCatalogAuditLogger(),
    );
    const result = await useCase.execute(payload, auth.session.role);
    return HttpResultHandler.jsonNoStore(result, 200);
  } catch (error) {
    return HttpResultHandler.handleError(error);
  }
}
