export type SafeHtmlTag =
  | "p"
  | "h2"
  | "h3"
  | "h4"
  | "ul"
  | "ol"
  | "li"
  | "blockquote"
  | "pre"
  | "hr"
  | "br"
  | "strong"
  | "em"
  | "u"
  | "s"
  | "code"
  | "a"
  | "span"
  | "mark"
  | "sub"
  | "sup";

export type RichAstNode =
  | { readonly id: string; readonly kind: "text"; readonly value: string }
  | {
      readonly id: string;
      readonly kind: "element";
      readonly tag: SafeHtmlTag;
      readonly href?: string;
      readonly children: readonly RichAstNode[];
    };

const VOID_TAGS = new Set(["br", "hr", "img", "input", "meta", "link", "embed", "source"]);

const DROP_SUBTREE_TAGS = new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "svg",
  "math",
  "noscript",
  "template",
]);

const TAG_NORMALIZE_MAP: Record<string, SafeHtmlTag> = {
  p: "p",
  div: "p",
  h1: "h2",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  h5: "h4",
  h6: "h4",
  ul: "ul",
  ol: "ol",
  li: "li",
  blockquote: "blockquote",
  pre: "pre",
  hr: "hr",
  br: "br",
  strong: "strong",
  b: "strong",
  em: "em",
  i: "em",
  u: "u",
  s: "s",
  del: "s",
  strike: "s",
  code: "code",
  a: "a",
  span: "span",
  mark: "mark",
  sub: "sub",
  sup: "sup",
};

const SAFE_HTML_DETECT_PATTERN =
  /<\s*\/?\s*(?:p|div|h[1-6]|ul|ol|li|strong|b|em|i|u|s|del|blockquote|pre|code|br|hr|a|span|mark)\b[^>]*>/i;

const DANGEROUS_TAG_PAIR_PATTERN =
  /<\s*(script|style|iframe|object|svg|math|noscript|template)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi;

const SAFE_HREF_PATTERN = /^(?:https?:\/\/[^\s"'<>]+|\/[^\s"'<>]*|#[^\s"'<>]*)$/i;

export function isHtmlRichText(raw: string): boolean {
  return SAFE_HTML_DETECT_PATTERN.test(raw);
}

export function isSafeHref(href: string): boolean {
  const trimmed = href.trim();
  if (!trimmed) {
    return false;
  }
  return SAFE_HREF_PATTERN.test(trimmed);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function decodeHtmlEntities(raw: string): string {
  return raw
    .replace(/&nbsp;/gi, " ")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&amp;/gi, "&")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : "";
    })
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : "";
    });
}

function extractSafeHref(rawAttrs: string): string | undefined {
  const match = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i.exec(rawAttrs);
  const candidate = decodeHtmlEntities(match?.[1] ?? match?.[2] ?? match?.[3] ?? "").trim();
  return isSafeHref(candidate) ? candidate : undefined;
}

/**
 * Parses allowlisted HTML output (e.g., from Tiptap) directly into a React-safe AST.
 * Zero dangerouslySetInnerHTML; dangerous tags, event handlers, and javascript: URIs are stripped.
 */
export function parseSafeHtmlAst(rawHtml: string): readonly RichAstNode[] {
  const cleaned = rawHtml.replace(DANGEROUS_TAG_PAIR_PATTERN, "").trim();
  if (!cleaned) {
    return [];
  }

  let idCounter = 0;
  const nextId = (prefix: string) => {
    idCounter += 1;
    return `${prefix}-${idCounter}`;
  };

  interface StackFrame {
    readonly tag: SafeHtmlTag | "root";
    readonly rawTag: string;
    readonly href?: string;
    readonly children: RichAstNode[];
  }

  const root: StackFrame = { tag: "root", rawTag: "root", children: [] };
  const stack: StackFrame[] = [root];
  let skippedDepth = 0;
  let skippedTagName = "";

  const tagRegex = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g;
  let lastIndex = 0;

  const pushText = (segment: string) => {
    if (skippedDepth > 0 || !segment) {
      return;
    }
    const decoded = decodeHtmlEntities(segment);
    if (!decoded) {
      return;
    }
    const top = stack[stack.length - 1];
    if (top) {
      top.children.push({ id: nextId("txt"), kind: "text", value: decoded });
    }
  };

  let match = tagRegex.exec(cleaned);
  while (match !== null) {
    const matchStart = match.index;
    if (matchStart > lastIndex) {
      pushText(cleaned.slice(lastIndex, matchStart));
    }

    const isClosing = match[1] === "/";
    const rawTag = (match[2] ?? "").toLowerCase();
    const rawAttrs = match[3] ?? "";
    const isSelfClosing = rawAttrs.trimEnd().endsWith("/") || VOID_TAGS.has(rawTag);

    if (DROP_SUBTREE_TAGS.has(rawTag)) {
      if (!isClosing && !isSelfClosing) {
        if (skippedDepth === 0) {
          skippedTagName = rawTag;
        }
        skippedDepth += 1;
      } else if (isClosing && skippedDepth > 0 && rawTag === skippedTagName) {
        skippedDepth -= 1;
      }
      lastIndex = tagRegex.lastIndex;
      match = tagRegex.exec(cleaned);
      continue;
    }

    if (skippedDepth > 0) {
      lastIndex = tagRegex.lastIndex;
      match = tagRegex.exec(cleaned);
      continue;
    }

    const normalizedTag = TAG_NORMALIZE_MAP[rawTag];

    if (!normalizedTag) {
      lastIndex = tagRegex.lastIndex;
      match = tagRegex.exec(cleaned);
      continue;
    }

    if (isClosing) {
      for (let i = stack.length - 1; i >= 1; i -= 1) {
        const frame = stack[i];
        if (frame && frame.rawTag === rawTag) {
          while (stack.length > i) {
            const popped = stack.pop();
            const parent = stack[stack.length - 1];
            if (popped && parent && popped.tag !== "root") {
              parent.children.push({
                id: nextId(popped.tag),
                kind: "element",
                tag: popped.tag,
                href: popped.href,
                children: popped.children,
              });
            }
          }
          break;
        }
      }
    } else if (isSelfClosing) {
      const top = stack[stack.length - 1];
      if (top && (normalizedTag === "br" || normalizedTag === "hr")) {
        top.children.push({
          id: nextId(normalizedTag),
          kind: "element",
          tag: normalizedTag,
          children: [],
        });
      }
    } else {
      const href = normalizedTag === "a" ? extractSafeHref(rawAttrs) : undefined;
      stack.push({
        tag: normalizedTag,
        rawTag,
        href,
        children: [],
      });
    }

    lastIndex = tagRegex.lastIndex;
    match = tagRegex.exec(cleaned);
  }

  if (lastIndex < cleaned.length) {
    pushText(cleaned.slice(lastIndex));
  }

  while (stack.length > 1) {
    const popped = stack.pop();
    const parent = stack[stack.length - 1];
    if (popped && parent && popped.tag !== "root") {
      parent.children.push({
        id: nextId(popped.tag),
        kind: "element",
        tag: popped.tag,
        href: popped.href,
        children: popped.children,
      });
    }
  }

  return root.children;
}

