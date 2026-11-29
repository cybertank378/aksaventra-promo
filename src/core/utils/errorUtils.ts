/**
 * Single Source helper for safely extracting user-facing error messages from
 * Error instances, raw strings, or standardized API error payloads.
 */
export function getErrorMessage(error: unknown, fallback = "An unexpected error occurred"): string {
  if (!error) {
    return fallback;
  }

  if (typeof error === "string") {
    const trimmed = error.trim();
    return trimmed.length > 0 ? trimmed : fallback;
  }

  if (error instanceof Error) {
    const trimmed = error.message.trim();
    return trimmed.length > 0 ? trimmed : fallback;
  }

  if (typeof error === "object") {
    const candidate = error as Record<string, unknown>;

    if (typeof candidate.message === "string" && candidate.message.trim().length > 0) {
      return candidate.message.trim();
    }

    if (typeof candidate.error === "string" && candidate.error.trim().length > 0) {
      return candidate.error.trim();
    }

    if (typeof candidate.error === "object" && candidate.error !== null) {
      const nested = candidate.error as Record<string, unknown>;
      if (typeof nested.message === "string" && nested.message.trim().length > 0) {
        return nested.message.trim();
      }
    }
  }

  return fallback;
}
