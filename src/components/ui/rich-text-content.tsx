import * as React from "react";
import { AppLink } from "@/components/ui/link";
import {
  isHtmlRichText,
  parseSafeHtmlAst,
  type RichAstNode,
} from "@/components/ui/rich-text-format";
import { cn } from "@/lib/cn";

const INLINE_TOKEN_REGEX =
  /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\((?:https?:\/\/[^\s)]+|\/[^\s)]*|#[^\s)]*)\))/g;

function renderInlineTokens(text: string, keyPrefix: string): React.ReactNode[] {
  const parts = text.split(INLINE_TOKEN_REGEX);
  const nodes: React.ReactNode[] = [];

  for (let idx = 0; idx < parts.length; idx += 1) {
    const part = parts[idx];
    if (!part) {
      continue;
    }

    const tokenKey = `${keyPrefix}-${idx}`;

    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      nodes.push(
        <strong key={tokenKey} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>,
      );
      continue;
    }

    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      nodes.push(
        <em key={tokenKey} className="italic">
          {part.slice(1, -1)}
        </em>,
      );
      continue;
    }

    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      nodes.push(
        <code
          key={tokenKey}
          className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-medium text-foreground"
        >
          {part.slice(1, -1)}
        </code>,
      );
      continue;
    }

    const linkMatch = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*|#[^\s)]*)\)$/.exec(part);
    if (linkMatch) {
      const label = linkMatch[1] ?? "";
      const href = linkMatch[2] ?? "#";
      const isExternal = href.startsWith("http://") || href.startsWith("https://");
      nodes.push(
        <AppLink key={tokenKey} href={href} external={isExternal} className="underline">
          {label}
        </AppLink>,
      );
      continue;
    }

    nodes.push(<React.Fragment key={tokenKey}>{part}</React.Fragment>);
  }

  return nodes;
}

function renderHtmlAstNode(node: RichAstNode): React.ReactNode {
  if (node.kind === "text") {
    return <React.Fragment key={node.id}>{node.value}</React.Fragment>;
  }

  const children = node.children.map((child) => renderHtmlAstNode(child));

  switch (node.tag) {
    case "p":
      return <p key={node.id}>{children}</p>;
    case "h2":
      return (
        <h3 key={node.id} className="text-base font-semibold tracking-tight text-foreground">
          {children}
        </h3>
      );
    case "h3":
    case "h4":
      return (
        <h4 key={node.id} className="text-sm font-semibold tracking-tight text-foreground">
          {children}
        </h4>
      );
    case "ul":
      return (
        <ul key={node.id} className="list-disc space-y-1 pl-5">
          {children}
        </ul>
      );
    case "ol":
      return (
        <ol key={node.id} className="list-decimal space-y-1 pl-5">
          {children}
        </ol>
      );
    case "li":
      return <li key={node.id}>{children}</li>;
    case "blockquote":
      return (
        <blockquote
          key={node.id}
          className="border-l-2 border-primary/50 pl-3.5 italic text-muted-foreground"
        >
          {children}
        </blockquote>
      );
    case "pre":
      return (
        <pre
          key={node.id}
          className="overflow-x-auto rounded-lg bg-muted p-3 font-mono text-xs text-foreground"
        >
          {children}
        </pre>
      );
    case "hr":
      return <hr key={node.id} className="my-3 border-border" />;
    case "br":
      return <br key={node.id} />;
    case "strong":
      return (
        <strong key={node.id} className="font-semibold text-foreground">
          {children}
        </strong>
      );
    case "em":
      return (
        <em key={node.id} className="italic">
          {children}
        </em>
      );
    case "u":
      return (
        <u key={node.id} className="underline underline-offset-2">
          {children}
        </u>
      );
    case "s":
      return (
        <s key={node.id} className="line-through">
          {children}
        </s>
      );
    case "code":
      return (
        <code
          key={node.id}
          className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-medium text-foreground"
        >
          {children}
        </code>
      );
    case "mark":
      return (
        <mark key={node.id} className="rounded bg-warning-subtle px-1 text-foreground">
          {children}
        </mark>
      );
    case "sub":
      return <sub key={node.id}>{children}</sub>;
    case "sup":
      return <sup key={node.id}>{children}</sup>;
    case "a": {
      if (!node.href) {
        return <span key={node.id}>{children}</span>;
      }
      const isExternal = node.href.startsWith("http://") || node.href.startsWith("https://");
      return (
        <AppLink key={node.id} href={node.href} external={isExternal} className="underline">
          {children}
        </AppLink>
      );
    }
    default:
      return <span key={node.id}>{children}</span>;
  }
}

interface RichListItem {
  readonly id: string;
  readonly text: string;
}

type RichBlock =
  | { readonly id: string; readonly type: "heading"; readonly level: 2 | 3; readonly text: string }
  | { readonly id: string; readonly type: "ul"; readonly items: readonly RichListItem[] }
  | { readonly id: string; readonly type: "ol"; readonly items: readonly RichListItem[] }
  | { readonly id: string; readonly type: "paragraph"; readonly text: string };

