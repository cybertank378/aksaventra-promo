export type WelcomeErrorCode =
  | "INVALID_HERO_CONTENT"
  | "INVALID_METRIC"
  | "INVALID_CTA"
  | "VALIDATION_ERROR"
  | "REPOSITORY_ERROR";

export class WelcomeDomainError extends Error {
  public readonly code: WelcomeErrorCode;

  constructor(code: WelcomeErrorCode, message: string) {
    super(message);
    this.name = "WelcomeDomainError";
    this.code = code;
    Object.setPrototypeOf(this, WelcomeDomainError.prototype);
  }
}