const INLINE_MD_TOKEN =
  /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\((?:https?:\/\/[^\s)]+|\/[^\s)]*|#[^\s)]*)\))/g;

function renderInlineMarkdownToHtml(text: string): string {
  const parts = text.split(INLINE_MD_TOKEN);
  return parts
    .map((part) => {
      if (!part) {
        return "";
      }
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        return `<strong>${escapeHtml(part.slice(2, -2))}</strong>`;
      }
      if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
        return `<em>${escapeHtml(part.slice(1, -1))}</em>`;
      }
      if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
        return `<code>${escapeHtml(part.slice(1, -1))}</code>`;
      }
      const linkMatch = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*|#[^\s)]*)\)$/.exec(part);
      if (linkMatch) {
        const label = escapeHtml(linkMatch[1] ?? "");
        const href = linkMatch[2] ?? "#";
        if (isSafeHref(href)) {
          return `<a href="${escapeHtml(href)}">${label}</a>`;
        }
        return label;
      }
      return escapeHtml(part);
    })
    .join("");
}

/**
 * Converts Markdown-subset text into clean semantic HTML so Tiptap initializes
 * legacy/seeded content with full WYSIWYG formatting.
 */
export function markdownSubsetToHtml(raw: string): string {
  const normalized = raw.replace(/\r\n/g, "\n").trim();
  if (!normalized) {
    return "";
  }

  const lines = normalized.split("\n");
  const htmlBlocks: string[] = [];
  let paragraphLines: string[] = [];
  let ulItems: string[] = [];
  let olItems: string[] = [];

  const flushParagraph = () => {
    if (paragraphLines.length > 0) {
      htmlBlocks.push(`<p>${renderInlineMarkdownToHtml(paragraphLines.join(" ").trim())}</p>`);
      paragraphLines = [];
    }
  };

  const flushUl = () => {
    if (ulItems.length > 0) {
      htmlBlocks.push(
        `<ul>${ulItems.map((item) => `<li>${renderInlineMarkdownToHtml(item)}</li>`).join("")}</ul>`,
      );
      ulItems = [];
    }
  };

  const flushOl = () => {
    if (olItems.length > 0) {
      htmlBlocks.push(
        `<ol>${olItems.map((item) => `<li>${renderInlineMarkdownToHtml(item)}</li>`).join("")}</ol>`,
      );
      olItems = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      flushUl();
      flushOl();
      continue;
    }
    if (line.startsWith("### ")) {
      flushParagraph();
      flushUl();
      flushOl();
      htmlBlocks.push(`<h3>${renderInlineMarkdownToHtml(line.slice(4).trim())}</h3>`);
      continue;
    }
    if (line.startsWith("## ")) {
      flushParagraph();
      flushUl();
      flushOl();
      htmlBlocks.push(`<h2>${renderInlineMarkdownToHtml(line.slice(3).trim())}</h2>`);
      continue;
    }
    if (line.startsWith("- ") || line.startsWith("* ")) {
      flushParagraph();
      flushOl();
      ulItems.push(line.slice(2).trim());
      continue;
    }
    const olMatch = /^\d+\.\s+(.+)$/.exec(line);
    if (olMatch) {
      flushParagraph();
      flushUl();
      olItems.push((olMatch[1] ?? "").trim());
      continue;
    }

    flushUl();
    flushOl();
    paragraphLines.push(line);
  }

  flushParagraph();
  flushUl();
  flushOl();

  return htmlBlocks.join("");
}

export function toRichTextInitialHtml(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    return "<p></p>";
  }
  if (isHtmlRichText(trimmed)) {
    return trimmed.replace(DANGEROUS_TAG_PAIR_PATTERN, "");
  }
  return markdownSubsetToHtml(trimmed) || "<p></p>";
}
