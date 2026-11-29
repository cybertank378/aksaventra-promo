import { getAppConfig } from "@/app/core/config/app-config";
import { getHttpClient } from "@/app/core/http/http-client";
import { getErrorMessage } from "@/app/core/utils/errorUtils";
import type { CatalogAuditEvent } from "@/modules/catalog/application/ports/audit-logger-port";
import type {
  CreateCatalogItemInput,
  DeleteCatalogItemInput,
  PublicCatalogFilter,
  UpdateCatalogItemInput,
} from "@/modules/catalog/application/schemas/catalog-input-schema";
import type { AdminCatalogSummary } from "@/modules/catalog/application/use-cases/get-admin-catalog-use-case";
import {
  type CatalogSnapshot,
  type CatalogSnapshotDTO,
  fromCatalogSnapshotDTO,
} from "@/modules/catalog/domain/catalog-snapshot";
import { CatalogDomainError } from "@/modules/catalog/domain/errors";

interface AdminCatalogApiResponse {
  readonly snapshot: CatalogSnapshotDTO;
  readonly summary: AdminCatalogSummary;
  readonly auditLogs: readonly CatalogAuditEvent[];
}

export interface HttpAdminCatalogPayload {
  readonly snapshot: CatalogSnapshot;
  readonly summary: AdminCatalogSummary;
  readonly auditLogs: readonly CatalogAuditEvent[];
}

export class HttpCatalogAdapter {
  private readonly baseUrl: string;

  constructor(baseUrl = getAppConfig().apiEndpoints.catalog) {
    this.baseUrl = baseUrl;
  }

  public async fetchPublicCatalog(filter?: PublicCatalogFilter): Promise<CatalogSnapshot> {
    try {
      const dto = await getHttpClient().get<CatalogSnapshotDTO>(this.baseUrl, {
        query: {
          category: filter?.category,
          search: filter?.search,
        },
        fallbackErrorMessage: "Gagal memuat katalog publik.",
      });
      return fromCatalogSnapshotDTO(dto);
    } catch (error) {
      throw new CatalogDomainError(
        "REPOSITORY_ERROR",
        getErrorMessage(error, "Gagal memuat katalog publik."),
      );
    }
  }

  public async fetchAdminCatalog(): Promise<HttpAdminCatalogPayload> {
    try {
      const payload = await getHttpClient().get<AdminCatalogApiResponse>(this.baseUrl, {
        query: { scope: "admin" },
        fallbackErrorMessage: "Gagal memuat data CMS. Pastikan Anda sudah login sebagai admin.",
      });
      return {
        snapshot: fromCatalogSnapshotDTO(payload.snapshot),
        summary: payload.summary,
        auditLogs: payload.auditLogs,
      };
    } catch (error) {
      throw new CatalogDomainError(
        "REPOSITORY_ERROR",
        getErrorMessage(error, "Gagal memuat data CMS. Pastikan Anda sudah login sebagai admin."),
      );
    }
  }

  public async createItem(input: CreateCatalogItemInput): Promise<void> {
    try {
      await getHttpClient().post(this.baseUrl, input, {
        fallbackErrorMessage: "Gagal menambahkan item katalog.",
      });
    } catch (error) {
      throw new CatalogDomainError(
        "VALIDATION_ERROR",
        getErrorMessage(error, "Gagal menambahkan item katalog."),
      );
    }
  }

  public async updateItem(input: UpdateCatalogItemInput): Promise<void> {
    try {
      await getHttpClient().put(this.baseUrl, input, {
        fallbackErrorMessage: "Gagal memperbarui item katalog.",
      });
    } catch (error) {
      throw new CatalogDomainError(
        "VALIDATION_ERROR",
        getErrorMessage(error, "Gagal memperbarui item katalog."),
      );
    }
  }

  public async deleteItem(input: DeleteCatalogItemInput): Promise<void> {
    try {
      await getHttpClient().delete(this.baseUrl, input, {
        fallbackErrorMessage: "Gagal menghapus item katalog.",
      });
    } catch (error) {
      throw new CatalogDomainError(
        "REPOSITORY_ERROR",
        getErrorMessage(error, "Gagal menghapus item katalog."),
      );
    }
  }
}
