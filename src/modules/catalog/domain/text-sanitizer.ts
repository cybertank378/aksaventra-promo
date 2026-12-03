const HTML_TAG_PATTERN = /<[^>]*>/g;
const DANGEROUS_URI_PATTERN = /(?:javascript|vbscript|data)\s*:/gi;
const DANGEROUS_HTML_BLOCK_PATTERN =
  /<\s*(script|style|iframe|object|embed|svg|math|noscript|template)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi;

const ALLOWED_RICH_TEXT_TAGS = new Set([
  "p",
  "br",
  "hr",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "del",
  "code",
  "pre",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "ul",
  "ol",
  "li",
  "blockquote",
  "span",
  "mark",
  "sub",
  "sup",
  "div",
  "a",
]);

const SAFE_HREF_PATTERN = /^(?:https?:\/\/[^\s"'<>]+|\/[^\s"'<>]*|#[^\s"'<>]*)$/i;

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

/**
 * Sanitizes Eddyter HTML or Markdown-subset rich text while strictly allowlisting safe formatting tags
 * and stripping dangerous tags, inline event handlers, styles, and unsafe URI schemes.
 */
export function sanitizeRichText(raw: string): string {
  const withoutControls = stripControlCharacters(raw)
    .replace(/\r\n?/g, "\n")
    .replace(DANGEROUS_HTML_BLOCK_PATTERN, "")
    .replace(DANGEROUS_URI_PATTERN, "");

  const sanitizedTags = withoutControls.replace(
    /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g,
    (_full, slash: string, rawTagName: string, rawAttrs: string) => {
      const tag = rawTagName.toLowerCase();
      if (!ALLOWED_RICH_TEXT_TAGS.has(tag)) {
        return "";
      }
      if (slash === "/") {
        return `</${tag}>`;
      }
      if (tag === "br" || tag === "hr") {
        return `<${tag} />`;
      }
      if (tag === "a") {
        const hrefMatch = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i.exec(rawAttrs);
        const href = (hrefMatch?.[1] ?? hrefMatch?.[2] ?? hrefMatch?.[3] ?? "").trim();
        if (SAFE_HREF_PATTERN.test(href)) {
          return `<a href="${href.replace(/"/g, "&quot;")}">`;
        }
        return "<span>";
      }
      return `<${tag}>`;
    },
  );

  return sanitizedTags
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function sanitizeIdentifier(raw: string): string {
  return raw.trim().replace(/[^a-zA-Z0-9_-]/g, "");
}
