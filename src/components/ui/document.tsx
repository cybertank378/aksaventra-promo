import type * as React from "react";
import { cn } from "@/lib/cn";

export interface DocumentHtmlProps extends React.ComponentPropsWithoutRef<"html"> {
  lang: string;
}

export function DocumentHtml({ lang, className, children, ...props }: DocumentHtmlProps) {
  return (
    <html
      lang={lang}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={cn("overflow-x-clip overscroll-x-none scroll-smooth", className)}
      {...props}
    >
      {children}
    </html>
  );
}

export type DocumentBodyProps = React.ComponentPropsWithoutRef<"body">;

export function DocumentBody({ className, children, ...props }: DocumentBodyProps) {
  return (
    <body
      className={cn(
        "min-h-screen overflow-x-clip overscroll-x-none bg-background font-sans text-foreground antialiased selection:bg-secondary selection:text-secondary-foreground",
        className,
      )}
      {...props}
    >
      {children}
    </body>
  );
}
