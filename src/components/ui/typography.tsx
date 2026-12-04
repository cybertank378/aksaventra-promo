import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import { cn } from "@/lib/cn";

const typographyVariants = cva("", {
  variants: {
    variant: {
      h1: "scroll-m-20 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl lg:leading-[1.15]",
      h2: "scroll-m-20 text-2xl font-bold tracking-tight sm:text-3xl",
      h3: "scroll-m-20 text-xl font-semibold tracking-tight sm:text-2xl",
      h4: "scroll-m-20 text-lg font-semibold tracking-tight",
      lead: "text-base leading-relaxed sm:text-lg",
      body: "text-sm leading-relaxed sm:text-base",
      muted: "text-sm leading-relaxed text-muted-foreground",
      caption: "text-xs leading-normal text-muted-foreground",
      code: "rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs font-medium text-foreground",
    },
    tone: {
      default: "text-foreground",
      muted: "text-muted-foreground",
      primary: "text-primary-text",
      success: "text-success-subtle-foreground",
      warning: "text-warning-subtle-foreground",
      destructive: "text-destructive-subtle-foreground",
      inverse: "text-surface-dark-foreground",
      inverseMuted: "text-surface-dark-muted",
    },
    align: {
      left: "text-left",
      center: "text-center",
      right: "text-right",
    },
  },
  defaultVariants: {
    variant: "body",
  },
});

export type TypographyElement = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "code";

const defaultTagByVariant: Record<
  NonNullable<VariantProps<typeof typographyVariants>["variant"]>,
  TypographyElement
> = {
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  lead: "p",
  body: "p",
  muted: "p",
  caption: "span",
  code: "code",
};

export interface TypographyProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof typographyVariants> {
  as?: TypographyElement;
  ref?: React.Ref<HTMLElement>;
}

export function Typography({
  as,
  variant = "body",
  tone,
  align,
  className,
  ref,
  ...props
}: TypographyProps) {
  const resolvedVariant = variant ?? "body";
  const Component = (as ?? defaultTagByVariant[resolvedVariant]) as React.ElementType;

  return (
    <Component
      ref={ref}
      className={cn(typographyVariants({ variant: resolvedVariant, tone, align }), className)}
      {...props}
    />
  );
}
