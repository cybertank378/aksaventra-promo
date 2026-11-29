import type { CatalogItemKind } from "@/modules/catalog/domain/catalog-snapshot";
import type { PublicationStatus } from "@/modules/catalog/domain/publication-status";

export type CatalogAuditAction = "CREATE" | "UPDATE" | "DELETE";

/**
 * Structured ISO 27001 (Annex A.8.15) audit record for CMS catalog mutations.
 * Must never carry PII, session tokens, or credentials.
 */
export interface CatalogAuditEvent {
  readonly action: CatalogAuditAction;
  readonly resourceKind: CatalogItemKind;
  readonly resourceId: string;
  readonly actorRole: string;
  readonly previousStatus?: PublicationStatus;
  readonly nextStatus?: PublicationStatus;
  readonly timestamp: string;
}

export interface AuditLoggerPort {
  record(event: CatalogAuditEvent): Promise<void> | void;
}