function parseRichTextBlocks(raw: string): readonly RichBlock[] {
  const normalized = raw.replace(/\r\n/g, "\n").trim();
  if (!normalized) {
    return [];
  }

  const lines = normalized.split("\n");
  const blocks: RichBlock[] = [];
  let blockCounter = 0;
  let itemCounter = 0;
  let paragraphBuffer: string[] = [];
  let ulBuffer: RichListItem[] = [];
  let olBuffer: RichListItem[] = [];

  const nextBlockId = (prefix: string) => {
    blockCounter += 1;
    return `${prefix}-${blockCounter}`;
  };

  const nextListItem = (text: string): RichListItem => {
    itemCounter += 1;
    return { id: `item-${itemCounter}-${text.slice(0, 12)}`, text };
  };

  const flushParagraph = () => {
    if (paragraphBuffer.length > 0) {
      blocks.push({
        id: nextBlockId("p"),
        type: "paragraph",
        text: paragraphBuffer.join(" ").trim(),
      });
      paragraphBuffer = [];
    }
  };

  const flushUl = () => {
    if (ulBuffer.length > 0) {
      blocks.push({ id: nextBlockId("ul"), type: "ul", items: ulBuffer });
      ulBuffer = [];
    }
  };

  const flushOl = () => {
    if (olBuffer.length > 0) {
      blocks.push({ id: nextBlockId("ol"), type: "ol", items: olBuffer });
      olBuffer = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (line.length === 0) {
      flushParagraph();
      flushUl();
      flushOl();
      continue;
    }

    if (line.startsWith("### ")) {
      flushParagraph();
      flushUl();
      flushOl();
      blocks.push({
        id: nextBlockId("h3"),
        type: "heading",
        level: 3,
        text: line.slice(4).trim(),
      });
      continue;
    }

    if (line.startsWith("## ")) {
      flushParagraph();
      flushUl();
      flushOl();
      blocks.push({
        id: nextBlockId("h2"),
        type: "heading",
        level: 2,
        text: line.slice(3).trim(),
      });
      continue;
    }

    if (line.startsWith("- ") || line.startsWith("* ")) {
      flushParagraph();
      flushOl();
      ulBuffer.push(nextListItem(line.slice(2).trim()));
      continue;
    }

    const orderedMatch = /^\d+\.\s+(.+)$/.exec(line);
    if (orderedMatch) {
      flushParagraph();
      flushUl();
      olBuffer.push(nextListItem((orderedMatch[1] ?? "").trim()));
      continue;
    }

    flushUl();
    flushOl();
    paragraphBuffer.push(line);
  }

  flushParagraph();
  flushUl();
  flushOl();

  return blocks;
}

export interface RichTextContentProps {
  readonly content: string;
  readonly className?: string;
  readonly inline?: boolean;
}

/**
 * ISO/IEC 27001 Annex A.8.28 XSS-safe Rich Text Renderer.
 * Supports BOTH Eddyter sanitized HTML AST and Markdown-subset directly into React nodes
 * without dangerouslySetInnerHTML.
 */
export function RichTextContent({ content, className, inline = false }: RichTextContentProps) {
  if (isHtmlRichText(content)) {
    const nodes = parseSafeHtmlAst(content);
    if (nodes.length === 0) {
      return null;
    }
    if (inline) {
      return <span className={cn(className)}>{nodes.map((node) => renderHtmlAstNode(node))}</span>;
    }
    return (
      <div
        className={cn(
          "min-w-0 space-y-2.5 wrap-break-word text-sm leading-relaxed text-muted-foreground",
          className,
        )}
      >
        {nodes.map((node) => renderHtmlAstNode(node))}
      </div>
    );
  }

  if (inline) {
    return <span className={cn(className)}>{renderInlineTokens(content, "inline")}</span>;
  }

  const blocks = parseRichTextBlocks(content);
  if (blocks.length === 0) {
    return null;
  }

  return (
    <div
      className={cn(
        "min-w-0 space-y-2.5 wrap-break-word text-sm leading-relaxed text-muted-foreground",
        className,
      )}
    >
      {blocks.map((block) => {
        if (block.type === "heading") {
          return (
            <h3
              key={block.id}
              className={cn(
                "font-semibold tracking-tight text-foreground",
                block.level === 2 ? "text-base" : "text-sm",
              )}
            >
              {renderInlineTokens(block.text, block.id)}
            </h3>
          );
        }

        if (block.type === "ul") {
          return (
            <ul key={block.id} className="list-disc space-y-1 pl-5">
              {block.items.map((item) => (
                <li key={item.id}>{renderInlineTokens(item.text, item.id)}</li>
              ))}
            </ul>
          );
        }

        if (block.type === "ol") {
          return (
            <ol key={block.id} className="list-decimal space-y-1 pl-5">
              {block.items.map((item) => (
                <li key={item.id}>{renderInlineTokens(item.text, item.id)}</li>
              ))}
            </ol>
          );
        }

        return <p key={block.id}>{renderInlineTokens(block.text, block.id)}</p>;
      })}
    </div>
  );
}
