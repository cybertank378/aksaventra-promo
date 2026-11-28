import Link from "next/link";
import type * as React from "react";
import { cn } from "@/lib/cn";

const SAFE_EXTERNAL_PROTOCOLS = new Set(["https:", "http:", "mailto:"]);

function sanitizeHref(href: string): string {
  const trimmed = href.trim();
  if (trimmed.startsWith("#")) {
    return trimmed;
  }

  if (trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.startsWith("/\\")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (SAFE_EXTERNAL_PROTOCOLS.has(parsed.protocol)) {
      return trimmed;
    }
  } catch {
    return "#";
  }

  return "#";
}

export interface AppLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string;
  external?: boolean;
  ref?: React.Ref<HTMLAnchorElement>;
}

export function AppLink({
  href,
  external = false,
  className,
  target,
  rel,
  children,
  ref,
  ...props
}: AppLinkProps) {
  const safeHref = sanitizeHref(href);
  const isInternal = !external && (safeHref.startsWith("/") || safeHref.startsWith("#"));
  const baseClassName = cn(
    "inline-flex items-center gap-1.5 font-medium text-primary underline-offset-4 transition-colors hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
    className,
  );

  if (isInternal) {
    return (
      <Link ref={ref} href={safeHref} className={baseClassName} {...props}>
        {children}
      </Link>
    );
  }

  const resolvedTarget = target ?? (external ? "_blank" : undefined);
  const resolvedRel = resolvedTarget === "_blank" ? (rel ?? "noopener noreferrer") : rel;

  return (
    <a
      ref={ref}
      href={safeHref}
      target={resolvedTarget}
      rel={resolvedRel}
      className={baseClassName}
      {...props}
    >
      {children}
    </a>
  );
}
