import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import type { BoxElement } from "@/components/ui/box";
import { cn } from "@/lib/cn";

const flexVariants = cva("flex min-w-0", {
  variants: {
    direction: {
      row: "flex-row",
      col: "flex-col",
      rowReverse: "flex-row-reverse",
      colReverse: "flex-col-reverse",
      responsive: "flex-col md:flex-row",
    },
    align: {
      start: "items-start",
      center: "items-center",
      end: "items-end",
      stretch: "items-stretch",
      baseline: "items-baseline",
    },
    justify: {
      start: "justify-start",
      center: "justify-center",
      end: "justify-end",
      between: "justify-between",
      around: "justify-around",
      evenly: "justify-evenly",
    },
    wrap: {
      nowrap: "flex-nowrap",
      wrap: "flex-wrap",
      wrapReverse: "flex-wrap-reverse",
    },
    gap: {
      none: "gap-0",
      xs: "gap-1.5",
      sm: "gap-2.5",
      md: "gap-4",
      lg: "gap-6",
      xl: "gap-8",
    },
  },
  defaultVariants: {
    direction: "row",
    align: "stretch",
    justify: "start",
    wrap: "nowrap",
    gap: "none",
  },
});

export interface FlexProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof flexVariants> {
  as?: BoxElement;
  ref?: React.Ref<HTMLElement>;
}

export function Flex({
  as: Component = "div",
  direction,
  align,
  justify,
  wrap,
  gap,
  className,
  ref,
  ...props
}: FlexProps) {
  const Element = Component as React.ElementType;
  return (
    <Element
      ref={ref}
      className={cn(flexVariants({ direction, align, justify, wrap, gap }), className)}
      {...props}
    />
  );
}
