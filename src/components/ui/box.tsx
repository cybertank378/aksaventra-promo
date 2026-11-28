import type * as React from "react";
import { cn } from "@/lib/cn";

export type BoxElement =
  | "div"
  | "section"
  | "main"
  | "header"
  | "footer"
  | "nav"
  | "article"
  | "aside"
  | "span";

export interface BoxProps extends React.HTMLAttributes<HTMLElement> {
  as?: BoxElement;
  ref?: React.Ref<HTMLElement>;
}

export function Box({ as: Component = "div", className, ref, ...props }: BoxProps) {
  const Element = Component as React.ElementType;
  return <Element ref={ref} className={cn(className)} {...props} />;
}
