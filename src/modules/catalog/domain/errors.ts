export type CatalogErrorCode =
  | "INVALID_MONEY"
  | "INVALID_CURRENCY"
  | "INVALID_SERVICE_CATEGORY"
  | "INVALID_PUBLICATION_STATUS"
  | "INVALID_BILLING_CYCLE"
  | "INVALID_ENTITY_FIELD"
  | "ITEM_NOT_FOUND"
  | "DUPLICATE_ID"
  | "FORBIDDEN"
  | "VALIDATION_ERROR"
  | "REPOSITORY_ERROR";

export class CatalogDomainError extends Error {
  public readonly code: CatalogErrorCode;

  constructor(code: CatalogErrorCode, message: string) {
    super(message);
    this.name = "CatalogDomainError";
    this.code = code;
    Object.setPrototypeOf(this, CatalogDomainError.prototype);
  }
}
