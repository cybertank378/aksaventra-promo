import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import type { BoxElement } from "@/components/ui/box";
import { cn } from "@/lib/cn";

const containerVariants = cva("mx-auto w-full px-4 sm:px-6 lg:px-8 xl:px-10", {
  variants: {
    size: {
      sm: "max-w-3xl",
      md: "max-w-5xl",
      lg: "max-w-[1440px]",
      xl: "max-w-[1560px]",
      full: "max-w-none",
    },
  },
  defaultVariants: {
    size: "xl",
  },
});

export interface ContainerProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof containerVariants> {
  as?: BoxElement;
  ref?: React.Ref<HTMLElement>;
}

export function Container({
  as: Component = "div",
  size,
  className,
  ref,
  ...props
}: ContainerProps) {
  const Element = Component as React.ElementType;
  return <Element ref={ref} className={cn(containerVariants({ size }), className)} {...props} />;
}
