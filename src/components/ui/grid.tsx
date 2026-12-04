import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import type { BoxElement } from "@/components/ui/box";
import { cn } from "@/lib/cn";

const gridVariants = cva("grid min-w-0 [&>*]:min-w-0", {
  variants: {
    cols: {
      1: "grid-cols-1",
      2: "grid-cols-1 md:grid-cols-2",
      3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
      4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
      autoFit: "grid-cols-[repeat(auto-fit,minmax(260px,1fr))]",
    },
    gap: {
      none: "gap-0",
      xs: "gap-2",
      sm: "gap-4",
      md: "gap-6",
      lg: "gap-8",
    },
    align: {
      start: "items-start",
      center: "items-center",
      stretch: "items-stretch",
    },
  },
  defaultVariants: {
    cols: 1,
    gap: "md",
    align: "stretch",
  },
});

export interface GridProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof gridVariants> {
  as?: BoxElement;
  ref?: React.Ref<HTMLElement>;
}

export function Grid({
  as: Component = "div",
  cols,
  gap,
  align,
  className,
  ref,
  ...props
}: GridProps) {
  const Element = Component as React.ElementType;
  return (
    <Element ref={ref} className={cn(gridVariants({ cols, gap, align }), className)} {...props} />
  );
}
