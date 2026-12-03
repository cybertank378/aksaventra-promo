import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import { cn } from "@/lib/cn";

const alertVariants = cva("relative w-full rounded-xl border p-4 text-sm", {
  variants: {
    variant: {
      default: "border-border bg-card text-foreground",
      info: "border-indigo-200 bg-secondary text-secondary-foreground dark:border-indigo-800/70",
      success:
        "border-emerald-200 bg-success-subtle text-success-subtle-foreground dark:border-emerald-800/70",
      warning:
        "border-amber-200 bg-warning-subtle text-warning-subtle-foreground dark:border-amber-800/70",
      destructive:
        "border-rose-200 bg-destructive-subtle text-destructive-subtle-foreground dark:border-rose-800/70",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export interface AlertProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof alertVariants> {
  ref?: React.Ref<HTMLDivElement>;
}

export function Alert({ className, variant, role, ref, ...props }: AlertProps) {
  const resolvedRole = role ?? (variant === "destructive" ? "alert" : "status");
  return (
    <div
      ref={ref}
      role={resolvedRole}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}

export interface AlertTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  ref?: React.Ref<HTMLHeadingElement>;
}

export function AlertTitle({ className, ref, ...props }: AlertTitleProps) {
  return (
    <h4
      ref={ref}
      className={cn("mb-1 font-semibold leading-none tracking-tight", className)}
      {...props}
    />
  );
}

export interface AlertDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {
  ref?: React.Ref<HTMLParagraphElement>;
}

export function AlertDescription({ className, ref, ...props }: AlertDescriptionProps) {
  return <p ref={ref} className={cn("text-sm leading-relaxed opacity-90", className)} {...props} />;
}
