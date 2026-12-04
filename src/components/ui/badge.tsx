import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import { cn } from "@/lib/cn";

export const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary:
          "border-indigo-200 bg-secondary text-secondary-foreground dark:border-indigo-800/70",
        success:
          "border-emerald-200 bg-success-subtle text-success-subtle-foreground dark:border-emerald-800/70",
        warning:
          "border-amber-200 bg-warning-subtle text-warning-subtle-foreground dark:border-amber-800/70",
        destructive:
          "border-rose-200 bg-destructive-subtle text-destructive-subtle-foreground dark:border-rose-800/70",
        outline: "border-border bg-card text-foreground",
        darkSubtle: "border-indigo-400/30 bg-indigo-500/20 text-indigo-100",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  ref?: React.Ref<HTMLSpanElement>;
}

export function Badge({ className, variant, ref, ...props }: BadgeProps) {
  return <span ref={ref} className={cn(badgeVariants({ variant }), className)} {...props} />;
}
