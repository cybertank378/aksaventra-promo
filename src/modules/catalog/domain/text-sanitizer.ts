const HTML_TAG_PATTERN = /<[^>]*>/g;
const DANGEROUS_URI_PATTERN = /(?:javascript|vbscript|data)\s*:/gi;

function stripControlCharacters(raw: string): string {
  let result = "";
  for (let index = 0; index < raw.length; index += 1) {
    const code = raw.charCodeAt(index);
    const isAllowedWhitespace = code === 9 || code === 10 || code === 13;
    const isControl = (code < 32 && !isAllowedWhitespace) || code === 127;
    if (!isControl) {
      result += raw[index] ?? "";
    }
  }
  return result;
}

/**
 * Pure domain sanitizer that removes HTML tags, control characters,
 * and dangerous URI schemes to mitigate XSS payloads at domain boundaries.
 */
export function sanitizePlainText(raw: string): string {
  return stripControlCharacters(raw)
    .replace(HTML_TAG_PATTERN, "")
    .replace(DANGEROUS_URI_PATTERN, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function sanitizeIdentifier(raw: string): string {
  return raw.trim().replace(/[^a-zA-Z0-9_-]/g, "");
}
