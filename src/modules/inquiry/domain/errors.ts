export type InquiryErrorCode =
  | "INVALID_INQUIRY_FIELD"
  | "INVALID_INQUIRY_STATUS"
  | "INVALID_STATUS_TRANSITION"
  | "INQUIRY_NOT_FOUND"
  | "FORBIDDEN"
  | "VALIDATION_ERROR"
  | "REPOSITORY_ERROR";

export class InquiryDomainError extends Error {
  public readonly code: InquiryErrorCode;

  constructor(code: InquiryErrorCode, message: string) {
    super(message);
    this.name = "InquiryDomainError";
    this.code = code;
    Object.setPrototypeOf(this, InquiryDomainError.prototype);
  }
}
